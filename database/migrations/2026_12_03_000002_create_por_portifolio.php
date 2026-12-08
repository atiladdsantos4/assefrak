<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('por_portifolio', function (Blueprint $table) {
            $table->bigIncrements('por_id_por');
            $table->unsignedBigInteger('por_id_cap')->nullable();
            $table->char('por_ativo', 1)->default('1');
            $table->jsonb('por_lista')->nullable();
            $table->timestamp('por_created_at');
            $table->timestamp('por_updated_at')->nullable();
            $table->timestamp('por_deleted_at')->nullable();
            $table->foreign('por_id_cap')->references('cap_id_cap')->on('cap_categoria_portifolio');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('por_portifolio');
    }
};
