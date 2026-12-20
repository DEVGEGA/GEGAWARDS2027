<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\Nomination;
use App\Models\User;

// Every staff member can read nominations. Only super admins and screeners can act on them. Nobody deletes.
class NominationPolicy
{
    private function screens(User $user): bool
    {
        return $user->is_active && in_array($user->role, [Role::SuperAdmin, Role::Screener], true);
    }

    public function viewAny(User $user): bool { return true; }
    public function view(User $user, Nomination $nomination): bool { return true; }
    public function create(User $user): bool { return false; }
    public function update(User $user, Nomination $nomination): bool { return $this->screens($user); }
    public function delete(User $user, Nomination $nomination): bool { return false; }
    public function deleteAny(User $user): bool { return false; }
}