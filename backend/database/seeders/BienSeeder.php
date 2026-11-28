<?php

namespace Database\Seeders;

use App\Models\Bien;
use App\Models\Photo;
use App\Models\TypeBien;
use App\Models\User;
use App\Models\Ville;
use Illuminate\Database\Seeder;

class BienSeeder extends Seeder
{
    public function run(): void
    {
        if (Bien::count() > 0) {
            return; // ne duplique pas les données de démonstration
        }

        $admin = User::where('role', 'ADMIN')->first();
        $villes = Ville::pluck('id', 'nom');
        $types = TypeBien::pluck('id', 'libelle');

        $locations = [
            ['titre' => 'Studio cosy près de la plage', 'ville' => 'Tanger', 'type' => 'Studio', 'duree' => 'COURT_TERME', 'unite' => 'NUIT', 'prix' => 450, 'chambres' => 1, 'bains' => 1, 'surface' => 35, 'vedette' => true],
            ['titre' => 'Appartement moderne centre-ville', 'ville' => 'Casablanca', 'type' => 'Appartement', 'duree' => 'LONG_TERME', 'unite' => 'MOIS', 'prix' => 6500, 'chambres' => 2, 'bains' => 1, 'surface' => 75, 'vedette' => true],
            ['titre' => 'Riad traditionnel avec patio', 'ville' => 'Marrakech', 'type' => 'Riad', 'duree' => 'COURT_TERME', 'unite' => 'SEMAINE', 'prix' => 3800, 'chambres' => 3, 'bains' => 2, 'surface' => 150, 'vedette' => false],
            ['titre' => 'Villa avec piscine', 'ville' => 'Agadir', 'type' => 'Villa', 'duree' => 'COURT_TERME', 'unite' => 'SEMAINE', 'prix' => 9000, 'chambres' => 4, 'bains' => 3, 'surface' => 220, 'vedette' => true],
            ['titre' => 'Appartement meublé proche université', 'ville' => 'Rabat', 'type' => 'Appartement', 'duree' => 'LONG_TERME', 'unite' => 'MOIS', 'prix' => 4200, 'chambres' => 1, 'bains' => 1, 'surface' => 45, 'vedette' => false],
        ];

        $ventes = [
            ['titre' => 'Villa de luxe avec vue sur mer', 'ville' => 'Tanger', 'type' => 'Villa', 'prix' => 3500000, 'chambres' => 5, 'bains' => 4, 'surface' => 320, 'vedette' => true],
            ['titre' => 'Appartement familial lumineux', 'ville' => 'Casablanca', 'type' => 'Appartement', 'prix' => 1250000, 'chambres' => 3, 'bains' => 2, 'surface' => 110, 'vedette' => true],
            ['titre' => 'Maison avec jardin', 'ville' => 'Meknès', 'type' => 'Maison', 'prix' => 980000, 'chambres' => 4, 'bains' => 2, 'surface' => 180, 'vedette' => false],
            ['titre' => 'Terrain constructible', 'ville' => 'Essaouira', 'type' => 'Terrain', 'prix' => 650000, 'chambres' => null, 'bains' => null, 'surface' => 500, 'vedette' => false],
            ['titre' => 'Local commercial bien placé', 'ville' => 'Fès', 'type' => 'Local commercial', 'prix' => 820000, 'chambres' => null, 'bains' => 1, 'surface' => 90, 'vedette' => false],
        ];

        $photo = 1;
        foreach ($locations as $donnees) {
            $this->creerBien($donnees, 'LOCATION', $admin, $villes, $types, $photo++);
        }
        foreach ($ventes as $donnees) {
            $this->creerBien($donnees, 'VENTE', $admin, $villes, $types, $photo++);
        }
    }

    private function creerBien(array $d, string $operation, ?User $admin, $villes, $types, int $seedPhoto): void
    {
        $villeId = $villes[$d['ville']] ?? $villes->first();
        $typeId = $types[$d['type']] ?? $types->first();
        if (! $villeId || ! $typeId) {
            return;
        }

        $bien = Bien::create([
            'titre'          => $d['titre'],
            'description'    => "Bel et spacieux bien situé à {$d['ville']}, proche des commodités.",
            'type_bien_id'   => $typeId,
            'ville_id'       => $villeId,
            'created_by'     => $admin?->id,
            'adresse'        => "Quartier central, {$d['ville']}",
            'surface_m2'     => $d['surface'],
            'nb_chambres'    => $d['chambres'],
            'nb_salles_bain' => $d['bains'],
            'type_operation' => $operation,
            'duree_location' => $operation === 'LOCATION' ? $d['duree'] : null,
            'prix'           => $d['prix'],
            'unite_prix'     => $operation === 'LOCATION' ? $d['unite'] : null,
            'statut'         => 'DISPONIBLE',
            'est_vedette'    => $d['vedette'],
        ]);

        Photo::create([
            'bien_id'        => $bien->id,
            'url'            => "https://picsum.photos/seed/bien{$seedPhoto}/640/420",
            'est_principale' => true,
            'ordre'          => 1,
        ]);
    }
}
