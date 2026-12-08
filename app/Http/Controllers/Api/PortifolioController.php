<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;
use Illuminate\Support\Facades\Validator;
use App\Models\Portifolio;
use App\Http\Resources\PortifolioResource;
use Illuminate\Support\Facades\Storage;
use App\Events\PortfolioUpdated;

class PortifolioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $all = $request->all();

        if( isset($all["listagem"]) ){ //para renderizar as interfaces convencionais
           $result_por = Portifolio::orderBy('por_id_por')->get();
           $result = PortifolioResource::collection($result_por); //only works for colection

           $response = [
                'status' => true,
                'message' => 'Dados Portfólios',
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
        $request->merge(['por_created_at' => date("Y-m-d H:i:s")]);
        $input = $request->all();

        $validator = Validator::make($input, [
            'por_id_cap' => 'required',
            'por_ativo' => 'required',
            'por_lista' => 'required',
        ]);

        if($validator->fails()){
            $teste = $validator->errors();
            if ($validator->fails())  {
                return response()->json(['error'=>$validator->errors()], 401);
            }
        }

        $postjson = json_decode($input['por_lista'], true);
        $input['por_lista'] = $postjson;
        $Portifolio = Portifolio::create($input);
        $categoria = mb_strtolower($Portifolio->categoria->cap_descricao, 'UTF-8');
        $files = $request->file('file');
        $ok = false;
        foreach ($files as $file) {
           $fileName  = $file->getClientOriginalName();
           $path = "img/portifolio/$categoria/".$fileName;
           if (Storage::disk('inertia_img')->put($path, file_get_contents($file))) {
                $ok = true;
           } else {
                $arr_result = [
                    "status" => false,
                    "mensagem" => "Image storagement fail",
                    "data" => $path,
                ];
                return json_encode($arr_result,JSON_PRETTY_PRINT);
           }
           // Process each uploaded file
        }

        if($ok){
            $postjson['meta'] = array_map(
                fn($item) => ['imagesaved' => true] + $item,
                $postjson['meta']
            );
            $Portifolio->por_lista = $postjson;
            $Portifolio->save();
        }

        $por = new PortifolioResource(Portifolio::findOrFail($Portifolio->por_id_por));

        $arr_result = [
            "status" => true,
            "mensagem" => "Portfólio Inserido com sucesso!!!",
            "data" => $por,
        ];

        return json_encode($arr_result,JSON_PRETTY_PRINT);

    }

    /**
     * Display the specified resource.
     */
    public function show(Request $request,string $id)
    {
       //$por = Portifolio::find($id);

       $cli = new PortifolioResource(Portifolio::findOrFail($id));

       $arr_result = [
            "status" => true,
            "mensagem" => "Dados do Portfólio!!!",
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
        $Portifolio = Portifolio::findOrFail($id);

        //exclui imagem da lista
        if( isset($input["delete_images"]) ){

            $oldjson = $Portifolio->por_lista;

            $postjson = json_decode($input['por_lista'], true);

            $oldPaths = collect($oldjson['meta'] ?? [])
                ->where('imagesaved', true)
                ->pluck('path')
                ->filter();

            $newPaths = collect($postjson['meta'] ?? [])
                ->pluck('path')
                ->filter();

            $deletedImages = $oldPaths->diff($newPaths);

            $Portifolio->update(['por_lista' => $postjson]);

            //$por = new PortifolioResource($Portifolio->fresh());

            $imagemDeletada = false;

            foreach ($deletedImages as $path) {
                if (Storage::disk('inertia_img')->delete('img/' . $path)) {
                    $imagemDeletada = true;
                }
            }

            // Broadcast only if at least one image was deleted
            if ($imagemDeletada) {
                event(new PortfolioUpdated($Portifolio->por_id_por));
            }

            $por = new PortifolioResource($Portifolio->fresh());


            $arr_result = [
                "status" => true,
                "mensagem" => "Portfólio Atualizado com Sucesso!!!",
                "data" => $por
            ];

            return json_encode($arr_result, JSON_PRETTY_PRINT);

        }

        //exclui desabilita o item pra exibicao//
        //--> Altera status de exibição na lista
        if($request->has('exibe')){

            $portifolio = Portifolio::findOrFail($id);
            $item_id = $request->item_id;
            $exibe = $request->boolean('exibe');

            $lista = $portifolio->por_lista;

            foreach ($lista['meta'] as &$item) {
                if ($item['id'] == $item_id) {
                    $item['exibe'] = $exibe;
                    break;
                }
            }
            unset($item);

            $portifolio->update([
                'por_lista' => $lista
            ]);

            $arr_result = [
                "status" => true,
                "mensagem" => "Portifolio Atualizado com Sucesso!!!",
                "data" =>  new PortifolioResource($portifolio)
            ];

            return json_encode($arr_result, JSON_PRETTY_PRINT);
        }

        // Preserve original JSON before updating
        $oldjson = $Portifolio->por_lista;

        $postjson = json_decode($input['por_lista'], true);

        $oldPaths = collect($oldjson['meta'] ?? [])
            ->pluck('path')
            ->filter();

        $newPaths = collect($postjson['meta'] ?? [])
            ->pluck('path')
            ->filter();

        $deletedImages = $oldPaths->diff($newPaths);

        // Upload new images
        $files = $request->file('file');
        if ($files != null) {
            foreach ($files as $file) {
                $fileName = $file->getClientOriginalName();

                $imagem = collect($postjson['meta'])
                    ->firstWhere('nome', $fileName);

                $categoria = $imagem['categoria'];

                $path = 'img/portifolio/' . $categoria . '/' . $fileName;

                Storage::disk('inertia_img')->put(
                    $path,
                    file_get_contents($file)
                );

                foreach ($postjson['meta'] as &$item) {
                   if ($item['nome'] === $fileName) {
                      $item['imagesaved'] = true;
                      break;
                   }
                }
                unset($item);

            }
            $input['por_lista'] = json_encode($postjson);

            // Update Portfolio record
            $Portifolio->update($input);
            //event broadcast//
            event(new PortfolioUpdated($Portifolio->por_id_por));

            // Delete removed images
            foreach ($deletedImages as $path) {
                Storage::disk('inertia_img')->delete('img/' . $path);
            }
        }

        $por = new PortifolioResource($Portifolio->fresh());

        $arr_result = [
            "status" => true,
            "mensagem" => "Portfólio Atualizado com Sucesso!!!",
            "data" => $por
        ];

        return json_encode($arr_result, JSON_PRETTY_PRINT);
    }


    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $model = Portifolio::find($id);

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
