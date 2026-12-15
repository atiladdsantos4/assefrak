<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Aniversario extends Model
{
    protected $table = 'v_aniversario';

    protected $primaryKey = 'col_id_col';

    public $timestamps = false;

    public $incrementing = false;

    protected $keyType = 'int';

    protected $guarded = [];

    protected function casts(): array
    {
        return [
            'col_imagem' => 'array',
        ];
    }
}
