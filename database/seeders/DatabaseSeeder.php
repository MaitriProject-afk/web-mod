<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Mod;
use App\Models\SiteSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@maitrimodding.local'],
            [
                'name' => 'Admin Maitri',
                'password' => Hash::make('maitri12345'),
            ]
        );

        $categories = [
            ['name' => 'Kendaraan', 'slug' => 'kendaraan', 'description' => 'Mod kendaraan 3D (.dff & .txd) untuk GTA SA & SA-MP.', 'sort_order' => 1],
            ['name' => 'Mapping Object', 'slug' => 'mapping-object', 'description' => 'Objek mapping kustom untuk server SA-MP 0.3DL.', 'sort_order' => 2],
            ['name' => 'Vehicle Parts', 'slug' => 'vehicle-parts', 'description' => 'Part kendaraan seperti velg, spoiler, dan aksesoris.', 'sort_order' => 3],
            ['name' => 'CLEO', 'slug' => 'cleo', 'description' => 'Skrip CLEO (.cs) pendukung gameplay.', 'sort_order' => 4],
            ['name' => 'ASI', 'slug' => 'asi', 'description' => 'Plugin ASI (.asi) untuk stabilitas dan fitur tambahan client.', 'sort_order' => 5],
        ];

        $categoryMap = [];
        foreach ($categories as $cat) {
            $record = Category::query()->updateOrCreate(
                ['slug' => $cat['slug']],
                $cat + ['is_active' => true]
            );
            $categoryMap[$cat['slug']] = $record->id;
        }

        $mods = [
            [
                'category_id' => $categoryMap['kendaraan'],
                'title' => 'Benson Box Truck',
                'slug' => 'benson-box-truck',
                'target_model' => 'Benson (ID 499)',
                'formats' => '.dff & .txd',
                'compatibility' => 'GTA SA / SA-MP 0.3.7 & 0.3DL',
                'version' => 'v1.0',
                'summary' => 'Truk boks Benson hasil pemodelan ulang di Blender dengan proporsi rapi dan ruang boks belakang siap branding server.',
                'details' => 'Dirancang khusus untuk kebutuhan pekerjaan trucker di server Roleplay. Struktur dummy lampu, roda, dan pintu mengikuti hierarki standar GTA San Andreas.',
                'install_method' => 'Modloader / Custom IMG',
                'install_notes' => [
                    'Ekstrak file benson.dff dan benson.txd ke folder modloader/maitri-benson/.',
                    'Untuk server SA-MP 0.3DL, tambahkan ke artconfig.txt atau AddSimpleModel.',
                ],
                'has_3d' => true,
                'preview_preset' => 'benson',
                'is_featured' => true,
                'is_published' => true,
            ],
            [
                'category_id' => $categoryMap['kendaraan'],
                'title' => 'Elegy Street Coupe',
                'slug' => 'elegy-street-coupe',
                'target_model' => 'Elegy (ID 562)',
                'formats' => '.dff & .txd',
                'compatibility' => 'GTA SA / SA-MP Client',
                'version' => 'v1.2',
                'summary' => 'Coupe street-spec dengan bodi ringan dan UV mapping bersih untuk kebutuhan paintjob maupun server drift.',
                'details' => 'Mesh dioptimalkan agar tetap stabil di area ramai pemain tanpa membebani stream memory client.',
                'install_method' => 'Modloader',
                'install_notes' => [
                    'Salin elegy.dff dan elegy.txd ke folder modloader/maitri-elegy/.',
                    'Mendukung pergantian warna primer melalui workshop modifikasi.',
                ],
                'has_3d' => true,
                'preview_preset' => 'coupe',
                'is_featured' => true,
                'is_published' => true,
            ],
            [
                'category_id' => $categoryMap['mapping-object'],
                'title' => 'Workshop Crate & Rack',
                'slug' => 'workshop-crate-rack',
                'target_model' => 'Custom Object (SA-MP 0.3DL)',
                'formats' => '.dff, .txd & .col',
                'compatibility' => 'SA-MP 0.3DL Server',
                'version' => 'v1.0',
                'summary' => 'Paket objek peti dan rak bengkel untuk dekorasi interior mekanik atau gudang server SA-MP.',
                'details' => 'Dilengkapi file collision (.col) teroptimasi agar karakter tidak tersangkut saat berjalan di sekitar objek.',
                'install_method' => 'SA-MP 0.3DL AddSimpleModel',
                'install_notes' => [
                    'Letakkan file .dff dan .txd di folder models/ pada server SA-MP 0.3DL.',
                    'Daftarkan model dengan AddSimpleModel pada OnGameModeInit.',
                ],
                'has_3d' => true,
                'preview_preset' => 'crate',
                'is_featured' => false,
                'is_published' => true,
            ],
            [
                'category_id' => $categoryMap['vehicle-parts'],
                'title' => 'Velg 5-Spoke Alloy',
                'slug' => 'five-spoke-alloy-rim',
                'target_model' => 'Wheel Slot / TransFender',
                'formats' => '.dff & .txd',
                'compatibility' => 'GTA SA / SA-MP',
                'version' => 'v1.0',
                'summary' => 'Part velg aftermarket 5-palang yang ringan dan proporsional untuk mengganti velg bawaan.',
                'details' => 'Dapat dipasang sebagai pengganti salah satu slot velg TransFender atau digabungkan langsung ke model kendaraan.',
                'install_method' => 'Modloader',
                'install_notes' => [
                    'Ganti nama file sesuai slot velg yang diinginkan (misalnya wheel_gn1.dff).',
                    'Masukkan ke folder modloader bersama file tekstur terkait.',
                ],
                'has_3d' => true,
                'preview_preset' => 'wheel',
                'is_featured' => false,
                'is_published' => true,
            ],
            [
                'category_id' => $categoryMap['cleo'],
                'title' => 'Quick Rear Camera',
                'slug' => 'quick-rear-camera-cleo',
                'target_model' => 'Skrip Pendukung Kamera',
                'formats' => '.cs',
                'compatibility' => 'CLEO 4.4+ & SA-MP 0.3.7 / 0.3DL',
                'version' => 'v1.0',
                'summary' => 'Skrip CLEO ringan untuk menoleh ke belakang secara instan dengan satu tombol saat mengemudi.',
                'details' => 'Dibuat sebagai pelengkap saat menggunakan mod kendaraan berkapasitas besar seperti truk Benson agar sudut pandang parkir lebih mudah.',
                'install_method' => 'Folder CLEO',
                'install_notes' => [
                    'Pastikan CLEO 4.4 atau versi lebih baru sudah terpasang di GTA San Andreas.',
                    'Salin file .cs ke dalam folder GTA San Andreas/CLEO/.',
                ],
                'has_3d' => false,
                'script_preview' => [
                    'runtime' => 'CLEO 4.4+',
                    'entryFile' => 'maitri_rearcam.cs',
                    'hotkey' => 'Tombol C (tahan saat di dalam kendaraan)',
                    'iniConfig' => "[MaitriRearCam]\nTriggerKey=67\nSmoothTransition=1\nAllowInSAMP=1",
                ],
                'is_featured' => false,
                'is_published' => true,
            ],
            [
                'category_id' => $categoryMap['asi'],
                'title' => 'Stream Memory & Aspect Fix',
                'slug' => 'stream-memory-fix-asi',
                'target_model' => 'Plugin Pendukung Client',
                'formats' => '.asi & .ini',
                'compatibility' => "Silent's ASI Loader & GTA SA 1.0 US",
                'version' => 'v1.1',
                'summary' => 'Plugin ASI pendukung untuk menjaga kestabilan stream memory saat memuat banyak mod kendaraan .dff dan .txd.',
                'details' => 'Membantu mencegah tekstur jalan atau bangunan menghilang saat pemain berada di area dengan banyak kendaraan kustom.',
                'install_method' => 'Root Folder GTA SA',
                'install_notes' => [
                    "Pastikan Silent's ASI Loader sudah terpasang.",
                    'Salin file .asi dan .ini langsung ke folder utama GTA San Andreas.',
                ],
                'has_3d' => false,
                'script_preview' => [
                    'runtime' => "Silent's ASI Loader",
                    'entryFile' => 'maitri_streamfix.asi',
                    'hotkey' => 'Otomatis aktif saat game berjalan',
                    'iniConfig' => "[StreamFix]\nMemoryLimitMB=1024\nEnableLODBoost=1\nPreserveSAMPCompatibility=1",
                ],
                'is_featured' => false,
                'is_published' => true,
            ],
        ];

        foreach ($mods as $mod) {
            Mod::query()->updateOrCreate(['slug' => $mod['slug']], $mod);
        }

        $settings = [
            'site_name' => 'Maitri Modding',
            'hero_title' => 'Aset 3D MaitriProject untuk GTA San Andreas dan SA-MP.',
            'hero_subtitle' => 'Karya 3D dari Blender yang dioptimalkan ke format .dff dan .txd, dilengkapi skrip CLEO dan ASI pendukung untuk client maupun server SA-MP.',
            'discord_url' => '',
            'maintenance_enabled' => '0',
            'maintenance_title' => 'Maitri Modding Sedang Maintenance',
            'maintenance_message' => 'Kami sedang memperbarui katalog mod dan aset 3D. Silakan kembali beberapa saat lagi.',
            'maintenance_eta' => 'Segera kembali online',
        ];

        foreach ($settings as $key => $value) {
            SiteSetting::query()->firstOrCreate(['key' => $key], ['value' => $value]);
        }
    }
}
