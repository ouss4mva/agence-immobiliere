<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reservation', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bien_id')->constrained('bien')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->date('date_debut');
            $table->date('date_fin');
            $table->unsignedTinyInteger('nb_personnes')->default(1);
            $table->decimal('prix_total', 12, 2);
            $table->enum('statut', ['CONFIRMEE', 'ANNULEE', 'TERMINEE'])->default('CONFIRMEE');
            $table->timestamps();

            $table->index(['bien_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reservation');
    }
};
