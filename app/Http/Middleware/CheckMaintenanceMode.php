<?php

namespace App\Http\Middleware;

use App\Models\SiteSetting;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class CheckMaintenanceMode
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->is('admin') || $request->is('admin/*') || $request->is('up')) {
            return $next($request);
        }

        try {
            $enabled = SiteSetting::getValue('maintenance_enabled', '0') === '1';
        } catch (\Throwable) {
            return $next($request);
        }

        if ($enabled && ! $request->user()) {
            return Inertia::render('Maintenance', [
                'title' => SiteSetting::getValue('maintenance_title', 'Maitri Modding Sedang Maintenance'),
                'message' => SiteSetting::getValue(
                    'maintenance_message',
                    'Kami sedang memperbarui katalog mod dan aset 3D. Silakan kembali beberapa saat lagi.'
                ),
                'eta' => SiteSetting::getValue('maintenance_eta', ''),
                'discordUrl' => SiteSetting::getValue('discord_url', ''),
            ])->toResponse($request)->setStatusCode(503);
        }

        return $next($request);
    }
}
