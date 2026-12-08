<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('cap_categoria_portifolio', function (Blueprint $table) {
            $table->Increments('cap_id_cap');
            $table->string('cap_descricao',400);
            $table->timestamp('cap_created_at');
            $table->timestamp('cap_updated_at')->nullable();
            $table->timestamp('cap_deleted_at')->nullable();
            $table->primary(array('cap_id_cap'));
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cap_categoria_portifolio');
    }
};
