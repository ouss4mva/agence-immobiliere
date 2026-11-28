<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\BienVenteRequest;
use App\Http\Resources\BienResource;
use App\Models\Bien;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class VenteAdminController extends Controller
{
    private const RELATIONS = ['typeBien', 'ville', 'photos'];

    // Seuls les biens en VENTE sont accessibles ici
    private function trouver(int $id): Bien
    {
        return Bien::vente()->with(self::RELATIONS)->findOrFail($id);
    }

    /** GET /api/admin/ventes */
    public function index()
    {
        return BienResource::collection(
            Bien::vente()->with(self::RELATIONS)->latest()->limit(100)->get()
        );
    }

    /** GET /api/admin/ventes/{id} */
    public function show(int $id)
    {
        return new BienResource($this->trouver($id));
    }

    /** POST /api/admin/ventes */
    public function store(BienVenteRequest $request): JsonResponse
    {
        $donnees = $request->validated();
        $donnees['statut'] ??= 'DISPONIBLE';
        $donnees['est_vedette'] ??= false;

        $bien = new Bien($donnees);
        $bien->type_operation = 'VENTE';
        $bien->duree_location = null;
        $bien->unite_prix = null;
        $bien->created_by = $request->user()->id;
        $bien->save();

        return (new BienResource($bien->load(self::RELATIONS)))->response()->setStatusCode(201);
    }

    /** PUT /api/admin/ventes/{id} */
    public function update(BienVenteRequest $request, int $id)
    {
        $bien = $this->trouver($id);
        $bien->update($request->validated());

        return new BienResource($bien->fresh(self::RELATIONS));
    }

    /** PATCH /api/admin/ventes/{id}/statut */
    public function statut(Request $request, int $id)
    {
        $donnees = $request->validate(
            ['statut' => ['required', 'in:DISPONIBLE,RESERVE,VENDU']],
            ['statut.in' => 'État invalide.']
        );

        $bien = $this->trouver($id);
        $bien->update($donnees);

        return new BienResource($bien->fresh(self::RELATIONS));
    }

    /** DELETE /api/admin/ventes/{id} */
    public function destroy(int $id): JsonResponse
    {
        $bien = $this->trouver($id);

        if ($bien->statut === 'VENDU') {
            return response()->json([
                'message' => "Ce bien est déjà vendu : changez d'abord son état avant de le supprimer.",
            ], 409);
        }

        foreach ($bien->photos as $photo) {
            $photo->supprimerFichier();
        }
        $bien->delete();

        return response()->json(['message' => 'Bien supprimé.']);
    }
}
