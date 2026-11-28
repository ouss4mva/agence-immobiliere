<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reunion', function (Blueprint $table) {
            $table->id();
            $table->foreignId('bien_id')->constrained('bien')->cascadeOnDelete();
            $table->foreignId('user_id')->constrained('users')->cascadeOnDelete();
            $table->dateTime('date_heure');
            $table->string('message', 500)->nullable();
            $table->enum('statut', ['CONFIRMEE', 'ANNULEE', 'EFFECTUEE'])->default('CONFIRMEE');
            $table->timestamps();

            $table->index(['bien_id', 'statut']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reunion');
    }
};
