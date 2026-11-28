<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReunionResource;
use App\Models\Reunion;
use Illuminate\Http\Request;

class ReunionAdminController extends Controller
{
    /** GET /api/admin/reunions */
    public function index()
    {
        return ReunionResource::collection(
            Reunion::with(['bien.typeBien', 'bien.ville', 'bien.photos', 'user'])
                ->latest()
                ->limit(200)
                ->get()
        );
    }

    /** PATCH /api/admin/reunions/{id}/statut */
    public function statut(Request $request, int $id)
    {
        $donnees = $request->validate(
            ['statut' => ['required', 'in:CONFIRMEE,ANNULEE,EFFECTUEE']],
            ['statut.in' => 'État invalide.']
        );

        $reunion = Reunion::findOrFail($id);
        $reunion->update($donnees);

        return new ReunionResource($reunion->fresh(['bien.typeBien', 'bien.ville', 'bien.photos', 'user']));
    }
}
