<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class EnderecoResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     * end_id_end,end_id_col,end_rua,end_bairro,end_cep,end_cid,end_est,end_created_at,end_updated_at,end_deleted_at
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if( $request->has('listagem') ){

            $data = [
                'end_id_end' => $this->end_id_end,
                'end_id_col' => $this->end_id_col,
                'end_rua' => $this->end_rua,
                'end_bairro' => $this->end_bairro,
                'end_cep' => $this->end_cep,
                'end_cid' => $this->cidade->cid_descricao,
                'end_est' => $this->estado->est_sigla,
                'end_created_at' => Carbon::parse($this->end_created_at)->format('d/m/Y H:i:s'),
                'end_updated_at' => $this->end_updated_at != null ? Carbon::parse($this->end_updated_at)->format('d/m/Y H:i:s') : null,
            ];

        } else {

            $data = [
                'end_id_end' => $this->end_id_end,
                'end_id_col' => $this->end_id_col,
                'end_rua' => $this->end_rua,
                'end_bairro' => $this->end_bairro,
                'end_cep' => $this->end_cep,
                'end_cid' => $this->end_cid,
                'end_desc_cidade' => $this->cidade->cid_descricao,
                'end_est' => $this->end_est,
                'end_uf_sigla' => $this->estado->est_sigla,
                'end_created_at' => Carbon::parse($this->end_created_at)->format('d/m/Y H:i:s'),
                'end_updated_at' => $this->end_updated_at != null ? Carbon::parse($this->end_updated_at)->format('d/m/Y H:i:s') : null,
            ];
        }

        return $data;
    }
}
