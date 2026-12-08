<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Portifolio extends Model
{
    use HasFactory,SoftDeletes;

    public $timestamps = true;
    protected $table = 'por_portifolio';
    protected $primaryKey = 'por_id_por';
    protected $appends = ['acao'];
    protected $fillable = [
       'por_id_cap','por_ativo','por_lista','por_created_at','por_updated_at','por_deleted_at'
    ];
    protected $dates = ['por_deleted_at'];//campo obrigatório pra o SoftDeletes

    const CREATED_AT  = 'por_created_at';
    const UPDATED_AT  = 'por_updated_at';
    const DELETED_AT  = 'por_deleted_at';

    protected $casts = [//output
        'por_created_at' => 'datetime:Y-m-d H:i:s',
        'por_updated_at' => 'datetime:Y-m-d H:i:s',
        'por_deleted_at' => 'datetime:Y-m-d H:i:s',
        'por_lista' => 'array',
    ];

    public function categoria(){
      return $this->hasOne(CategoriaPortifolio::class, 'cap_id_cap', 'por_id_cap');
    }

    protected function getacaoAttribute(){ //--> qtde_escopos
        return 1;
    }

    //boot events
    public static function boot()
    {
        parent::boot();

        self::saving(function ($model) {
            $camposJson = [
                'por_lista',
            ];

            foreach ($camposJson as $campo) {
                $valor = $model->getAttribute($campo);

                if (is_string($valor)) {
                    $model->setAttribute(
                        $campo,
                        json_decode($valor, true, 512, JSON_THROW_ON_ERROR)
                    );
                }
            }
        });

        self::creating(function($model){//before create
            $model->por_created_at = date("Y-m-d H:i:s.u");
            $model->por_updated_at = date("Y-m-d H:i:s.u");
        });

        self::updating(function($model){
            $model->por_updated_at = date("Y-m-d H:i:s.u");
        });
    }
}
