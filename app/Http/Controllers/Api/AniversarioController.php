<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Aniversario;
use App\Http\Resources\AniversarioResource;

class AniversarioController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        $all = $request->all();

        if (isset($all["listagem"])) {

            $result_ani = Aniversario::orderBy('dia')
                ->orderBy('col_name')
                ->get();

            $result = AniversarioResource::collection($result_ani);

            $response = [
                'status'  => true,
                'message' => 'Dados Aniversariantes',
                'data'    => $result
            ];

            return response()->json($response, 200);
        }

        return response()->json([
            'status'  => false,
            'message' => 'Parâmetro listagem não informado',
            'data'    => []
        ], 400);
    }
}
