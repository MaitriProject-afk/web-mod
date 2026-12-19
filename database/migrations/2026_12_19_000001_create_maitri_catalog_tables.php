<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('categories', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('slug')->unique();
            $table->string('description')->nullable();
            $table->boolean('is_active')->default(true);
            $table->unsignedInteger('sort_order')->default(0);
            $table->timestamps();
        });

        Schema::create('mods', function (Blueprint $table) {
            $table->id();
            $table->foreignId('category_id')->constrained()->restrictOnDelete();
            $table->string('title');
            $table->string('slug')->unique();
            $table->string('target_model')->nullable();
            $table->string('formats');
            $table->string('compatibility')->nullable();
            $table->string('version')->default('v1.0');
            $table->string('file_size')->nullable();
            $table->text('summary');
            $table->text('details')->nullable();
            $table->string('install_method')->nullable();
            $table->json('install_notes')->nullable();
            $table->boolean('has_3d')->default(true);
            $table->string('preview_preset')->nullable();
            $table->string('dff_path')->nullable();
            $table->string('txd_path')->nullable();
            $table->string('download_path')->nullable();
            $table->string('thumbnail_path')->nullable();
            $table->json('gallery_paths')->nullable();
            $table->json('script_preview')->nullable();
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_published')->default(true);
            $table->unsignedBigInteger('download_count')->default(0);
            $table->timestamps();
        });

        Schema::create('site_settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('site_settings');
        Schema::dropIfExists('mods');
        Schema::dropIfExists('categories');
    }
};
