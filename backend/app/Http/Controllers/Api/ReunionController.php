<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReunionRequest;
use App\Http\Resources\ReunionResource;
use App\Models\Bien;
use App\Models\Reunion;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ReunionController extends Controller
{
    /** GET /api/mes-reunions */
    public function index(Request $request)
    {
        return ReunionResource::collection(
            Reunion::where('user_id', $request->user()->id)
                ->with(['bien.typeBien', 'bien.ville', 'bien.photos'])
                ->latest()
                ->get()
        );
    }

    /** POST /api/reunions : demande de visite d'un bien */
    public function store(ReunionRequest $request): JsonResponse
    {
        $donnees = $request->validated();
        Bien::findOrFail($donnees['bien_id']);

        $reunion = Reunion::create([
            'bien_id'    => $donnees['bien_id'],
            'user_id'    => $request->user()->id,
            'date_heure' => $donnees['date_heure'],
            'message'    => $donnees['message'] ?? null,
            'statut'     => 'CONFIRMEE',
        ]);

        return (new ReunionResource($reunion->load(['bien.typeBien', 'bien.ville', 'bien.photos'])))
            ->response()->setStatusCode(201);
    }

    /** DELETE /api/reunions/{id} : annulation par son propriétaire */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $reunion = Reunion::where('user_id', $request->user()->id)->findOrFail($id);
        $reunion->update(['statut' => 'ANNULEE']);

        return response()->json(['message' => 'Visite annulée.']);
    }
}
