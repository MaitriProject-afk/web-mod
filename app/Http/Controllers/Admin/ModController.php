<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Mod;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class ModController extends Controller
{
    public function index(): Response
    {
        $mods = Mod::query()
            ->with('category')
            ->latest()
            ->get()
            ->map(fn (Mod $m) => $m->toFrontendArray())
            ->all();

        return Inertia::render('Admin/Mods', [
            'mods' => $mods,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Admin/ModForm', [
            'mod' => null,
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $this->validateMod($request);
        $slug = $this->uniqueSlug($validated['title']);

        $paths = $this->handleUploads($request);
        $installNotes = $this->parseLines($validated['install_notes_text'] ?? '');

        $scriptPreview = null;
        if (! $validated['has_3d']) {
            $scriptPreview = [
                'runtime' => $validated['script_runtime'] ?? '',
                'entryFile' => $validated['script_entry_file'] ?? '',
                'hotkey' => $validated['script_hotkey'] ?? '',
                'iniConfig' => $validated['script_ini_config'] ?? '',
            ];
        }

        Mod::create([
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'slug' => $slug,
            'target_model' => $validated['target_model'] ?? null,
            'formats' => $validated['formats'],
            'compatibility' => $validated['compatibility'] ?? null,
            'version' => $validated['version'],
            'file_size' => $paths['file_size'] ?? ($validated['file_size'] ?? null),
            'summary' => $validated['summary'],
            'details' => $validated['details'] ?? null,
            'install_method' => $validated['install_method'] ?? null,
            'install_notes' => $installNotes,
            'has_3d' => $validated['has_3d'],
            'preview_preset' => $validated['preview_preset'] ?? 'benson',
            'dff_path' => $paths['dff_path'] ?? null,
            'txd_path' => $paths['txd_path'] ?? null,
            'download_path' => $paths['download_path'] ?? null,
            'thumbnail_path' => $paths['thumbnail_path'] ?? null,
            'gallery_paths' => $paths['gallery_paths'] ?? [],
            'script_preview' => $scriptPreview,
            'is_featured' => $validated['is_featured'],
            'is_published' => $validated['is_published'],
        ]);

        return redirect()->route('admin.mods.index')->with('success', 'Mod baru berhasil ditambahkan.');
    }

    public function edit(Mod $mod): Response
    {
        return Inertia::render('Admin/ModForm', [
            'mod' => [
                'id' => $mod->id,
                'category_id' => $mod->category_id,
                'title' => $mod->title,
                'target_model' => $mod->target_model ?? '',
                'formats' => $mod->formats,
                'compatibility' => $mod->compatibility ?? '',
                'version' => $mod->version,
                'file_size' => $mod->file_size ?? '',
                'summary' => $mod->summary,
                'details' => $mod->details ?? '',
                'install_method' => $mod->install_method ?? '',
                'install_notes_text' => implode("\n", $mod->install_notes ?? []),
                'has_3d' => $mod->has_3d,
                'preview_preset' => $mod->preview_preset ?? 'benson',
                'is_featured' => $mod->is_featured,
                'is_published' => $mod->is_published,
                'script_runtime' => $mod->script_preview['runtime'] ?? '',
                'script_entry_file' => $mod->script_preview['entryFile'] ?? '',
                'script_hotkey' => $mod->script_preview['hotkey'] ?? '',
                'script_ini_config' => $mod->script_preview['iniConfig'] ?? '',
                'existing_thumbnail' => $mod->thumbnail_path ? Storage::url($mod->thumbnail_path) : null,
                'existing_gallery' => collect($mod->gallery_paths ?? [])->map(fn ($p) => [
                    'path' => $p,
                    'url' => Storage::url($p),
                ])->all(),
                'has_dff' => (bool) $mod->dff_path,
                'has_txd' => (bool) $mod->txd_path,
                'has_download' => (bool) $mod->download_path,
            ],
            'categories' => Category::orderBy('sort_order')->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Mod $mod): RedirectResponse
    {
        $validated = $this->validateMod($request);
        $paths = $this->handleUploads($request, $mod);
        $installNotes = $this->parseLines($validated['install_notes_text'] ?? '');

        $scriptPreview = null;
        if (! $validated['has_3d']) {
            $scriptPreview = [
                'runtime' => $validated['script_runtime'] ?? '',
                'entryFile' => $validated['script_entry_file'] ?? '',
                'hotkey' => $validated['script_hotkey'] ?? '',
                'iniConfig' => $validated['script_ini_config'] ?? '',
            ];
        }

        $mod->update([
            'category_id' => $validated['category_id'],
            'title' => $validated['title'],
            'target_model' => $validated['target_model'] ?? null,
            'formats' => $validated['formats'],
            'compatibility' => $validated['compatibility'] ?? null,
            'version' => $validated['version'],
            'file_size' => $paths['file_size'] ?? ($validated['file_size'] ?? $mod->file_size),
            'summary' => $validated['summary'],
            'details' => $validated['details'] ?? null,
            'install_method' => $validated['install_method'] ?? null,
            'install_notes' => $installNotes,
            'has_3d' => $validated['has_3d'],
            'preview_preset' => $validated['preview_preset'] ?? 'benson',
            'dff_path' => $paths['dff_path'] ?? $mod->dff_path,
            'txd_path' => $paths['txd_path'] ?? $mod->txd_path,
            'download_path' => $paths['download_path'] ?? $mod->download_path,
            'thumbnail_path' => $paths['thumbnail_path'] ?? $mod->thumbnail_path,
            'gallery_paths' => $paths['gallery_paths'] ?? $mod->gallery_paths,
            'script_preview' => $scriptPreview,
            'is_featured' => $validated['is_featured'],
            'is_published' => $validated['is_published'],
        ]);

        return redirect()->route('admin.mods.index')->with('success', 'Data mod berhasil diperbarui.');
    }

    public function destroy(Mod $mod): RedirectResponse
    {
        foreach ([$mod->dff_path, $mod->txd_path, $mod->download_path, $mod->thumbnail_path] as $path) {
            if ($path) {
                Storage::disk('public')->delete($path);
            }
        }
        foreach ($mod->gallery_paths ?? [] as $gPath) {
            Storage::disk('public')->delete($gPath);
        }

        $mod->delete();

        return redirect()->route('admin.mods.index')->with('success', 'Mod berhasil dihapus.');
    }

    private function validateMod(Request $request): array
    {
        return $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:120'],
            'target_model' => ['nullable', 'string', 'max:120'],
            'formats' => ['required', 'string', 'max:80'],
            'compatibility' => ['nullable', 'string', 'max:120'],
            'version' => ['required', 'string', 'max:30'],
            'file_size' => ['nullable', 'string', 'max:40'],
            'summary' => ['required', 'string', 'max:500'],
            'details' => ['nullable', 'string', 'max:3000'],
            'install_method' => ['nullable', 'string', 'max:80'],
            'install_notes_text' => ['nullable', 'string', 'max:2000'],
            'has_3d' => ['boolean'],
            'preview_preset' => ['nullable', 'string', 'max:40'],
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
            'script_runtime' => ['nullable', 'string', 'max:100'],
            'script_entry_file' => ['nullable', 'string', 'max:100'],
            'script_hotkey' => ['nullable', 'string', 'max:120'],
            'script_ini_config' => ['nullable', 'string', 'max:2000'],
            'thumbnail' => ['nullable', 'image', 'max:4096'],
            'gallery' => ['nullable', 'array', 'max:5'],
            'gallery.*' => ['image', 'max:4096'],
            'dff_file' => ['nullable', 'file', 'max:30720'],
            'txd_file' => ['nullable', 'file', 'max:30720'],
            'download_file' => ['nullable', 'file', 'max:51200'],
        ]);
    }

    private function handleUploads(Request $request, ?Mod $existing = null): array
    {
        $out = [];

        if ($request->hasFile('thumbnail')) {
            if ($existing?->thumbnail_path) {
                Storage::disk('public')->delete($existing->thumbnail_path);
            }
            $out['thumbnail_path'] = $request->file('thumbnail')->store('mods/thumbnails', 'public');
        }

        if ($request->hasFile('gallery')) {
            foreach ($existing?->gallery_paths ?? [] as $old) {
                Storage::disk('public')->delete($old);
            }
            $paths = [];
            foreach (array_slice($request->file('gallery'), 0, 5) as $img) {
                $paths[] = $img->store('mods/gallery', 'public');
            }
            $out['gallery_paths'] = $paths;
        }

        if ($request->hasFile('dff_file')) {
            if ($existing?->dff_path) {
                Storage::disk('public')->delete($existing->dff_path);
            }
            $out['dff_path'] = $request->file('dff_file')->store('mods/models', 'public');
        }

        if ($request->hasFile('txd_file')) {
            if ($existing?->txd_path) {
                Storage::disk('public')->delete($existing->txd_path);
            }
            $out['txd_path'] = $request->file('txd_file')->store('mods/models', 'public');
        }

        if ($request->hasFile('download_file')) {
            if ($existing?->download_path) {
                Storage::disk('public')->delete($existing->download_path);
            }
            $file = $request->file('download_file');
            $out['download_path'] = $file->store('mods/packages', 'public');
            $kb = $file->getSize() / 1024;
            $out['file_size'] = $kb >= 1024
                ? number_format($kb / 1024, 2) . ' MB'
                : number_format($kb, 0) . ' KB';
        }

        return $out;
    }

    private function uniqueSlug(string $title): string
    {
        $base = Str::slug($title);
        $slug = $base;
        $i = 1;
        while (Mod::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i += 1;
        }

        return $slug;
    }

    private function parseLines(string $text): array
    {
        return array_values(array_filter(array_map('trim', preg_split('/\r\n|\r|\n/', $text))));
    }
}
