<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AniversarioResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if ($request->has('listagem') && $request->has('init')) {

            $data = [
                'col_id_col' => $this->col_id_col,
                'col_name'   => $this->col_name,
            ];

        } else if ($request->has('listagem')) {

            $data = [
                'rownum'         => $this->rownum,
                'col_id_col'     => $this->col_id_col,
                'col_ocupacao'   => $this->col_ocupacao,
                'ocu_descricao'  => $this->ocu_descricao,
                'col_name'       => $this->col_name,
                'col_nascimento' => $this->col_nascimento,
                'col_created_at' => $this->col_created_at,
                'col_ativo'      => $this->col_ativo,
                'col_imagem'     => $this->col_imagem,
                'dia'            => $this->dia,
                'mes'            => $this->mes,
                'dia_cad'        => $this->dia_cad,
                'mes_cad'        => $this->mes_cad,
                'ano_cad'        => $this->ano_cad,
                'col_sexo'       => $this->col_sexo,
            ];

        } else {

            $data = [
                'col_id_col'     => $this->col_id_col,
                'col_name'       => $this->col_name,
                'ocu_descricao'  => $this->ocu_descricao,
                'col_nascimento' => $this->col_nascimento,
                'col_imagem'     => $this->col_imagem,
            ];
        }

        return $data;
    }
}
