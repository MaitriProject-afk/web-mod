<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Mod;
use App\Models\SiteSetting;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PublicController extends Controller
{
    public function home(): Response
    {
        $settings = SiteSetting::allAsMap();
        $featuredMods = Mod::query()
            ->with('category')
            ->where('is_published', true)
            ->orderByDesc('is_featured')
            ->latest()
            ->take(4)
            ->get()
            ->map(fn (Mod $mod) => $mod->toFrontendArray())
            ->all();

        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->pluck('name')
            ->all();

        $heroTitle = $settings['hero_title'] ?? 'Aset 3D MaitriProject untuk GTA San Andreas dan SA-MP.';
        $heroSubtitle = $settings['hero_subtitle'] ?? 'Karya 3D dari Blender yang dioptimalkan ke format .dff dan .txd, dilengkapi skrip CLEO dan ASI pendukung untuk client maupun server SA-MP.';

        return Inertia::render('Welcome', [
            'initialMods' => $featuredMods,
            'categories' => array_merge(['Semua'], $categories),
            'siteSettings' => [
                'heroTitle' => $heroTitle,
                'heroSubtitle' => $heroSubtitle,
            ],
        ])->withViewData('meta', [
            'title' => 'Maitri Modding - Aset 3D GTA San Andreas & SA-MP',
            'description' => $heroSubtitle,
            'image' => url('/images/placeholders/vehicle-preview.svg'),
            'url' => url()->current(),
        ]);
    }

    public function catalog(): Response
    {
        $mods = Mod::query()
            ->with('category')
            ->where('is_published', true)
            ->orderByDesc('is_featured')
            ->latest()
            ->get()
            ->map(fn (Mod $mod) => $mod->toFrontendArray())
            ->all();

        $categories = Category::query()
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->pluck('name')
            ->all();

        return Inertia::render('Catalog', [
            'initialMods' => $mods,
            'categories' => array_merge(['Semua'], $categories),
        ])->withViewData('meta', [
            'title' => 'Katalog Mod - Maitri Modding',
            'description' => 'Kumpulan mod kendaraan 3D (.dff & .txd), objek mapping, part, serta skrip pendukung CLEO dan ASI untuk GTA San Andreas dan SA-MP.',
            'image' => url('/images/placeholders/vehicle-preview.svg'),
            'url' => url()->current(),
        ]);
    }

    public function show(string $slug): Response
    {
        $mod = Mod::query()
            ->with('category')
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        $modData = $mod->toFrontendArray();

        return Inertia::render('CatalogDetail', [
            'slug' => $slug,
            'mod' => $modData,
        ])->withViewData('meta', [
            'title' => "{$modData['title']} - Maitri Modding",
            'description' => "{$modData['category']} ({$modData['targetModel']}, {$modData['formats']}) - {$modData['summary']}",
            'image' => url($modData['thumbnail']),
            'url' => url()->current(),
        ]);
    }

    public function download(string $slug): StreamedResponse
    {
        $mod = Mod::query()
            ->where('slug', $slug)
            ->where('is_published', true)
            ->firstOrFail();

        if (! $mod->download_path || ! Storage::disk('public')->exists($mod->download_path)) {
            abort(404);
        }

        $mod->increment('download_count');

        return Storage::disk('public')->download(
            $mod->download_path,
            basename($mod->download_path)
        );
    }
}
