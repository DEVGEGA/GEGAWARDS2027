<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Nothing is ever deleted (R10): every foreign key restricts deletes.
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 80)->unique();
            $table->string('name', 120);
            $table->string('group_name', 60);
            $table->string('kind', 10)->index(); // voting, jury or tribute
            $table->unsignedSmallInteger('sort_order');
            $table->text('description')->nullable();
            $table->timestamps();
        });

        Schema::create('nominators', function (Blueprint $table) {
            $table->id();
            $table->string('name', 120);
            $table->char('email_hash', 64)->unique();
            $table->text('email');             // encrypted by the model, for receipts only
            $table->text('phone')->nullable(); // encrypted by the model
            $table->char('phone_hash', 64)->nullable()->index();
            $table->timestamps();
        });

        Schema::create('nominees', function (Blueprint $table) {
            $table->id();
            $table->string('name', 160);
            $table->string('normalized_name', 160)->index();
            $table->string('role', 160);
            $table->string('contact', 255)->nullable();
            $table->string('photo_path')->nullable();
            $table->foreignId('merged_into_id')->nullable()->constrained('nominees')->restrictOnDelete();
            $table->timestamps();
        });

        Schema::create('nominations', function (Blueprint $table) {
            $table->id();
            $table->string('reference', 12)->unique();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('nominator_id')->constrained()->restrictOnDelete();
            $table->foreignId('nominee_id')->constrained()->restrictOnDelete();
            $table->string('status', 12)->default('received')->index();
            $table->text('rejection_reason')->nullable();
            $table->text('reasons');
            $table->json('evidence_links')->nullable();
            $table->string('consent_version', 10);
            $table->dateTime('consent_at');
            $table->dateTime('submitted_at');
            $table->char('ip_hash', 64)->nullable();
            $table->timestamps();
            $table->unique(['nominator_id', 'category_id']); // R2
            $table->index(['category_id', 'status']);
        });

        Schema::create('candidates', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('nominee_id')->constrained()->restrictOnDelete();
            $table->string('organisation', 160)->nullable();
            $table->string('citation', 255)->nullable();
            $table->boolean('is_published')->default(false);
            $table->timestamps();
            $table->unique(['category_id', 'nominee_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('candidates');
        Schema::dropIfExists('nominations');
        Schema::dropIfExists('nominees');
        Schema::dropIfExists('nominators');
        Schema::dropIfExists('categories');
    }
};