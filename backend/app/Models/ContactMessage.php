<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactMessage extends Model
{
    protected $guarded = [];

    protected $hidden = ['email', 'ip_hash'];

    protected function casts(): array
    {
        return ['email' => 'encrypted'];
    }
}