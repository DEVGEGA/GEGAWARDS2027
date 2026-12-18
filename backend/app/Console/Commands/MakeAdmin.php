<?php

namespace App\Console\Commands;

use App\Enums\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rules\Password;

class MakeAdmin extends Command
{
    protected $signature = 'gega:make-admin {email} {--name=}';

    protected $description = 'Create or promote a super admin. The password is asked privately and never shown.';

    public function handle(): int
    {
        $email = strtolower(trim((string) $this->argument('email')));
        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('That is not a valid email address.');

            return self::FAILURE;
        }

        $password = (string) $this->secret('Password (at least 12 characters, with upper and lower case, a number and a symbol)');
        $check = Validator::make(['password' => $password], [
            'password' => ['required', Password::min(12)->mixedCase()->numbers()->symbols()],
        ]);
        if ($check->fails()) {
            foreach ($check->errors()->all() as $message) {
                $this->error($message);
            }

            return self::FAILURE;
        }

        $user = User::firstOrNew(['email' => $email]);
        $user->name = $this->option('name') ?: ($user->name ?: 'GEGA admin');
        $user->password = $password; // hashed by the model
        $user->role = Role::SuperAdmin;
        $user->is_active = true;
        $user->save();

        $this->info("Super admin ready: {$email}");

        return self::SUCCESS;
    }
}