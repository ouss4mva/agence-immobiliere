<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\BienResource;
use App\Models\Bien;
use Illuminate\Http\Request;

class BienController extends Controller
{
    private const RELATIONS = ['typeBien', 'ville', 'photos'];

    /** GET /api/biens : liste publique, filtrable (recherche) */
    public function index(Request $request)
    {
        $parPage = min((int) $request->input('par_page', 12), 48) ?: 12;

        $biens = Bien::disponible()
            ->with(self::RELATIONS)
            ->when($request->type_operation, fn ($q, $v) => $q->where('type_operation', $v))
            ->when($request->type_bien_id, fn ($q, $v) => $q->where('type_bien_id', $v))
            ->when($request->ville_id, fn ($q, $v) => $q->where('ville_id', $v))
            ->when($request->region_id, fn ($q, $v) => $q->whereHas('ville', fn ($q2) => $q2->where('region_id', $v)))
            ->when($request->prix_max, fn ($q, $v) => $q->where('prix', '<=', $v))
            ->when($request->prix_min, fn ($q, $v) => $q->where('prix', '>=', $v))
            ->when($request->q, fn ($q, $v) => $q->where('titre', 'like', "%{$v}%"))
            ->latest()
            ->paginate($parPage);

        return BienResource::collection($biens);
    }

    /** GET /api/biens/{id} : détail public */
    public function show(int $id)
    {
        return new BienResource(Bien::with(self::RELATIONS)->findOrFail($id));
    }
}
