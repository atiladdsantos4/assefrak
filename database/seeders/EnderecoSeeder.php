<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class EnderecoSeeder extends Seeder
{
    public function run(): void
    {
        $now = now();

        $endereco = [
            'end_rua'        => 'CAMINHO BELO HORIZONTE, Nº 04',
            'end_bairro'     => 'PIAÇAVEIRA',
            'end_cep'        => '42809-565',
            'end_cid'        => 1897,
            'end_est'        => 21,
            'end_updated_at' => $now,
        ];

        DB::transaction(function () use ($endereco, $now) {

            for ($id = 15; $id >= 1; $id--) {

                DB::table('assefrakdb.end_endereco')
                    ->updateOrInsert(
                        ['end_id_col' => $id],
                        array_merge($endereco, [
                            'end_created_at' => $now,
                            'end_deleted_at' => null,
                        ])
                    );
            }

        });
    }
}
