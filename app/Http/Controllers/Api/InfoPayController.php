<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\InfoPay;
use App\Http\Resources\InfoPayResource;

class InfoPayController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $all = $request->all();

        if( isset($all["listagem"]) ){

            $result_inp = InfoPay::orderBy('created_at', 'desc')->get();
            $result = InfoPayResource::collection($result_inp);

            $response = [
                'status' => true,
                'message' => 'Dados dos Pagamentos',
                'data' => $result
            ];

            return response()->json($response, 200);
        }
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $input = $request->all();

        $validator = Validator::make($input, [
            'inp_order_id' => 'required|numeric',
            'inp_payload' => 'required|array',
            'inp_checkout_url' => 'nullable|url',
            'inp_status' => 'required|string|max:30',
        ]);

        if($validator->fails()){
            return response()->json(['error' => $validator->errors()], 401);
        }

        $InfoPay = InfoPay::create($input);

        $inp = new InfoPayResource(
            InfoPay::findOrFail($InfoPay->inp_id_inp)
        );

        $arr_result = [
            "status" => true,
            "mensagem" => "Informações de Pagamento Inseridas com Sucesso!!!",
            "data" => $inp,
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $inp = new InfoPayResource(
            InfoPay::findOrFail($id)
        );

        $arr_result = [
            "status" => true,
            "mensagem" => "Dados do Pagamento!!!",
            "data" => $inp
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        $input = $request->all();

        $validator = Validator::make($input, [
            'inp_order_id' => 'sometimes|required|numeric',
            'inp_payload' => 'sometimes|required|array',
            'inp_checkout_url' => 'nullable|url',
            'inp_status' => 'sometimes|required|string|max:30',
        ]);

        if($validator->fails()){
            return response()->json(['error' => $validator->errors()], 401);
        }

        $InfoPay = InfoPay::findOrFail($id);
        $InfoPay->update($input);

        $inp = new InfoPayResource($InfoPay);

        $arr_result = [
            "status" => true,
            "mensagem" => "Pagamento Atualizado com Sucesso!!!",
            "data" => $inp
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $model = InfoPay::find($id);

        if ($model) {
            $model->delete();
        }

        $arr_result = [
            "status" => true,
            "mensagem" => "Registro excluido com Sucesso!!!",
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }
}
