<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;

class AtendimentoVirtual extends Model
{
    use HasFactory,SoftDeletes;

    protected $table = 'ate_atendimento_virtual';

    protected $primaryKey = 'ate_id';

    public $timestamps = false;

    protected $fillable = [
        'ate_id_col',
        'ate_id_acolhido',
        'ate_existente',
        'ate_nome',
        'ate_telefone',
        'ate_token',
        'ate_status',
        'ate_expires_at',
        'ate_started_at',
        'ate_finished_at',
    ];

    protected $dates = ['ate_deleted_at'];//campo obrigatório pra o SoftDeletes

    const CREATED_AT  = 'ate_created_at';
    const UPDATED_AT  = 'ate_updated_at';
    const DELETED_AT  = 'ate_deleted_at';


    protected $casts = [
        'ate_existente' => 'boolean',
        'ate_expires_at' => 'datetime:Y-m-d H:i:s',
        'ate_started_at' => 'datetime:Y-m-d H:i:s',
        'ate_finished_at' => 'datetime:Y-m-d H:i:s',
        'ate_created_at' => 'datetime:Y-m-d H:i:s',
        'ate_updated_at' => 'datetime:Y-m-d H:i:s',
    ];

    // Relationships

    public function colaborador()
    {
        return $this->belongsTo(
            Colaborador::class,
            'ate_id_col',
            'col_id_col'
        );
    }

    
    public function acolhido()
    {
        return $this->belongsTo(
            Acolhido::class,
            'ate_id_acolhido',
            'aco_id_aco'
        );
    }

    // Boot events

    protected static function boot()
    {
        parent::boot();

        self::creating(function($model){//before create
            $model->ate_created_at = date("Y-m-d H:i:s.u");
            $model->ate_updated_at = date("Y-m-d H:i:s.u");
        });

        self::updating(function($model){
            $model->ate_updated_at = date("Y-m-d H:i:s.u");
        });
    }
}
