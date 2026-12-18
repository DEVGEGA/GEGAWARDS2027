<?php

use App\Enums\Role;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('shows the staff and audit screens to super admins', function () {
    $admin = User::factory()->create(['role' => Role::SuperAdmin]);

    $this->actingAs($admin)->get('/admin/users')->assertOk();
    $this->actingAs($admin)->get('/admin/audit-logs')->assertOk();
});

it('keeps screeners and viewers out of the staff and audit screens', function (Role $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)->get('/admin/users')->assertForbidden();
    $this->actingAs($user)->get('/admin/audit-logs')->assertForbidden();
})->with([Role::Screener, Role::Viewer]);

it('lets every staff member see the phases screen', function (Role $role) {
    $user = User::factory()->create(['role' => $role]);

    $this->actingAs($user)->get('/admin/phases')->assertOk();
})->with([Role::SuperAdmin, Role::Screener, Role::Viewer]);