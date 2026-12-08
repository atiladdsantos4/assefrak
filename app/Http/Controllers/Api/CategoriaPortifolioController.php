<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Validator;
use App\Models\CategoriaPortifolio;
use App\Http\Resources\CategoriaPortifolioResource;

class CategoriaPortifolioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $all = $request->all();

        if( isset($all["listagem"]) ){ //para renderizar as interfaces convencionais
           $result_cap = CategoriaPortifolio::orderBy('cap_descricao')->get();
           $result = CategoriaPortifolioResource::collection($result_cap); //only works for colection

           $response = [
                'status' => true,
                'message' => 'Dados Categorias de Portfólio',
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
        $request->merge(['cap_created_at' => date("Y-m-d H:i:s")]);
        $input = $request->all();

        $validator = Validator::make($input, [
            'cap_descricao' => 'required|string|not_in:null',
        ]);

        if($validator->fails()){
            $teste = $validator->errors();
            if ($validator->fails())  {
                return response()->json(['error'=>$validator->errors()], 401);
            }
        }

        $CategoriaPortifolio = CategoriaPortifolio::create($input);

        $cap = new CategoriaPortifolioResource(CategoriaPortifolio::findOrFail($CategoriaPortifolio->cap_id_cap));

        $arr_result = [
            "status" => true,
            "mensagem" => "Categoria de Portfólio Inserida com sucesso!!!",
            "data" => $cap,
        ];

        return json_encode($arr_result,JSON_PRETTY_PRINT);

    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request,string $id)
    {
       //$cap = CategoriaPortifolio::find($id);

       $cli = new CategoriaPortifolioResource(CategoriaPortifolio::findOrFail($id));

       $arr_result = [
            "status" => true,
            "mensagem" => "Dados da Categoria de Portfólio!!!",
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
       $CategoriaPortifolio = CategoriaPortifolio::find($id);
       $CategoriaPortifolio->update($input);

       $cap = new CategoriaPortifolioResource($CategoriaPortifolio);
       $arr_result = [
            "status" => true,
            "mensagem" => "Categoria de Portfólio Atualizada com Sucesso!!!",
            "data" => $cap
        ];

        return json_encode($arr_result,JSON_PRETTY_PRINT);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $model = CategoriaPortifolio::find($id);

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
