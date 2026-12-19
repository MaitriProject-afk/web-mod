<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Storage;

class Mod extends Model
{
    protected $fillable = [
        'category_id',
        'title',
        'slug',
        'target_model',
        'formats',
        'compatibility',
        'version',
        'file_size',
        'summary',
        'details',
        'install_method',
        'install_notes',
        'has_3d',
        'preview_preset',
        'dff_path',
        'txd_path',
        'download_path',
        'thumbnail_path',
        'gallery_paths',
        'script_preview',
        'is_featured',
        'is_published',
        'download_count',
    ];

    protected $casts = [
        'install_notes' => 'array',
        'gallery_paths' => 'array',
        'script_preview' => 'array',
        'has_3d' => 'boolean',
        'is_featured' => 'boolean',
        'is_published' => 'boolean',
        'download_count' => 'integer',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function toFrontendArray(): array
    {
        $categoryName = $this->category?->name ?? 'Lainnya';
        $defaultThumb = match ($categoryName) {
            'Kendaraan' => '/images/placeholders/vehicle-preview.svg',
            'CLEO', 'ASI' => '/images/placeholders/script-preview.svg',
            default => '/images/placeholders/object-preview.svg',
        };

        $thumbnail = $this->thumbnail_path
            ? Storage::url($this->thumbnail_path)
            : $defaultThumb;

        $gallery = collect($this->gallery_paths ?? [])
            ->take(5)
            ->values()
            ->map(fn ($path, $index) => [
                'src' => Storage::url($path),
                'alt' => "{$this->title} preview " . ($index + 1),
            ])
            ->all();

        if (count($gallery) === 0) {
            $gallery = [
                ['src' => $defaultThumb, 'alt' => "Preview {$this->title}"],
            ];
        }

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'title' => $this->title,
            'category' => $categoryName,
            'categoryId' => $this->category_id,
            'has3D' => $this->has_3d,
            'previewPreset' => $this->preview_preset ?: 'benson',
            'dffUrl' => $this->dff_path ? Storage::url($this->dff_path) : null,
            'txdUrl' => $this->txd_path ? Storage::url($this->txd_path) : null,
            'downloadUrl' => $this->download_path ? route('catalog.download', $this->slug) : null,
            'thumbnail' => $thumbnail,
            'gallery' => $gallery,
            'formats' => $this->formats,
            'targetModel' => $this->target_model ?? '-',
            'compatibility' => $this->compatibility ?? 'GTA SA / SA-MP',
            'version' => $this->version,
            'fileSize' => $this->file_size ?: 'Belum diunggah',
            'summary' => $this->summary,
            'details' => $this->details ?: $this->summary,
            'installMethod' => $this->install_method ?? 'Modloader',
            'installNotes' => $this->install_notes ?? [],
            'scriptPreview' => $this->script_preview,
            'featured' => $this->is_featured,
            'isPublished' => $this->is_published,
            'downloadCount' => $this->download_count,
        ];
    }
}
