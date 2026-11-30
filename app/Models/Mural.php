<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class Mural extends Model
{
    use HasFactory, SoftDeletes;

    public $timestamps = true;

    protected $table = 'mur_mural';

    protected $primaryKey = 'mur_id_mur';

    protected $fillable = [
        'mur_nome',
        'mur_ativo',
        'mur_lista'
    ];

    protected $dates = ['mur_deleted_at'];//campo obrigatório pra o SoftDeletes

    const CREATED_AT  = 'mur_created_at';
    const UPDATED_AT  = 'mur_updated_at';
    const DELETED_AT  = 'mur_deleted_at';

    protected $casts = [
        'mur_lista' => 'array',
        'mur_created_at' => 'datetime:Y-m-d H:i:s',
        'mur_updated_at' => 'datetime:Y-m-d H:i:s',
    ];

     public static function boot()
    {
        parent::boot();

        self::saving(function ($model) {

        $camposJson = [
            'mur_lista',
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
            $model->mur_created_at = date("Y-m-d H:i:s.u");
            $model->mur_updated_at = date("Y-m-d H:i:s.u");
        });

        self::updating(function($model){
            $model->mur_updated_at = date("Y-m-d H:i:s.u");
        });
        /*
        self::created(function($model){
            // ... code here
        });


        self::updated(function($model){
            // ... code here
        });

        self::deleting(function($model){
            // ... code here
        });

        self::deleted(function($model){
            // ... code here
        });
        */
    }
}
