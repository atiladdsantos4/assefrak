<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute;

class CategoriaPortifolio extends Model
{
    use HasFactory,SoftDeletes;

    public $timestamps = true;
    protected $table = 'cap_categoria_portifolio';
    protected $primaryKey = 'cap_id_cap';
    protected $appends = ['acao'];
    protected $fillable = [
       'cap_descricao','cap_created_at','cap_updated_at','cap_deleted_at'
    ];
    protected $dates = ['cap_deleted_at'];//campo obrigatório pra o SoftDeletes

    const CREATED_AT  = 'cap_created_at';
    const UPDATED_AT  = 'cap_updated_at';
    const DELETED_AT  = 'cap_deleted_at';

    protected $casts = [//output
        'cap_created_at' => 'datetime:Y-m-d H:i:s',
        'cap_updated_at' => 'datetime:Y-m-d H:i:s',
        'cap_deleted_at' => 'datetime:Y-m-d H:i:s',
    ];

    protected function getacaoAttribute(){ //--> qtde_escopos
        return 1;
    }

    //boot events
    public static function boot()
    {
        parent::boot();

        self::creating(function($model){//before create
            $model->cap_created_at = date("Y-m-d H:i:s.u");
            $model->cap_updated_at = date("Y-m-d H:i:s.u");
        });

        self::updating(function($model){
            $model->cap_updated_at = date("Y-m-d H:i:s.u");
        });
    }
}
