<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use Illuminate\Http\Request;

class ReservationAdminController extends Controller
{
    /** GET /api/admin/reservations */
    public function index()
    {
        return ReservationResource::collection(
            Reservation::with(['bien.typeBien', 'bien.ville', 'bien.photos', 'user'])
                ->latest()
                ->limit(200)
                ->get()
        );
    }

    /** PATCH /api/admin/reservations/{id}/statut */
    public function statut(Request $request, int $id)
    {
        $donnees = $request->validate(
            ['statut' => ['required', 'in:CONFIRMEE,ANNULEE,TERMINEE']],
            ['statut.in' => 'État invalide.']
        );

        $reservation = Reservation::findOrFail($id);
        $reservation->update($donnees);

        return new ReservationResource($reservation->fresh(['bien.typeBien', 'bien.ville', 'bien.photos', 'user']));
    }
}
