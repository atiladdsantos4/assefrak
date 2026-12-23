<?php

namespace App\Events;

use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AtendimentoFinalizado implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public $ate_id;
    public $ate_status;

    public function __construct($ate_id, $ate_status)
    {
        $this->ate_id = $ate_id;
        $this->ate_status = $ate_status;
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
            'ate_status' => $this->ate_status,
        ];
    }

    public function broadcastAs(): string
    {
        return 'AtendimentoFinalizado';
    }
}
