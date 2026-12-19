<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Nominator extends Model
{
    protected $guarded = [];

    protected $hidden = ['email', 'phone', 'email_hash', 'phone_hash'];

    protected function casts(): array
    {
        return ['email' => 'encrypted', 'phone' => 'encrypted'];
    }
}