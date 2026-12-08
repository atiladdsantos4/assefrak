<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class PortifolioResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     * por_id_por,por_id_cap,por_ativo,por_lista,por_created_at,por_updated_at,por_deleted_at
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if( $request->has('listagem') ){
            $data =  [
                'por_id_por' => $this->por_id_por,
                'por_id_cap' => $this->por_id_cap,
                'por_ativo' => $this->por_ativo,
                'por_lista' => $this->por_lista,
                'por_load' => false,
                'por_exclui' => false,
                'por_loadexclui' => false,
                'por_created_at' => Carbon::parse($this->por_created_at)->format('d/m/Y H:i:s'),
                'por_updated_at' => $this->por_updated_at != null ? Carbon::parse($this->por_updated_at)->format('d/m/Y H:i:s') : null,
            ];

        } else {
            $data =  [
                'por_id_por' => $this->por_id_por,
                'por_id_cap' => $this->por_id_cap,
                'por_ativo' => $this->por_ativo,
                'por_lista' => $this->por_lista,
                'por_created_at' => Carbon::parse($this->por_created_at)->format('d/m/Y H:i:s'),
                'por_updated_at' => $this->por_updated_at != null ? Carbon::parse($this->por_updated_at)->format('d/m/Y H:i:s') : null,
            ];
        }

        return $data;
    }
}
