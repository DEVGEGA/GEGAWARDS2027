<?php

namespace App\Policies;

use App\Models\AuditLog;
use App\Models\User;

// Read-only, super admins only (R9).
class AuditLogPolicy
{
    public function viewAny(User $user): bool { return $user->isSuperAdmin(); }
    public function view(User $user, AuditLog $log): bool { return $user->isSuperAdmin(); }
    public function create(User $user): bool { return false; }
    public function update(User $user, AuditLog $log): bool { return false; }
    public function delete(User $user, AuditLog $log): bool { return false; }
    public function deleteAny(User $user): bool { return false; }
}