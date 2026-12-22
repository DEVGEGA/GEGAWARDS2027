<?php

namespace App\Policies;

use App\Models\NewsPost;
use App\Models\User;

// Every staff member can read. Only super admins write. Nobody deletes.
class NewsPostPolicy
{
    public function viewAny(User $user): bool { return true; }
    public function view(User $user, NewsPost $post): bool { return true; }
    public function create(User $user): bool { return $user->isSuperAdmin(); }
    public function update(User $user, NewsPost $post): bool { return $user->isSuperAdmin(); }
    public function delete(User $user, NewsPost $post): bool { return false; }
    public function deleteAny(User $user): bool { return false; }
}