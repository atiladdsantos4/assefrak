<?php

namespace App\Http\Controllers;

use App\Models\AtendimentoVirtual;
use App\Events\WebRTCSignal;
use Illuminate\Http\Request;

class WebRTCSignalingController extends Controller
{
    public function signal(Request $request, string $id)
    {
        $validated = $request->validate([
            'tipo' => 'required|in:ready,offer,answer,candidate',
            'dados' => 'required|array',
        ]);

        $atendimento = AtendimentoVirtual::find($id);

        if (!$atendimento) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Atendimento não encontrado.',
            ], 404);
        }

        if ($atendimento->ate_status !== 'started') {
            return response()->json([
                'status' => false,
                'mensagem' => 'Atendimento não está iniciado.',
            ], 422);
        }

        broadcast(new WebRTCSignal(
            $id,
            $validated['tipo'],
            $validated['dados']
        ));

        return response()->json([
            'status' => true,
            'mensagem' => 'Sinal enviado.',
        ]);
    }
}
