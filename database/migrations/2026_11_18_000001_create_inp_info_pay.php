<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('inp_info_pay', function (Blueprint $table) {
            $table->bigIncrements('inp_id_inp');
            $table->bigInteger('inp_order_id');
            $table->jsonb('inp_payload');
            $table->text('inp_checkout_url')->nullable();
            $table->string('inp_status', 30);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('inp_info_pay');
    }
};
