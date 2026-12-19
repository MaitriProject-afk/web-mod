<?php

use App\Http\Controllers\Admin\AuthController;
use App\Http\Controllers\Admin\CategoryController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\ModController;
use App\Http\Controllers\Admin\SettingController;
use App\Http\Controllers\PublicController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/catalog', [PublicController::class, 'catalog'])->name('catalog.index');
Route::get('/catalog/{slug}', [PublicController::class, 'show'])->name('catalog.show');
Route::get('/catalog/{slug}/download', [PublicController::class, 'download'])->name('catalog.download');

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
    });
});
