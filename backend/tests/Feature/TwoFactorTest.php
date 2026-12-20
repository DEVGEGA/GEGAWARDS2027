<?php

use App\Enums\Role;
use App\Models\AuditLog;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('stores the 2FA secret and recovery codes encrypted, and never in the audit log', function () {
    $user = User::factory()->create(['role' => Role::Screener]);

    $user->saveAppAuthenticationSecret('JBSWY3DPEHPK3PXP');
    $user->saveAppAuthenticationRecoveryCodes(['code-one', 'code-two']);

    expect(DB::table('users')->where('id', $user->id)->value('app_authentication_secret'))->not->toContain('JBSWY3DPEHPK3PXP')
        ->and($user->fresh()->getAppAuthenticationSecret())->toBe('JBSWY3DPEHPK3PXP')
        ->and($user->fresh()->getAppAuthenticationRecoveryCodes())->toBe(['code-one', 'code-two']);

    $logged = AuditLog::pluck('payload')->map(fn ($p) => json_encode($p))->implode(' ');
    expect($logged)->not->toContain('JBSWY3DPEHPK3PXP')->not->toContain('code-one');
});

it('hides the 2FA fields when a user is converted to an array', function () {
    $user = User::factory()->create();
    $user->saveAppAuthenticationSecret('JBSWY3DPEHPK3PXP');

    expect($user->fresh()->toArray())->not->toHaveKey('app_authentication_secret')
        ->not->toHaveKey('app_authentication_recovery_codes');
});