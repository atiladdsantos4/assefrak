
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('ate_atendimento_virtual', function (Blueprint $table) {

            $table->bigIncrements('ate_id');

            // Collaborator who created the meeting
            $table->unsignedBigInteger('ate_id_col');

            // Existing acolhido (optional)
            $table->unsignedBigInteger('ate_id_acolhido')->nullable();

            // Indicates whether the person already exists
            $table->boolean('ate_existente')->default(false);

            // Person information
            $table->string('ate_nome', 255);
            $table->string('ate_telefone', 30);

            // Invitation token hash
            $table->string('ate_token', 255)->unique();
            // Encrypted invitation token (recovery/resending)
            $table->text('ate_token_encrypted')->nullable();

            // Meeting status
            $table->string('ate_status', 30)->default('created');

            // Meeting dates
            $table->timestamp('ate_expires_at')->nullable();
            $table->timestamp('ate_started_at')->nullable();
            $table->timestamp('ate_finished_at')->nullable();

            // Custom timestamps
            $table->timestamp('ate_created_at');
            $table->timestamp('ate_updated_at')->nullable();
            $table->timestamp('ate_deleted_at')->nullable();

            // Indexes
            $table->index('ate_id_col');
            $table->index('ate_id_acolhido');
            $table->index('ate_status');

            // Foreign keys
            $table->foreign('ate_id_acolhido')
                ->references('aco_id_aco')
                ->on('aco_acolhido')
                ->restrictOnDelete();

            $table->foreign('ate_id_col')
                ->references('col_id_col')
                ->on('col_colaborador')
                ->restrictOnDelete();
        });

        DB::statement("
            ALTER TABLE ate_atendimento_virtual
            ADD CONSTRAINT ate_ck_existente
            CHECK (
                (ate_existente = TRUE AND ate_id_acolhido IS NOT NULL)
                OR
                (ate_existente = FALSE AND ate_id_acolhido IS NULL)
            )
        ");
    }

    public function down(): void
    {
        Schema::dropIfExists('ate_atendimento_virtual');
    }
};
