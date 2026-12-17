<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('phases', function (Blueprint $table) {
            $table->id();
            $table->string('key', 32)->unique();
            $table->dateTime('opens_at')->nullable();   // stored in UTC
            $table->dateTime('closes_at')->nullable();  // exclusive
            $table->string('manual_override', 8)->nullable(); // open or closed
            $table->string('override_reason')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('phases');
    }
};