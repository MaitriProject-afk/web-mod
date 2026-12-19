<?php

namespace Tests\Feature;

use App\Models\SiteSetting;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExampleTest extends TestCase
{
    use RefreshDatabase;

    public function test_the_application_returns_a_successful_response(): void
    {
        $this->seed();

        $this->get('/')->assertStatus(200);
        $this->get('/catalog')->assertStatus(200);
        $this->get('/catalog/benson-box-truck')
            ->assertStatus(200)
            ->assertSee('og:title', false)
            ->assertSee('Benson Box Truck - Maitri Modding', false)
            ->assertSee('og:image', false);
        $this->get('/admin/login')->assertStatus(200);
    }

    public function test_custom_404_error_page_renders(): void
    {
        $this->seed();

        $this->get('/halaman-yang-tidak-ada')->assertStatus(404);
    }

    public function test_maintenance_mode_returns_503_for_public_while_admin_login_stays_accessible(): void
    {
        $this->seed();
        SiteSetting::setValue('maintenance_enabled', '1');

        $this->get('/')->assertStatus(503);
        $this->get('/catalog')->assertStatus(503);
        $this->get('/admin/login')->assertStatus(200);
    }

    public function test_admin_can_update_email_and_password(): void
    {
        $this->seed();
        $admin = \App\Models\User::where('email', 'admin@maitrimodding.local')->firstOrFail();

        $this->actingAs($admin)
            ->get('/admin/account')
            ->assertStatus(200);

        $this->actingAs($admin)
            ->put('/admin/account/profile', [
                'name' => 'Owner Maitri',
                'email' => 'owner@maitrimodding.com',
                'current_password' => 'maitri12345',
            ])
            ->assertRedirect();

        $this->actingAs($admin)
            ->put('/admin/account/password', [
                'current_password' => 'maitri12345',
                'password' => 'newpass12345',
                'password_confirmation' => 'newpass12345',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('users', [
            'id' => $admin->id,
            'email' => 'owner@maitrimodding.com',
            'name' => 'Owner Maitri',
        ]);
    }
}
