<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PalestraCriada implements ShouldBroadcastNow
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public int $palestraId
    ) {}

    public function broadcastOn(): array
    {
        return [
            new Channel('palestra'),
        ];
    }

    public function broadcastAs(): string
    {
        return 'PalestraCriada';
    }
}
