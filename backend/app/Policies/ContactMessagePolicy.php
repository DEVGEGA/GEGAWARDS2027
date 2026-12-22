<?php

namespace App\Policies;

use App\Enums\Role;
use App\Models\ContactMessage;
use App\Models\User;

// Messages hold an email address, so only super admins and screeners read them. Read-only.
class ContactMessagePolicy
{
    private function reads(User $user): bool
    {
        return $user->is_active && in_array($user->role, [Role::SuperAdmin, Role::Screener], true);
    }

    public function viewAny(User $user): bool { return $this->reads($user); }
    public function view(User $user, ContactMessage $message): bool { return $this->reads($user); }
    public function create(User $user): bool { return false; }
    public function update(User $user, ContactMessage $message): bool { return false; }
    public function delete(User $user, ContactMessage $message): bool { return false; }
    public function deleteAny(User $user): bool { return false; }
}