<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class AtendimentoVirtualResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if ($request->has('atendimento')){

            $data = [
                'aco_id_aco' => $this->aco_id_aco,
                'aco_name' => $this->aco_name,
                'aco_telefone' => $this->aco_telefone,
                'aco_tipo_telefone' => $this->aco_tipo_telefone,
            ];

        } else if ($request->has('listagem')) {

            $data = [
                'ate_id' => $this->ate_id,
                'ate_id_col' => $this->ate_id_col,
                'ate_id_acolhido' => $this->ate_id_acolhido,
                'ate_existente' => $this->ate_existente,
                'ate_nome' => $this->ate_nome,
                'ate_telefone' => $this->ate_telefone,
                'ate_status' => $this->ate_status,
                'ate_expires_at' => $this->ate_expires_at != null
                    ? Carbon::parse($this->ate_expires_at)->format('d/m/Y H:i:s')
                    : null,
                'ate_expires_at_format' => $this->ate_expires_at != null
                    ? Carbon::parse($this->ate_expires_at)->format('Y/m/d H:i:s')
                    : null,
                'ate_started_at' => $this->ate_started_at != null
                    ? Carbon::parse($this->ate_started_at)->format('d/m/Y H:i:s')
                    : null,
                'ate_finished_at' => $this->ate_finished_at != null
                    ? Carbon::parse($this->ate_finished_at)->format('d/m/Y H:i:s')
                    : null,
                'ate_exclui' => false,
                'ate_loadexclui' => false,
                'ate_created_at' => Carbon::parse($this->ate_created_at)->format('d/m/Y H:i:s'),
                'ate_updated_at' => $this->ate_updated_at != null
                    ? Carbon::parse($this->ate_updated_at)->format('d/m/Y H:i:s')
                    : null,
            ];

        } else {

            $data = [
                'ate_id' => $this->ate_id,
                'ate_id_col' => $this->ate_id_col,
                'ate_id_acolhido' => $this->ate_id_acolhido,
                'ate_existente' => $this->ate_existente,
                'ate_nome' => $this->ate_nome,
                'ate_telefone' => $this->ate_telefone,
                'ate_status' => $this->ate_status,
                'ate_expires_at' => $this->ate_expires_at != null
                    ? Carbon::parse($this->ate_expires_at)->format('d/m/Y H:i:s')
                    : null,
                'ate_expires_at_format' => $this->ate_expires_at != null
                    ? Carbon::parse($this->ate_expires_at)->format('Y/m/d H:i:s')
                    : null,
                'ate_started_at' => $this->ate_started_at != null
                    ? Carbon::parse($this->ate_started_at)->format('d/m/Y H:i:s')
                    : null,
                'ate_finished_at' => $this->ate_finished_at != null
                    ? Carbon::parse($this->ate_finished_at)->format('d/m/Y H:i:s')
                    : null,
                'ate_created_at' => Carbon::parse($this->ate_created_at)->format('d/m/Y H:i:s'),
                'ate_updated_at' => $this->ate_updated_at != null
                    ? Carbon::parse($this->ate_updated_at)->format('d/m/Y H:i:s')
                    : null,
            ];
        }

        return $data;
    }
}
