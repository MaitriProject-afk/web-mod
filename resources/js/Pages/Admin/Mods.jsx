import { Head, Link, router } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Mods({ mods = [] }) {
    const handleDelete = (mod) => {
        if (!window.confirm(`Hapus mod "${mod.title}" beserta file terkait?`)) return;
        router.delete(`/admin/mods/${mod.id}`);
    };

    return (
        <AdminLayout active="mods" title="Kelola Katalog Mod">
            <Head title="Kelola Mod - Admin Maitri Modding" />

            <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-[#b8b5ad]">
                    Kelola semua mod 3D (.dff & .txd), CLEO, dan ASI yang tampil di katalog publik.
                </p>
                <Link
                    href="/admin/mods/create"
                    className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold hover:bg-[#f28c38] self-start sm:self-auto"
                >
                    Tambah Mod Baru
                </Link>
            </div>

            <div className="rounded-xl border border-[#252830] bg-[#181a1f] overflow-hidden">
                {mods.length === 0 ? (
                    <div className="p-10 text-center text-sm text-[#b8b5ad]">
                        Belum ada mod di katalog. Klik Tambah Mod Baru untuk memulai.
                    </div>
                ) : (
                    <div className="divide-y divide-[#252830]">
                        {mods.map((mod) => (
                            <div
                                key={mod.id}
                                className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                                <div className="flex items-start gap-4">
                                    <img
                                        src={mod.thumbnail}
                                        alt={mod.title}
                                        width={112}
                                        height={63}
                                        className="w-28 aspect-video rounded-md object-cover border border-[#252830] bg-[#111214] shrink-0"
                                    />
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2 text-xs">
                                            <span className="font-semibold text-[#e87a24]">{mod.category}</span>
                                            <span className="text-[#b8b5ad]">· {mod.formats}</span>
                                            <span className="text-[#b8b5ad]">· {mod.downloadCount} unduhan</span>
                                        </div>
                                        <h2 className="mt-1 text-base font-semibold text-[#f3f2ee]">
                                            {mod.title}
                                        </h2>
                                        <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                                            <span className={`rounded px-2 py-0.5 border ${mod.isPublished ? 'border-emerald-700/60 text-emerald-300' : 'border-[#323642] text-[#b8b5ad]'}`}>
                                                {mod.isPublished ? 'Publik' : 'Draft'}
                                            </span>
                                            {mod.featured && (
                                                <span className="rounded px-2 py-0.5 border border-[#e87a24]/40 text-[#e87a24]">
                                                    Unggulan
                                                </span>
                                            )}
                                            <span className="rounded px-2 py-0.5 border border-[#252830] text-[#b8b5ad]">
                                                {mod.has3D ? 'Preview 3D' : 'Skrip / Plugin'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        href={`/catalog/${mod.slug}`}
                                        className="min-h-[44px] inline-flex items-center px-3 py-2 rounded-md border border-[#323642] text-xs text-[#b8b5ad] hover:text-[#f3f2ee]"
                                    >
                                        Lihat
                                    </Link>
                                    <Link
                                        href={`/admin/mods/${mod.id}/edit`}
                                        className="min-h-[44px] inline-flex items-center px-3 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(mod)}
                                        className="min-h-[44px] px-3 py-2 rounded-md border border-[#5c2b29] text-xs font-medium text-red-300 hover:bg-[#2c1919]"
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
