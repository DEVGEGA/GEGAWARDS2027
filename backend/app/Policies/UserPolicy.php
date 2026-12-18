<?php

namespace App\Policies;

use App\Models\User;

// Staff are managed by super admins only, and never deleted: deactivate instead (R10).
class UserPolicy
{
    public function viewAny(User $user): bool { return $user->isSuperAdmin(); }
    public function view(User $user, User $target): bool { return $user->isSuperAdmin(); }
    public function create(User $user): bool { return $user->isSuperAdmin(); }
    public function update(User $user, User $target): bool { return $user->isSuperAdmin(); }
    public function delete(User $user, User $target): bool { return false; }
    public function deleteAny(User $user): bool { return false; }
    public function restore(User $user, User $target): bool { return false; }
    public function forceDelete(User $user, User $target): bool { return false; }
}