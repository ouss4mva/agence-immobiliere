<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReservationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // réservé aux utilisateurs connectés via le middleware auth:sanctum
    }

    public function rules(): array
    {
        return [
            'bien_id'      => ['required', 'exists:bien,id'],
            'date_debut'   => ['required', 'date', 'after_or_equal:today'],
            'date_fin'     => ['required', 'date', 'after:date_debut'],
            'nb_personnes' => ['nullable', 'integer', 'min:1', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'required'            => 'Ce champ est obligatoire.',
            'exists'              => 'Bien introuvable.',
            'date_debut.after_or_equal' => "La date d'arrivée ne peut pas être dans le passé.",
            'date_fin.after'      => 'La date de départ doit être après la date d\'arrivée.',
        ];
    }
}
