<?php

use App\Http\Controllers\Api\Admin\LocationAdminController;
use App\Http\Controllers\Api\Admin\PhotoAdminController;
use App\Http\Controllers\Api\Admin\ReservationAdminController;
use App\Http\Controllers\Api\Admin\ReunionAdminController;
use App\Http\Controllers\Api\Admin\VenteAdminController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BienController;
use App\Http\Controllers\Api\RegionController;
use App\Http\Controllers\Api\ReservationController;
use App\Http\Controllers\Api\ReunionController;
use App\Http\Controllers\Api\TypeBienController;
use App\Http\Controllers\Api\VilleController;
use Illuminate\Support\Facades\Route;

// ----- Public -----
Route::post('/inscription', [AuthController::class, 'inscription']);
Route::post('/connexion', [AuthController::class, 'connexion'])->middleware('throttle:5,1');

Route::get('/regions', [RegionController::class, 'index']);
Route::get('/villes', [VilleController::class, 'index']);
Route::get('/types-bien', [TypeBienController::class, 'index']);

Route::get('/biens', [BienController::class, 'index']);
Route::get('/biens/{id}', [BienController::class, 'show']);

// ----- Utilisateur connecté -----
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/moi', [AuthController::class, 'moi']);
    Route::post('/deconnexion', [AuthController::class, 'deconnexion']);

    Route::get('/mes-reservations', [ReservationController::class, 'index']);
    Route::post('/reservations', [ReservationController::class, 'store']);
    Route::delete('/reservations/{id}', [ReservationController::class, 'destroy']);

    Route::get('/mes-reunions', [ReunionController::class, 'index']);
    Route::post('/reunions', [ReunionController::class, 'store']);
    Route::delete('/reunions/{id}', [ReunionController::class, 'destroy']);

    // ----- Admin (agence) -----
    Route::middleware('admin')->prefix('admin')->group(function () {
        Route::get('/locations', [LocationAdminController::class, 'index']);
        Route::post('/locations', [LocationAdminController::class, 'store']);
        Route::get('/locations/{id}', [LocationAdminController::class, 'show']);
        Route::put('/locations/{id}', [LocationAdminController::class, 'update']);
        Route::patch('/locations/{id}/statut', [LocationAdminController::class, 'statut']);
        Route::delete('/locations/{id}', [LocationAdminController::class, 'destroy']);

        Route::get('/ventes', [VenteAdminController::class, 'index']);
        Route::post('/ventes', [VenteAdminController::class, 'store']);
        Route::get('/ventes/{id}', [VenteAdminController::class, 'show']);
        Route::put('/ventes/{id}', [VenteAdminController::class, 'update']);
        Route::patch('/ventes/{id}/statut', [VenteAdminController::class, 'statut']);
        Route::delete('/ventes/{id}', [VenteAdminController::class, 'destroy']);

        Route::post('/biens/{id}/photos', [PhotoAdminController::class, 'store']);
        Route::patch('/photos/{id}/principale', [PhotoAdminController::class, 'principale']);
        Route::delete('/photos/{id}', [PhotoAdminController::class, 'destroy']);

        Route::get('/reservations', [ReservationAdminController::class, 'index']);
        Route::patch('/reservations/{id}/statut', [ReservationAdminController::class, 'statut']);

        Route::get('/reunions', [ReunionAdminController::class, 'index']);
        Route::patch('/reunions/{id}/statut', [ReunionAdminController::class, 'statut']);
    });
});
