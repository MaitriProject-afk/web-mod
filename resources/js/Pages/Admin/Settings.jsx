import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Settings({ settings }) {
    const { data, setData, post, processing, errors } = useForm({
        site_name: settings.site_name || 'Maitri Modding',
        hero_title: settings.hero_title || '',
        hero_subtitle: settings.hero_subtitle || '',
        discord_url: settings.discord_url || '',
        maintenance_enabled: Boolean(settings.maintenance_enabled),
        maintenance_title: settings.maintenance_title || 'Maitri Modding Sedang Maintenance',
        maintenance_message: settings.maintenance_message || '',
        maintenance_eta: settings.maintenance_eta || '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/settings');
    };

    return (
        <AdminLayout active="settings" title="Pengaturan Web & Mode Maintenance">
            <Head title="Pengaturan Web - Admin Maitri Modding" />

            <form onSubmit={handleSubmit} className="space-y-6 max-w-3xl">
                <div className="rounded-xl border border-[#2d313a] bg-[#181a1f] p-6 space-y-4">
                    <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#252830]">
                        <div>
                            <h2 className="text-base font-semibold text-[#f3f2ee]">Mode Maintenance (MT)</h2>
                            <p className="mt-1 text-xs text-[#b8b5ad]">
                                Saat aktif, pengunjung publik melihat halaman pemberitahuan 503 sementara halaman /admin tetap dapat diakses.
                            </p>
                        </div>
                        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-[#f3f2ee]">
                            <input
                                type="checkbox"
                                checked={data.maintenance_enabled}
                                onChange={(e) => setData('maintenance_enabled', e.target.checked)}
                                className="h-5 w-5 rounded border-[#323642] bg-[#111214]"
                            />
                            <span className={data.maintenance_enabled ? 'text-[#e87a24]' : 'text-[#b8b5ad]'}>
                                {data.maintenance_enabled ? 'Aktif' : 'Nonaktif'}
                            </span>
                        </label>
                    </div>

                    <div>
                        <label htmlFor="mt-title" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Judul Pemberitahuan Maintenance
                        </label>
                        <input
                            id="mt-title"
                            type="text"
                            required
                            value={data.maintenance_title}
                            onChange={(e) => setData('maintenance_title', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {errors.maintenance_title && <p className="mt-1 text-xs text-red-400">{errors.maintenance_title}</p>}
                    </div>

                    <div>
                        <label htmlFor="mt-msg" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Pesan Maintenance
                        </label>
                        <textarea
                            id="mt-msg"
                            rows={3}
                            required
                            value={data.maintenance_message}
                            onChange={(e) => setData('maintenance_message', e.target.value)}
                            className="w-full rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div>
                        <label htmlFor="mt-eta" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Perkiraan Selesai (Opsional)
                        </label>
                        <input
                            id="mt-eta"
                            type="text"
                            value={data.maintenance_eta}
                            onChange={(e) => setData('maintenance_eta', e.target.value)}
                            placeholder="Contoh: Pukul 14:00 WIB"
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>
                </div>

                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4">
                    <h2 className="text-base font-semibold text-[#f3f2ee]">Konten Halaman Utama</h2>

                    <div>
                        <label htmlFor="site-name" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Nama Website
                        </label>
                        <input
                            id="site-name"
                            type="text"
                            required
                            value={data.site_name}
                            onChange={(e) => setData('site_name', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div>
                        <label htmlFor="hero-title" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Judul Hero
                        </label>
                        <input
                            id="hero-title"
                            type="text"
                            required
                            value={data.hero_title}
                            onChange={(e) => setData('hero_title', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div>
                        <label htmlFor="hero-sub" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Subjudul Hero
                        </label>
                        <textarea
                            id="hero-sub"
                            rows={2}
                            required
                            value={data.hero_subtitle}
                            onChange={(e) => setData('hero_subtitle', e.target.value)}
                            className="w-full rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div>
                        <label htmlFor="discord-url" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Link Invite Discord Komunitas (Opsional)
                        </label>
                        <input
                            id="discord-url"
                            type="url"
                            value={data.discord_url}
                            onChange={(e) => setData('discord_url', e.target.value)}
                            placeholder="https://discord.gg/kode-invite-anda"
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        <p className="mt-1 text-xs text-[#b8b5ad]">
                            Jika diisi, tombol dan ajakan gabung Discord akan otomatis tampil di Header, Beranda, Detail Mod, dan halaman Maintenance.
                        </p>
                        {errors.discord_url && <p className="mt-1 text-xs text-red-400">{errors.discord_url}</p>}
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={processing}
                    className="min-h-[44px] px-6 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-sm font-semibold hover:bg-[#f28c38] disabled:opacity-60"
                >
                    {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                </button>
            </form>
        </AdminLayout>
    );
}
