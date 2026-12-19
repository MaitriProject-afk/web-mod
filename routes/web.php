<?php

use App\Http\Controllers\Admin\AccountController;
use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ModController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/catalog', [PublicController::class, 'catalog'])->name('catalog.index');
Route::get('/catalog/{slug}', [PublicController::class, 'show'])->name('catalog.show');
Route::get('/catalog/{slug}/download', [PublicController::class, 'download'])->name('catalog.download');

// Fallback for shared hosting environments where public/storage symlink is disabled
Route::get('/storage/mods/{path}', function (string $path) {
    $relativePath = 'mods/' . ltrim($path, '/');
    if (str_contains($relativePath, '..') || ! Storage::disk('public')->exists($relativePath)) {
        abort(404);
    }

    return Storage::disk('public')->response($relativePath);
})->where('path', '.*');

Route::prefix('admin')->name('admin.')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->name('login.submit');

    Route::middleware('auth')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
        Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('/categories', [CategoryController::class, 'index'])->name('categories.index');
        Route::post('/categories', [CategoryController::class, 'store'])->name('categories.store');
        Route::put('/categories/{category}', [CategoryController::class, 'update'])->name('categories.update');
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])->name('categories.destroy');

        Route::get('/mods', [ModController::class, 'index'])->name('mods.index');
        Route::get('/mods/create', [ModController::class, 'create'])->name('mods.create');
        Route::post('/mods', [ModController::class, 'store'])->name('mods.store');
        Route::get('/mods/{mod}/edit', [ModController::class, 'edit'])->name('mods.edit');
        Route::post('/mods/{mod}', [ModController::class, 'update'])->name('mods.update');
        Route::delete('/mods/{mod}', [ModController::class, 'destroy'])->name('mods.destroy');

        Route::get('/settings', [SettingController::class, 'edit'])->name('settings.edit');
        Route::post('/settings', [SettingController::class, 'update'])->name('settings.update');
        Route::post('/settings/maintenance-toggle', [SettingController::class, 'toggleMaintenance'])
            ->name('settings.maintenance.toggle');

        Route::get('/account', [AccountController::class, 'edit'])->name('account.edit');
        Route::put('/account/profile', [AccountController::class, 'updateProfile'])->name('account.profile');
        Route::put('/account/password', [AccountController::class, 'updatePassword'])->name('account.password');
    });
});
