<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class CategoriaPortifolioResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     * cap_id_cap,cap_descricao,cap_created_at,cap_updated_at,cap_deleted_at
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if( $request->has('listagem') ){
            $data =  [
                'cap_id_cap' => $this->cap_id_cap,
                'cap_descricao' => $this->cap_descricao,
                'cap_load' => false,
                'cap_exclui' => false,
                'cap_loadexclui' => false,
                'cap_created_at' => Carbon::parse($this->cap_created_at)->format('d/m/Y H:i:s'),
                'cap_updated_at' => $this->cap_updated_at != null ? Carbon::parse($this->cap_updated_at)->format('d/m/Y H:i:s') : null,
            ];

        } else {
            $data =  [
                'cap_id_cap' => $this->cap_id_cap,
                'cap_descricao' => $this->cap_descricao,
                'cap_created_at' => Carbon::parse($this->cap_created_at)->format('d/m/Y H:i:s'),
                'cap_updated_at' => $this->cap_updated_at != null ? Carbon::parse($this->cap_updated_at)->format('d/m/Y H:i:s') : null,
            ];
        }

        return $data;
    }
}
