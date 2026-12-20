<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SiteSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SettingController extends Controller
{
    public function edit(): Response
    {
        $settings = SiteSetting::allAsMap();

        return Inertia::render('Admin/Settings', [
            'settings' => [
                'site_name' => $settings['site_name'] ?? 'Maitri Modding',
                'hero_title' => $settings['hero_title'] ?? '',
                'hero_subtitle' => $settings['hero_subtitle'] ?? '',
                'discord_url' => $settings['discord_url'] ?? '',
                'maintenance_enabled' => ($settings['maintenance_enabled'] ?? '0') === '1',
                'maintenance_title' => $settings['maintenance_title'] ?? 'Maitri Modding Sedang Maintenance',
                'maintenance_message' => $settings['maintenance_message'] ?? '',
                'maintenance_eta' => $settings['maintenance_eta'] ?? '',
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'site_name' => ['required', 'string', 'max:80'],
            'hero_title' => ['required', 'string', 'max:180'],
            'hero_subtitle' => ['required', 'string', 'max:400'],
            'discord_url' => ['nullable', 'url', 'max:255'],
            'maintenance_enabled' => ['boolean'],
            'maintenance_title' => ['required', 'string', 'max:140'],
            'maintenance_message' => ['required', 'string', 'max:500'],
            'maintenance_eta' => ['nullable', 'string', 'max:100'],
        ]);

        SiteSetting::setValue('site_name', $data['site_name']);
        SiteSetting::setValue('hero_title', $data['hero_title']);
        SiteSetting::setValue('hero_subtitle', $data['hero_subtitle']);
        SiteSetting::setValue('discord_url', $data['discord_url'] ?? '');
        SiteSetting::setValue('maintenance_enabled', ($data['maintenance_enabled'] ?? false) ? '1' : '0');
        SiteSetting::setValue('maintenance_title', $data['maintenance_title']);
        SiteSetting::setValue('maintenance_message', $data['maintenance_message']);
        SiteSetting::setValue('maintenance_eta', $data['maintenance_eta'] ?? '');

        return back()->with('success', 'Pengaturan website dan mode maintenance berhasil disimpan.');
    }

    public function toggleMaintenance(Request $request): RedirectResponse
    {
        $current = SiteSetting::getValue('maintenance_enabled', '0') === '1';
        SiteSetting::setValue('maintenance_enabled', $current ? '0' : '1');

        return back()->with(
            'success',
            $current ? 'Mode maintenance dinonaktifkan.' : 'Mode maintenance diaktifkan.'
        );
    }
}
