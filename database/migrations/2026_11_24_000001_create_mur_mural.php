<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('mur_mural', function (Blueprint $table) {
            $table->bigIncrements('mur_id_mur');
            $table->string('mur_nome',300);
            $table->char('mur_ativo', 1)->default('1');
            $table->jsonb('mur_lista')->nullable();
            $table->timestamp('mur_created_at');
            $table->timestamp('mur_updated_at')->nullable();
            $table->timestamp('mur_deleted_at')->nullable();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('mur_mural');
    }
};
