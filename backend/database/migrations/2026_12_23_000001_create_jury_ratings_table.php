<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('jury_ratings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('juror_id')->constrained('users');
            $table->foreignId('category_id')->constrained('categories');
            $table->foreignId('nominee_id')->constrained('nominees');
            $table->unsignedTinyInteger('stars')->nullable();
            $table->boolean('recused')->default(false);
            $table->timestamps();
            $table->unique(['juror_id', 'nominee_id', 'category_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('jury_ratings');
    }
};
