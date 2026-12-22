<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('nominations', function (Blueprint $table) {
            $table->string('reference', 20)->change();
        });
    }

    public function down(): void
    {
        // Left wide on purpose: narrowing it would break saved references.
    }
};