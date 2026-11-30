<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Models\Mural;
use App\Http\Resources\MuralResource;
use Illuminate\Support\Facades\Storage;

class MuralController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $all = $request->all();

        if (isset($all["listagem"])) {
            $result_mur = Mural::orderBy('mur_id_mur')->get();
            $result = MuralResource::collection($result_mur);

            $response = [
                'status' => true,
                'message' => 'Dados Murais',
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
        $request->merge(['mur_created_at' => date("Y-m-d H:i:s")]);
        $input = $request->all();
        //$postjson = json_decode($input["mur_lista"], true);

        $validator = Validator::make($input, [
            'mur_ativo' => 'required|in:0,1',
            'mur_lista' => 'required',
        ]);


        if ($validator->fails()) {
           return response()->json(['error' => $validator->errors()], 401);
        }

        $Mural = Mural::create($input);
        $files = $request->file('file');
        foreach ($files as $file) {
           $fileName  = $file->getClientOriginalName();
           $path = 'img/carrosel/'.$fileName;
           Storage::disk('inertia_img')->put($path, file_get_contents($file));
            // Process each uploaded file
        }

        //$postjson = json_decode($input["mur_lista"], true);
        $file = $request->file('file');
        $fileName  = $file->getClientOriginalName();
        $path = 'img/apresentacao/'.$idfolder.'/'.$postjson["meta"][0]["path"];
        //Adiciona a nova imagem e atualiza o conteudo
        Storage::disk('inertia_img')->put($path, file_get_contents($file));

        // //atualiza o campo meta com o id do item evento para posterior atualizaçao de imagem
        // $postjson["meta"][0]["idslideitem"] = $eventoItem->evi_id_evi;
        // $postjson["meta"][0]["file"] = [];
        // $input["evi_dados_inf"] = json_encode($postjson);
        // $eviItem = Apresentacao::find($input["apr_id_apr"]);
        // $eviItem->update($input);


        $mur = new MuralResource(
            Mural::findOrFail($Mural->mur_id_mur)
        );

        $arr_result = [
            "status" => true,
            "mensagem" => "Mural Inserido com sucesso!!!",
            "data" => $mur,
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request, string $id)
    {
        $mur = new MuralResource(
            Mural::findOrFail($id)
        );

        $arr_result = [
            "status" => true,
            "mensagem" => "Dados do Mural!!!",
            "data" => $mur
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

        //--> Altera status de exibição na lista
        if($request->has('exibe')){

            $mural = Mural::findOrFail($id);
            $item_id = $request->item_id;
            $exibe = $request->boolean('exibe');

            $lista = $mural->mur_lista;

            foreach ($lista['meta'] as &$item) {
                if ($item['id'] == $item_id) {
                    $item['exibe'] = $exibe;
                    break;
                }
            }
            unset($item);

            $mural->update([
                'mur_lista' => $lista
            ]);

            $arr_result = [
                "status" => true,
                "mensagem" => "Mural Atualizado com Sucesso!!!",
                "data" =>  new MuralResource($mural)
            ];

            return json_encode($arr_result, JSON_PRETTY_PRINT);
        }

        //atualização geral//
        $input = $request->all();

        $Mural = Mural::findOrFail($id);

        $validator = Validator::make($input, [
            'mur_ativo' => 'sometimes|required|in:0,1',
            'mur_lista' => 'sometimes|required',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()], 401);
        }







        $files = $request->file('file');
        if($files != null){

            //discard unused images//
            $oldjson = $Mural->mur_lista;
            $postjson = json_decode($input['mur_lista'], true);
            $oldPaths = collect($oldjson['meta'] ?? [])
            ->pluck('path')
            ->filter();

            $newPaths = collect($postjson['meta'] ?? [])
                ->pluck('path')
                ->filter();

            $deletedImages = $oldPaths->diff($newPaths);

            //control of new images//

            foreach ($files as $file) {
            $fileName  = $file->getClientOriginalName();
            $path = 'img/carrosel/'.$fileName;
            Storage::disk('inertia_img')->put($path, file_get_contents($file));
                // Process each uploaded file
            }

            $Mural->update($input);

            foreach ($deletedImages as $path) {
              Storage::disk('inertia_img')->delete('img/' . $path);
            }
        }
        // fim do controle de imagens //


        $mur = new MuralResource($Mural);

        $arr_result = [
            "status" => true,
            "mensagem" => "Mural Atualizado com Sucesso!!!",
            "data" => $mur
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $model = Mural::find($id);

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
