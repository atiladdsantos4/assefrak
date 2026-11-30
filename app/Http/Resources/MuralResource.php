<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class MuralResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if ($request->has('listagem')) {
            $data = [
                'mur_id_mur' => $this->mur_id_mur,
                'mur_nome' => $this->mur_nome,
                'mur_ativo' => $this->mur_ativo,
                'mur_lista' => $this->mur_lista,
                'mur_exclui' => false,
                'mur_loadexclui' => false,
                'mur_created_at' => Carbon::parse($this->mur_created_at)->format('d/m/Y H:i:s'),
                'mur_updated_at' => $this->mur_updated_at != null
                    ? Carbon::parse($this->mur_updated_at)->format('d/m/Y H:i:s')
                    : null,
            ];

        } else {
            $data = [
                'mur_id_mur' => $this->mur_id_mur,
                'mur_nome' => $this->mur_nome,
                'mur_ativo' => $this->mur_ativo,
                'mur_lista' => $this->mur_lista,
                'mur_created_at' => Carbon::parse($this->mur_created_at)->format('d/m/Y H:i:s'),
                'mur_updated_at' => $this->mur_updated_at != null
                    ? Carbon::parse($this->mur_updated_at)->format('d/m/Y H:i:s')
                    : null,
            ];
        }

        return $data;
    }
}
