import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Dashboard({ stats, maintenanceEnabled, recentMods = [] }) {
    const toggleMaintenance = () => {
        router.post('/admin/settings/maintenance-toggle');
    };

    return (
        <AdminLayout active="dashboard" title="Ringkasan Dashboard">
            <Head title="Admin Dashboard - Maitri Modding" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-5">
                    <div className="text-xs text-[#b8b5ad]">Total Mod</div>
                    <div className="mt-2 text-2xl font-semibold text-[#f3f2ee] tabular-nums">
                        {stats.totalMods}
                    </div>
                    <div className="mt-1 text-xs text-[#b8b5ad]">
                        {stats.publishedMods} dipublikasikan
                    </div>
                </div>

                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-5">
                    <div className="text-xs text-[#b8b5ad]">Total Kategori</div>
                    <div className="mt-2 text-2xl font-semibold text-[#f3f2ee] tabular-nums">
                        {stats.totalCategories}
                    </div>
                </div>

                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-5">
                    <div className="text-xs text-[#b8b5ad]">Total Unduhan</div>
                    <div className="mt-2 text-2xl font-semibold text-[#f3f2ee] tabular-nums">
                        {stats.totalDownloads}
                    </div>
                </div>

                <div className="rounded-xl border border-[#2d313a] bg-[#181a1f] p-5 flex flex-col justify-between gap-3">
                    <div>
                        <div className="text-xs text-[#b8b5ad]">Mode Maintenance</div>
                        <div className={`mt-1 text-sm font-semibold ${maintenanceEnabled ? 'text-[#e87a24]' : 'text-emerald-400'}`}>
                            {maintenanceEnabled ? 'AKTIF (Publik 503)' : 'NONAKTIF (Normal)'}
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={toggleMaintenance}
                        className={`min-h-[44px] w-full rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                            maintenanceEnabled
                                ? 'bg-emerald-500 text-[#111214] hover:bg-emerald-400'
                                : 'bg-[#e87a24] text-[#111214] hover:bg-[#f28c38]'
                        }`}
                    >
                        {maintenanceEnabled ? 'Matikan Maintenance' : 'Aktifkan Maintenance'}
                    </button>
                </div>
            </div>

            <div className="mt-8 rounded-xl border border-[#252830] bg-[#181a1f] overflow-hidden">
                <div className="px-5 py-4 border-b border-[#252830] flex items-center justify-between gap-4">
                    <h2 className="text-base font-semibold text-[#f3f2ee]">Mod Terbaru</h2>
                    <Link
                        href="/admin/mods/create"
                        className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold hover:bg-[#f28c38]"
                    >
                        Tambah Mod Baru
                    </Link>
                </div>

                {recentMods.length === 0 ? (
                    <div className="p-8 text-center text-sm text-[#b8b5ad]">
                        Belum ada mod tersimpan.
                    </div>
                ) : (
                    <div className="divide-y divide-[#252830]">
                        {recentMods.map((mod) => (
                            <div key={mod.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <div className="text-sm font-semibold text-[#f3f2ee]">{mod.title}</div>
                                    <div className="mt-0.5 text-xs text-[#b8b5ad]">
                                        {mod.category} · {mod.formats} · {mod.isPublished ? 'Publik' : 'Draft'}
                                    </div>
                                </div>
                                <Link
                                    href={`/admin/mods/${mod.id}/edit`}
                                    className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c] self-start sm:self-auto"
                                >
                                    Edit Mod
                                </Link>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
