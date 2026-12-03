<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Database\Eloquent\Casts\Attribute;

class Endereco extends Model
{
    //end_id_end,end_id_col,end_rua,end_bairro,end_cep,end_cid,end_est,end_created_at,end_updated_at,end_deleted_at
    use HasFactory,SoftDeletes;//preenche deletet_at e nao delete registro //;
    public $timestamps = true; //--> update automarically by laravel <--//
    protected $table = 'end_endereco';
    protected $primaryKey = 'end_id_end';
    protected $appends = ['acao'];
    protected $fillable = [
       'end_id_end','end_id_col','end_rua','end_bairro','end_cep','end_cid','end_est','end_created_at','end_updated_at','end_deleted_at'
    ];
    protected $dates = ['end_deleted_at'];//campo obrigatório pra o SoftDeletes

    const CREATED_AT  = 'end_created_at';
    const UPDATED_AT  = 'end_updated_at';
    const DELETED_AT  = 'end_deleted_at';

    //protected $dateFormat = 'U';

    protected $casts = [//output
        'end_created_at' => 'datetime:Y-m-d H:i:s',
        'end_updated_at' => 'datetime:Y-m-d H:i:s',
        'end_deleted_at' => 'datetime:Y-m-d H:i:s',
    ];

    public function colaborador(){ //--> relacionamento
      return $this->belongsTo(Colaborador::class, 'end_id_col', 'col_id_col');
    }

    public function cidade(){ //--> relacionamento
      return $this->belongsTo(Cidade::class, 'end_cid', 'cid_id_cid');
    }

    public function estado(){ //--> relacionamento
      return $this->belongsTo(Estado::class, 'end_est', 'est_id_est');
    }

    protected function getacaoAttribute(){ //--> qtde_escopos
        return 1;
    }

    //boot events
    public static function boot()
    {
        parent::boot();

        self::creating(function($model){//before create
            $model->end_created_at = date("Y-m-d H:i:s.u");
            $model->end_updated_at = date("Y-m-d H:i:s.u");
        });

        self::updating(function($model){
            $model->end_updated_at = date("Y-m-d H:i:s.u");
        });
    }
}
