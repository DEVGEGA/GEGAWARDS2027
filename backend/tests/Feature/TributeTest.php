<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('shows the tributes screen to the super admin only', function () {
    $this->actingAs(User::factory()->create(['role' => 'super_admin']))->get('/admin/tributes')->assertOk();
    $this->actingAs(User::factory()->create(['role' => 'screener']))->get('/admin/tributes')->assertForbidden();
});
