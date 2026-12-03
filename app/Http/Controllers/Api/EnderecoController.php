<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\Endereco;
use App\Http\Resources\EnderecoResource;

class EnderecoController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $all = $request->all();

        if( isset($all["listagem"]) ){ //para renderizar as interfaces convencionais

            $result_end = Endereco::orderBy('end_rua')->get();
            $result = EnderecoResource::collection($result_end);

            $response = [
                'status' => true,
                'message' => 'Dados Endereços',
                'data'    => $result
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
        $input = null;

        //criar a data de criação
        $request->merge(['end_created_at' => date("Y-m-d H:i:s")]);
        $input = $request->all();

        $validator = Validator::make($input, [
            'end_id_col' => 'required',
            'end_rua' => 'required',
            'end_bairro' => 'required',
            'end_cep' => 'required',
            'end_cid' => 'required',
            'end_est' => 'required',
        ]);

        if($validator->fails()){
            $teste = $validator->errors();
            if ($validator->fails())  {
                return response()->json(['error'=>$validator->errors()], 401);
            }
        }

        $Endereco = Endereco::create($input);

        $end = new EnderecoResource(Endereco::findOrFail($Endereco->end_id_end));

        $arr_result = [
            "status" => true,
            "mensagem" => "Endereço Inserido com sucesso!!!",
            "data" => $end,
        ];

        return json_encode($arr_result,JSON_PRETTY_PRINT);

    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request,string $id)
    {
       //$end = Endereco::find($id);

       $cli = new EnderecoResource(Endereco::findOrFail($id));

       $arr_result = [
            "status" => true,
            "mensagem" => "Dados do Endereço!!!",
            "data" => $cli
       ];

       return json_encode($arr_result,JSON_PRETTY_PRINT);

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
       $Endereco = Endereco::find($id);

       if (!$Endereco) {
           return response()->json([
               'status' => false,
               'mensagem' => 'Endereço não encontrado!!!',
           ], 404);
       }

       $Endereco->update($input);

       $end = new EnderecoResource($Endereco);

       $arr_result = [
            "status" => true,
            "mensagem" => "Endereço Atualizado com Sucesso!!!",
            "data" => $end
        ];

        return json_encode($arr_result,JSON_PRETTY_PRINT);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $model = Endereco::find($id);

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
