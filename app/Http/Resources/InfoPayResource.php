<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Carbon\Carbon;

class InfoPayResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     * inp_id_inp,inp_order_id,inp_payload,inp_checkout_url,inp_status,created_at,updated_at
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        if( $request->has('listagem') ){
            $data =  [
                'inp_id_inp' => $this->inp_id_inp,
                'inp_order_id' => $this->inp_order_id,
                'inp_payload' => $this->inp_payload,
                'inp_checkout_url' => $this->inp_checkout_url,
                'inp_status' => $this->inp_status,
                'created_at' => Carbon::parse($this->created_at)->format('d/m/Y H:i:s'),
                'updated_at' => $this->updated_at != null ? Carbon::parse($this->updated_at)->format('d/m/Y H:i:s') : null,
            ];

        } else {
            $data =  [
                'inp_id_inp' => $this->inp_id_inp,
                'inp_order_id' => $this->inp_order_id,
                'inp_payload' => $this->inp_payload,
                'inp_checkout_url' => $this->inp_checkout_url,
                'inp_status' => $this->inp_status,
                'created_at' => Carbon::parse($this->created_at)->format('d/m/Y H:i:s'),
                'updated_at' => $this->updated_at != null ? Carbon::parse($this->updated_at)->format('d/m/Y H:i:s') : null,
            ];
        }

        return $data;
    }
}
