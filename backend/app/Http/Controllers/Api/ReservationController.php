<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ReservationRequest;
use App\Http\Resources\ReservationResource;
use App\Models\Bien;
use App\Models\Reservation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class ReservationController extends Controller
{
    // Prix total selon l'unité du bien (nuit / semaine / mois)
    private function calculerPrixTotal(Bien $bien, \DateTime $debut, \DateTime $fin): float
    {
        $nuits = max(1, $debut->diff($fin)->days);

        return match ($bien->unite_prix) {
            'NUIT'    => $nuits * (float) $bien->prix,
            'SEMAINE' => ceil($nuits / 7) * (float) $bien->prix,
            'MOIS'    => ceil($nuits / 30) * (float) $bien->prix,
            default   => $nuits * (float) $bien->prix,
        };
    }

    /** GET /api/mes-reservations */
    public function index(Request $request)
    {
        return ReservationResource::collection(
            Reservation::where('user_id', $request->user()->id)
                ->with(['bien.typeBien', 'bien.ville', 'bien.photos'])
                ->latest()
                ->get()
        );
    }

    /** POST /api/reservations */
    public function store(ReservationRequest $request): JsonResponse
    {
        $donnees = $request->validated();

        $bien = Bien::location()->disponible()->find($donnees['bien_id']);
        if (! $bien) {
            throw ValidationException::withMessages([
                'bien_id' => "Ce bien n'est pas disponible à la réservation.",
            ]);
        }

        $debut = new \DateTime($donnees['date_debut']);
        $fin = new \DateTime($donnees['date_fin']);

        // Empêche deux réservations confirmées sur des dates qui se chevauchent
        $chevauche = Reservation::where('bien_id', $bien->id)
            ->where('statut', 'CONFIRMEE')
            ->where('date_debut', '<', $fin->format('Y-m-d'))
            ->where('date_fin', '>', $debut->format('Y-m-d'))
            ->exists();

        if ($chevauche) {
            throw ValidationException::withMessages([
                'date_debut' => 'Ce bien est déjà réservé sur cette période.',
            ]);
        }

        $reservation = Reservation::create([
            'bien_id'      => $bien->id,
            'user_id'      => $request->user()->id,
            'date_debut'   => $donnees['date_debut'],
            'date_fin'     => $donnees['date_fin'],
            'nb_personnes' => $donnees['nb_personnes'] ?? 1,
            'prix_total'   => $this->calculerPrixTotal($bien, $debut, $fin),
            'statut'       => 'CONFIRMEE',
        ]);

        return (new ReservationResource($reservation->load(['bien.typeBien', 'bien.ville', 'bien.photos'])))
            ->response()->setStatusCode(201);
    }

    /** DELETE /api/reservations/{id} : annulation par son propriétaire */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $reservation = Reservation::where('user_id', $request->user()->id)->findOrFail($id);
        $reservation->update(['statut' => 'ANNULEE']);

        return response()->json(['message' => 'Réservation annulée.']);
    }
}
