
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
        Schema::create('end_endereco', function (Blueprint $table) {
            $table->Increments('end_id_end');
            $table->unsignedBigInteger('end_id_col');
            $table->string('end_rua',500);
            $table->string('end_bairro',255);
            $table->string('end_cep',10);
            $table->unsignedBigInteger('end_cid');
            $table->unsignedBigInteger('end_est');
            $table->timestamp('end_created_at');
            $table->timestamp('end_updated_at')->nullable();
            $table->timestamp('end_deleted_at')->nullable();
            $table->primary(array('end_id_end'));
            $table->foreign('end_id_col')->references('col_id_col')->on('col_colaborador');
            $table->foreign('end_cid')->references('cid_id_cid')->on('cid_cidades');
            $table->foreign('end_est')->references('est_id_est')->on('est_estados');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('end_endereco');
    }
};
