<?php

namespace App\Policies;

use App\Models\Phase;
use App\Models\User;

// Every staff member can see the phases. Changes go only through the Override action.
class PhasePolicy
{
    public function viewAny(User $user): bool { return true; }
    public function view(User $user, Phase $phase): bool { return true; }
    public function create(User $user): bool { return false; }
    public function update(User $user, Phase $phase): bool { return false; }
    public function delete(User $user, Phase $phase): bool { return false; }
    public function deleteAny(User $user): bool { return false; }
}