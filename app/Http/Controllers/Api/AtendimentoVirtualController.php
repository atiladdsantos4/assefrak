<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use App\Models\AtendimentoVirtual;
use App\Http\Resources\AtendimentoVirtualResource;
use App\Models\Acolhido;
use Illuminate\Support\Facades\Crypt;

class AtendimentoVirtualController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        if ($request->has('atendimento')) {

            $result = AtendimentoVirtualResource::collection(
                Acolhido::orderBy('aco_name')->get()
            );

        } else {

            $result = AtendimentoVirtualResource::collection(
                AtendimentoVirtual::orderBy('ate_created_at', 'desc')->get()
            );

        }

        return response()->json([
            'status' => true,
            'mensagem' => 'Dados dos Atendimentos',
            'data' => $result
        ], 200);
    }
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $input = $request->all();

        $validator = Validator::make($input, [
            'ate_id_acolhido' => 'nullable|integer|exists:aco_acolhido,aco_id_aco',
            'ate_existente' => 'required|boolean',
            'ate_nome' => 'required|string|max:255',
            'ate_telefone' => 'required|string|max:30',
            'ate_expires_at' => 'required|date|after:now',
        ], [
            'ate_expires_at.after' => 'O prazo para entrar deve ser posterior à data e hora atual.',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Erro de validação.',
                'errors' => $validator->errors()
            ], 422);
        }

        // Validate the relationship between the person and the record
        if (
            ($request->boolean('ate_existente') && !$request->filled('ate_id_acolhido')) ||
            (!$request->boolean('ate_existente') && $request->filled('ate_id_acolhido'))
        ) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Dados do acolhido inconsistentes.'
            ], 422);
        }

        // Generate a secure invitation token
        $token = Str::random(64);

        $atendimento = new AtendimentoVirtual();

        // Collaborator who created the meeting
        // Adjust this according to your authentication structure.
        $atendimento->ate_id_col = $request->ate_id_col;

        $atendimento->ate_id_acolhido = $request->ate_id_acolhido;
        $atendimento->ate_existente = $request->ate_existente;
        $atendimento->ate_nome = $request->ate_nome;
        $atendimento->ate_telefone = $request->ate_telefone;

        // Store only the token hash
        $atendimento->ate_token = hash('sha256', $token);
        $atendimento->ate_token_encrypted = Crypt::encryptString($token);

        $atendimento->ate_status = 'created';
        $atendimento->ate_expires_at = $request->ate_expires_at;

        $atendimento->ate_created_at = date("Y-m-d H:i:s");
        $atendimento->ate_updated_at = date("Y-m-d H:i:s");

        $atendimento->save();

        $ate = new AtendimentoVirtualResource($atendimento);

        $arr_result = [
            "status" => true,
            "mensagem" => "Atendimento criado com sucesso!!!",
            "data" => $ate,
            "token" => $token
        ];

        return response()->json($arr_result, 200);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $atendimento = AtendimentoVirtual::findOrFail($id);

        $ate = new AtendimentoVirtualResource($atendimento);

        $arr_result = [
            "status" => true,
            "mensagem" => "Dados do Atendimento!!!",
            "data" => $ate
        ];

        return response()->json($arr_result, 200);
    }

    /**
     * Retrieve the invitation for an attendance.
     */
    public function convite(string $id)
    {
        $atendimento = AtendimentoVirtual::findOrFail($id);

        if (empty($atendimento->ate_token_encrypted)) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Este atendimento não possui um convite recuperável.'
            ], 422);
        }

        try {

            $token = Crypt::decryptString($atendimento->ate_token_encrypted);

            //$link = url('/api/atendimento/entrar/' . $token);
            $link = route('video.atendimento', ['token' => $token]);

            $prazo = $atendimento->ate_expires_at
                ? date('d/m/Y H:i', strtotime($atendimento->ate_expires_at))
                : 'Não informado';

            $mensagem = "Olá, {$atendimento->ate_nome}!\n\n";
            $mensagem .= "Seu atendimento virtual foi agendado.\n\n";
            $mensagem .= "Para participar, acesse o link abaixo:\n";
            $mensagem .= "{$link}\n\n";
            $mensagem .= "Prazo para entrar: {$prazo}.";

            return response()->json([
                'status' => true,
                'mensagem' => 'Convite recuperado com sucesso!',
                'data' => [
                    'ate_id' => $atendimento->ate_id,
                    'ate_nome' => $atendimento->ate_nome,
                    'ate_telefone' => $atendimento->ate_telefone,
                    'link' => $link,
                    'convite' => $mensagem
                ]
            ], 200);

        } catch (\Exception $e) {

            return response()->json([
                'status' => false,
                'mensagem' => 'Não foi possível recuperar o convite.'
            ], 500);
        }
    }

    public function valida(string $token)
    {
        $teste = hash('sha256', $token);

        $atendimento = AtendimentoVirtual::where('ate_token', $teste)
            ->whereNull('ate_deleted_at')
            ->first();

        // 1. Token validation
        if (!$atendimento) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Token inválido.'
            ], 401);
        }

        // 2. Expiration validation
        if (
            $atendimento->ate_expires_at &&
            now()->greaterThan($atendimento->ate_expires_at)
        ) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Convite expirado.'
            ], 401);
         }
            // 3. Validate attendance status
        if (in_array($atendimento->ate_status, ['finished', 'cancelled'])) {
                return response()->json([
                    'status' => false,
                    'mensagem' => $atendimento->ate_status === 'cancelled'
                        ? 'Este atendimento foi cancelado.'
                        : 'Este atendimento já foi finalizado.'
                ], 410);
        }

        // 4. Token and expiration are valid
        return response()->json([
            'status' => true,
            'mensagem' => 'Token válido.',
            'data' => [
                'ate_id' => $atendimento->ate_id,
                'ate_nome' => $atendimento->ate_nome,
                'ate_expires_at' => $atendimento->ate_expires_at->format('Y-m-d H:i:s')
            ]
        ], 200);
   }

   public function iniciar(string $id)
   {
        $atendimento = AtendimentoVirtual::find($id);

        if (!$atendimento || $atendimento->ate_deleted_at !== null) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Atendimento não encontrado.'
            ], 404);
        }

        if ($atendimento->ate_status !== 'created') {
            return response()->json([
                'status' => false,
                'mensagem' => 'Este atendimento não pode ser iniciado.',
                'ate_status' => $atendimento->ate_status
            ], 422);
        }

        if (now()->greaterThan($atendimento->ate_expires_at)) {
            return response()->json([
                'status' => false,
                'mensagem' => 'O prazo deste atendimento expirou.'
            ], 422);
        }

        $updated = AtendimentoVirtual::where('ate_id', $id)
            ->where('ate_status', 'created')
            ->whereNull('ate_deleted_at')
            ->update([
                'ate_status' => 'started',
                'ate_started_at' => now(),
                'ate_updated_at' => now(),
            ]);

        if (!$updated) {
            return response()->json([
                'status' => false,
                'mensagem' => 'O atendimento já foi iniciado ou alterado.'
            ], 422);
        }

        broadcast(new \App\Events\AtendimentoIniciado($id, 'started'));

        return response()->json([
            'status' => true,
            'mensagem' => 'Atendimento iniciado com sucesso!',
            'ate_id' => $id,
            'ate_status' => 'started'
        ], 200);
   }

   public function finalizar(Request $request, string $id)
    {
        $validated = $request->validate([
            'tipoParticipante' => 'required|in:acolhido,colaborador',
        ]);

        // Only the collaborator can officially finalize attendance
        if ($validated['tipoParticipante'] !== 'colaborador') {
            return response()->json([
                'status' => false,
                'mensagem' => 'Somente o colaborador pode finalizar o atendimento.',
            ], 403);
        }

        $atendimento = AtendimentoVirtual::where('ate_id', $id)
            ->whereNull('ate_deleted_at')
            ->first();

        if (!$atendimento) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Atendimento não encontrado.',
            ], 404);
        }

        if ($atendimento->ate_status !== 'started') {
            return response()->json([
                'status' => false,
                'mensagem' => 'Este atendimento não pode ser finalizado.',
                'ate_status' => $atendimento->ate_status,
            ], 422);
        }

        $agora = now();

        $updated = AtendimentoVirtual::where('ate_id', $id)
            ->where('ate_status', 'started')
            ->whereNull('ate_deleted_at')
            ->update([
                'ate_status' => 'finished',
                'ate_finished_at' => $agora,
                'ate_updated_at' => $agora,
            ]);

        if (!$updated) {
            return response()->json([
                'status' => false,
                'mensagem' => 'O atendimento já foi finalizado ou alterado.',
            ], 422);
        }

        // Notify both participants through Reverb
        broadcast(new \App\Events\AtendimentoFinalizado($id, 'finished'));

        return response()->json([
            'status' => true,
            'mensagem' => 'Atendimento finalizado com sucesso!',
            'ate_id' => $id,
            'ate_status' => 'finished',
        ], 200);
    }
   /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $atendimento = AtendimentoVirtual::findOrFail($id);

        $input = $request->all();

        $validator = Validator::make($input, [
            'ate_nome' => 'sometimes|required|string|max:255',
            'ate_telefone' => 'sometimes|required|string|max:30',
            'ate_status' => 'sometimes|required|string|max:30',
            'ate_expires_at' => 'nullable|date',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'error' => $validator->errors()
            ], 401);
        }

        $atendimento->fill($request->only([
            'ate_nome',
            'ate_telefone',
            'ate_status',
            'ate_expires_at',
            'ate_started_at',
            'ate_finished_at',
        ]));

        $atendimento->ate_updated_at = date("Y-m-d H:i:s");

        $atendimento->save();

        $ate = new AtendimentoVirtualResource($atendimento);

        $arr_result = [
            "status" => true,
            "mensagem" => "Atendimento atualizado com sucesso!!!",
            "data" => $ate
        ];

        return response()->json($arr_result, 200);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $model = AtendimentoVirtual::find($id);

        if (!$model) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Atendimento não encontrado.'
            ], 404);
        }

        // Business rule: only created attendances can be deleted.
        if (!in_array($model->ate_status, ['created'])) {
            return response()->json([
                'status' => false,
                'mensagem' => 'Somente atendimentos não iniciados podem ser excluídos.'
            ], 422);
        }

        $model->ate_deleted_at = date("Y-m-d H:i:s");
        $model->save();

        return response()->json([
            'status' => true,
            'mensagem' => 'Atendimento excluído com sucesso!'
        ], 200);
    }
    /**
     * Search existing acolhidos.
     */
    public function acolhidos(Request $request)
    {
        $termo = $request->input('termo');

        $result = Acolhido::where('aco_nome', 'ILIKE', "%{$termo}%")
            ->orderBy('aco_nome')
            ->limit(20)
            ->get();

        return response()->json([
            'status' => true,
            'mensagem' => 'Dados dos acolhidos',
            'data' => $result
        ], 200);
    }
}

/*
// 3. Validate attendance status
if (in_array($atendimento->ate_status, ['finished', 'cancelled'])) {
    return response()->json([
        'status' => false,
        'mensagem' => $atendimento->ate_status === 'cancelled'
            ? 'Este atendimento foi cancelado.'
            : 'Este atendimento já foi finalizado.'
    ], 410);
}
*/
