<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ReunionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // réservé aux utilisateurs connectés via le middleware auth:sanctum
    }

    public function rules(): array
    {
        return [
            'bien_id'    => ['required', 'exists:bien,id'],
            'date_heure' => ['required', 'date', 'after:now'],
            'message'    => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'required'         => 'Ce champ est obligatoire.',
            'exists'           => 'Bien introuvable.',
            'date_heure.after' => 'Choisissez une date dans le futur.',
        ];
    }
}
