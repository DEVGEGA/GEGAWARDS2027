<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('voters', function (Blueprint $table) {
            $table->id();
            $table->char('voter_hash', 64)->unique();
            $table->string('reference', 20)->unique();
        });

        Schema::create('votes', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->foreignId('candidate_id')->constrained()->restrictOnDelete();
            $table->char('voter_hash', 64);
            $table->string('channel', 5);
            $table->char('ip_hash', 64)->nullable();
            $table->char('cast_at', 19); // UTC text, so the sealed value never changes format
            $table->char('prev_hash', 64);
            $table->char('hash', 64)->unique();
            $table->unique(['voter_hash', 'category_id']); // R1
            $table->index(['ip_hash', 'cast_at']);
        });

        Schema::create('vote_flags', function (Blueprint $table) {
            $table->id();
            $table->foreignId('vote_id')->constrained()->restrictOnDelete();
            $table->string('action', 10); // flagged, released or excluded
            $table->string('reason', 500);
            $table->foreignId('user_id')->nullable()->constrained()->restrictOnDelete();
            $table->dateTime('created_at');
        });

        Schema::create('vote_chain', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('votes');
            $table->char('hash', 64);
        });
        DB::table('vote_chain')->insert(['id' => 1, 'votes' => 0, 'hash' => str_repeat('0', 64)]);

        $sqlite = DB::getDriverName() === 'sqlite';
        foreach (['votes', 'vote_flags'] as $name) {
            foreach (['update', 'delete'] as $verb) {
                $head = "CREATE TRIGGER {$name}_no_{$verb} BEFORE ".strtoupper($verb)." ON {$name}";
                DB::unprepared($sqlite
                    ? "{$head} BEGIN SELECT RAISE(ABORT, 'sealed rows cannot change'); END"
                    : "{$head} FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'sealed rows cannot change'");
            }
        }
    }

    public function down(): void
    {
        foreach (['vote_chain', 'vote_flags', 'votes', 'voters'] as $name) {
            Schema::dropIfExists($name);
        }
    }
};
