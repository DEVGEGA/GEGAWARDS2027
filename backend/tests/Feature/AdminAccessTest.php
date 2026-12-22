<?php

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\User;
use App\Support\Audit;
use Filament\Facades\Filament;
use Illuminate\Database\QueryException;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;

uses(RefreshDatabase::class);

it('lets active staff into the admin panel and keeps inactive staff out', function () {
    $panel = Filament::getPanel('admin');
    foreach (Role::cases() as $role) {
        expect(User::factory()->create(['role' => $role])->canAccessPanel($panel))->toBe(! $role->judges());
    }
    expect(User::factory()->create(['role' => Role::Viewer, 'is_active' => false])->canAccessPanel($panel))->toBeFalse();
});

it('sends visitors to the admin login', function () {
    $this->get('/admin')->assertRedirect();
});

it('lets only a super admin manage staff, and nobody delete them', function () {
    $admin = User::factory()->create(['role' => Role::SuperAdmin]);
    $screener = User::factory()->create(['role' => Role::Screener]);
    $other = User::factory()->create(['role' => Role::Viewer]);

    expect($admin->can('create', User::class))->toBeTrue()
        ->and($admin->can('update', $other))->toBeTrue()
        ->and($screener->can('create', User::class))->toBeFalse()
        ->and($screener->can('viewAny', User::class))->toBeFalse()
        ->and($admin->can('delete', $other))->toBeFalse();
});

it('lets only a super admin read the audit log, and nobody write to it', function () {
    $admin = User::factory()->create(['role' => Role::SuperAdmin]);
    $viewer = User::factory()->create(['role' => Role::Viewer]);
    $log = Audit::record('test.event');

    expect($admin->can('viewAny', AuditLog::class))->toBeTrue()
        ->and($viewer->can('viewAny', AuditLog::class))->toBeFalse()
        ->and($admin->can('update', $log))->toBeFalse()
        ->and($admin->can('delete', $log))->toBeFalse();
});

it('records who changed what, and never stores a password', function () {
    $admin = User::factory()->create(['role' => Role::SuperAdmin]);
    $target = User::factory()->create(['role' => Role::Viewer]);
    $this->actingAs($admin);

    $target->update(['role' => Role::Screener, 'password' => 'a-new-Password-123!']);

    $log = AuditLog::where('action', 'User.updated')->latest('id')->first();
    expect($log->actor_id)->toBe($admin->id);
    expect($log->payload['old']['role'])->toBe('viewer');
    expect($log->payload['new']['role'])->toBe('screener');
    expect($log->payload['new']['password'])->toBe('[hidden]');
    expect(json_encode($log->payload))->not->toContain('a-new-Password');
});

it('makes the database refuse to change or delete audit rows', function () {
    Audit::record('test.event');

    expect(fn () => DB::table('audit_logs')->update(['action' => 'tampered']))->toThrow(QueryException::class);
    expect(fn () => DB::table('audit_logs')->delete())->toThrow(QueryException::class);
    expect(AuditLog::count())->toBe(1);
});