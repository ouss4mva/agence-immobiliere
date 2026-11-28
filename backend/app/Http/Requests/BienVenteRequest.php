<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class BienVenteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // l'accès est déjà limité par le middleware admin
    }

    public function rules(): array
    {
        return [
            'titre'          => ['required', 'string', 'max:200'],
            'description'    => ['nullable', 'string', 'max:5000'],
            'type_bien_id'   => ['required', 'exists:type_bien,id'],
            'ville_id'       => ['required', 'exists:ville,id'],
            'adresse'        => ['nullable', 'string', 'max:255'],
            'surface_m2'     => ['nullable', 'numeric', 'min:1', 'max:100000'],
            'nb_chambres'    => ['nullable', 'integer', 'min:0', 'max:50'],
            'nb_salles_bain' => ['nullable', 'integer', 'min:0', 'max:50'],
            'prix'           => ['required', 'numeric', 'min:1', 'max:99999999'],
            'statut'         => ['sometimes', 'in:DISPONIBLE,RESERVE,VENDU'],
            'est_vedette'    => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'required' => 'Ce champ est obligatoire.',
            'exists'   => 'Valeur invalide.',
            'numeric'  => 'Entrez un nombre.',
            'integer'  => 'Entrez un nombre entier.',
            'min'      => 'Valeur trop petite.',
            'max'      => 'Valeur trop grande.',
            'statut.in' => 'État invalide.',
        ];
    }
}
