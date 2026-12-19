<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Mod;
use App\Models\SiteSetting;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'totalMods' => Mod::count(),
                'publishedMods' => Mod::where('is_published', true)->count(),
                'totalCategories' => Category::count(),
                'totalDownloads' => (int) Mod::sum('download_count'),
            ],
            'maintenanceEnabled' => SiteSetting::getValue('maintenance_enabled', '0') === '1',
            'recentMods' => Mod::with('category')
                ->latest()
                ->take(5)
                ->get()
                ->map(fn (Mod $m) => $m->toFrontendArray())
                ->all(),
        ]);
    }
}
