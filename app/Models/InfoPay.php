<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class InfoPay extends Model
{
    use HasFactory;

    public $timestamps = true;

    protected $table = 'inp_info_pay';
    protected $primaryKey = 'inp_id_inp';

    protected $fillable = [
        'inp_order_id',
        'inp_payload',
        'inp_checkout_url',
        'inp_status',
    ];

    protected $casts = [
        'inp_payload' => 'array',
        'created_at' => 'datetime:Y-m-d H:i:s',
        'updated_at' => 'datetime:Y-m-d H:i:s',
    ];
}
