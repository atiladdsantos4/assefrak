<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
//use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class WebRTCSignal implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $ate_id;
    public $tipo;
    public $dados;

    public function __construct($ate_id, $tipo, $dados)
    {
        $this->ate_id = $ate_id;
        $this->tipo = $tipo;
        $this->dados = $dados;
    }

    public function broadcastOn(): array
    {
        return [
            new Channel('atendimento.' . $this->ate_id),
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'ate_id' => $this->ate_id,
            'tipo' => $this->tipo,
            'dados' => $this->dados,
        ];
    }

    public function broadcastAs(): string
    {
        return 'WebRTCSignal';
    }
}
