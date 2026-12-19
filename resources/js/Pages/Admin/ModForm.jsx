import { Head, Link, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function ModForm({ mod = null, categories = [] }) {
    const isEdit = Boolean(mod);
    const [galleryWarning, setGalleryWarning] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        category_id: mod?.category_id || categories[0]?.id || '',
        title: mod?.title || '',
        target_model: mod?.target_model || '',
        formats: mod?.formats || '.dff & .txd',
        compatibility: mod?.compatibility || 'GTA SA / SA-MP 0.3.7 & 0.3DL',
        version: mod?.version || 'v1.0',
        file_size: mod?.file_size || '',
        summary: mod?.summary || '',
        details: mod?.details || '',
        install_method: mod?.install_method || 'Modloader',
        install_notes_text: mod?.install_notes_text || '',
        has_3d: mod ? Boolean(mod.has_3d) : true,
        preview_preset: mod?.preview_preset || 'benson',
        is_featured: mod ? Boolean(mod.is_featured) : false,
        is_published: mod ? Boolean(mod.is_published) : true,
        script_runtime: mod?.script_runtime || '',
        script_entry_file: mod?.script_entry_file || '',
        script_hotkey: mod?.script_hotkey || '',
        script_ini_config: mod?.script_ini_config || '',
        thumbnail: null,
        gallery: [],
        dff_file: null,
        txd_file: null,
        download_file: null,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = isEdit ? `/admin/mods/${mod.id}` : '/admin/mods';
        post(url, { forceFormData: true });
    };

    const handleGalleryChange = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length > 5) {
            setGalleryWarning('Maksimal 5 gambar in-game. Hanya 5 file pertama yang akan dipakai.');
            setData('gallery', files.slice(0, 5));
        } else {
            setGalleryWarning('');
            setData('gallery', files);
        }
    };

    return (
        <AdminLayout active="mods" title={isEdit ? `Edit Mod: ${mod.title}` : 'Tambah Mod Baru'}>
            <Head title={`${isEdit ? 'Edit Mod' : 'Tambah Mod'} - Admin Maitri Modding`} />

            <div className="mb-5">
                <Link href="/admin/mods" className="text-xs text-[#b8b5ad] hover:text-[#f3f2ee]">
                    Kembali ke Daftar Mod
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4">
                    <h2 className="text-base font-semibold text-[#f3f2ee]">Informasi Utama</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="mod-title" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Judul Mod
                            </label>
                            <input
                                id="mod-title"
                                type="text"
                                required
                                value={data.title}
                                onChange={(e) => setData('title', e.target.value)}
                                placeholder="Contoh: Benson Box Truck"
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                            />
                            {errors.title && <p className="mt-1 text-xs text-red-400">{errors.title}</p>}
                        </div>

                        <div>
                            <label htmlFor="mod-category" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Kategori
                            </label>
                            <select
                                id="mod-category"
                                value={data.category_id}
                                onChange={(e) => setData('category_id', e.target.value)}
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                            >
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && <p className="mt-1 text-xs text-red-400">{errors.category_id}</p>}
                        </div>

                        <div>
                            <label htmlFor="mod-target" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Target Model / ID
                            </label>
                            <input
                                id="mod-target"
                                type="text"
                                value={data.target_model}
                                onChange={(e) => setData('target_model', e.target.value)}
                                placeholder="Contoh: Benson (ID 499)"
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                            />
                        </div>

                        <div>
                            <label htmlFor="mod-formats" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Format File
                            </label>
                            <input
                                id="mod-formats"
                                type="text"
                                required
                                value={data.formats}
                                onChange={(e) => setData('formats', e.target.value)}
                                placeholder=".dff & .txd / .cs / .asi"
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                            />
                        </div>

                        <div>
                            <label htmlFor="mod-compat" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Kompatibilitas
                            </label>
                            <input
                                id="mod-compat"
                                type="text"
                                value={data.compatibility}
                                onChange={(e) => setData('compatibility', e.target.value)}
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label htmlFor="mod-version" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    Versi
                                </label>
                                <input
                                    id="mod-version"
                                    type="text"
                                    required
                                    value={data.version}
                                    onChange={(e) => setData('version', e.target.value)}
                                    className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                />
                            </div>
                            <div>
                                <label htmlFor="mod-install-method" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    Metode Pasang
                                </label>
                                <input
                                    id="mod-install-method"
                                    type="text"
                                    value={data.install_method}
                                    onChange={(e) => setData('install_method', e.target.value)}
                                    className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="mod-summary" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Ringkasan Singkat (untuk kartu katalog)
                        </label>
                        <textarea
                            id="mod-summary"
                            rows={2}
                            required
                            value={data.summary}
                            onChange={(e) => setData('summary', e.target.value)}
                            className="w-full rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {errors.summary && <p className="mt-1 text-xs text-red-400">{errors.summary}</p>}
                    </div>

                    <div>
                        <label htmlFor="mod-details" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Deskripsi Lengkap
                        </label>
                        <textarea
                            id="mod-details"
                            rows={3}
                            value={data.details}
                            onChange={(e) => setData('details', e.target.value)}
                            className="w-full rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div>
                        <label htmlFor="mod-notes" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Catatan Pemasangan (satu langkah per baris)
                        </label>
                        <textarea
                            id="mod-notes"
                            rows={3}
                            value={data.install_notes_text}
                            onChange={(e) => setData('install_notes_text', e.target.value)}
                            className="w-full rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div className="flex flex-wrap gap-6 pt-2">
                        <label className="inline-flex items-center gap-2 text-xs text-[#f3f2ee]">
                            <input
                                type="checkbox"
                                checked={data.has_3d}
                                onChange={(e) => setData('has_3d', e.target.checked)}
                            />
                            <span>Mod ini memiliki model 3D (.dff & .txd)</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs text-[#f3f2ee]">
                            <input
                                type="checkbox"
                                checked={data.is_featured}
                                onChange={(e) => setData('is_featured', e.target.checked)}
                            />
                            <span>Tampilkan sebagai Unggulan</span>
                        </label>
                        <label className="inline-flex items-center gap-2 text-xs text-[#f3f2ee]">
                            <input
                                type="checkbox"
                                checked={data.is_published}
                                onChange={(e) => setData('is_published', e.target.checked)}
                            />
                            <span>Publikasikan di Katalog</span>
                        </label>
                    </div>
                </div>

                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4">
                    <h2 className="text-base font-semibold text-[#f3f2ee]">Gambar Thumbnail & Galeri In-Game</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="mod-thumb" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Thumbnail Katalog (16:9 disarankan)
                            </label>
                            <input
                                id="mod-thumb"
                                type="file"
                                accept="image/*"
                                onChange={(e) => setData('thumbnail', e.target.files?.[0] || null)}
                                className="block w-full text-xs text-[#b8b5ad] file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-[#323642] file:bg-[#111214] file:px-3 file:text-xs file:text-[#f3f2ee]"
                            />
                            {mod?.existing_thumbnail && (
                                <p className="mt-2 text-xs text-[#b8b5ad]">Thumbnail saat ini sudah tersimpan.</p>
                            )}
                            {errors.thumbnail && <p className="mt-1 text-xs text-red-400">{errors.thumbnail}</p>}
                        </div>

                        <div>
                            <label htmlFor="mod-gallery" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Galeri Preview In-Game (Maksimal 5 gambar)
                            </label>
                            <input
                                id="mod-gallery"
                                type="file"
                                accept="image/*"
                                multiple
                                onChange={handleGalleryChange}
                                className="block w-full text-xs text-[#b8b5ad] file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-[#323642] file:bg-[#111214] file:px-3 file:text-xs file:text-[#f3f2ee]"
                            />
                            {galleryWarning && <p className="mt-1 text-xs text-[#e87a24]">{galleryWarning}</p>}
                            {mod?.existing_gallery?.length > 0 && (
                                <p className="mt-2 text-xs text-[#b8b5ad]">
                                    Tersimpan {mod.existing_gallery.length} gambar galeri. Mengunggah ulang akan mengganti galeri lama.
                                </p>
                            )}
                            {errors.gallery && <p className="mt-1 text-xs text-red-400">{errors.gallery}</p>}
                        </div>
                    </div>
                </div>

                {data.has_3d ? (
                    <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4">
                        <h2 className="text-base font-semibold text-[#f3f2ee]">File 3D Preview (.dff & .txd) & Paket Download</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="mod-dff" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    File Model (.dff)
                                </label>
                                <input
                                    id="mod-dff"
                                    type="file"
                                    accept=".dff"
                                    onChange={(e) => setData('dff_file', e.target.files?.[0] || null)}
                                    className="block w-full text-xs text-[#b8b5ad] file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-[#323642] file:bg-[#111214] file:px-3 file:text-xs file:text-[#f3f2ee]"
                                />
                                {mod?.has_dff && <p className="mt-1 text-xs text-emerald-400">File .dff sudah terunggah</p>}
                            </div>
                            <div>
                                <label htmlFor="mod-txd" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    File Tekstur (.txd)
                                </label>
                                <input
                                    id="mod-txd"
                                    type="file"
                                    accept=".txd"
                                    onChange={(e) => setData('txd_file', e.target.files?.[0] || null)}
                                    className="block w-full text-xs text-[#b8b5ad] file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-[#323642] file:bg-[#111214] file:px-3 file:text-xs file:text-[#f3f2ee]"
                                />
                                {mod?.has_txd && <p className="mt-1 text-xs text-emerald-400">File .txd sudah terunggah</p>}
                            </div>
                            <div>
                                <label htmlFor="mod-download" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    Paket Download (.zip / .rar)
                                </label>
                                <input
                                    id="mod-download"
                                    type="file"
                                    accept=".zip,.rar,.7z"
                                    onChange={(e) => setData('download_file', e.target.files?.[0] || null)}
                                    className="block w-full text-xs text-[#b8b5ad] file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-[#323642] file:bg-[#111214] file:px-3 file:text-xs file:text-[#f3f2ee]"
                                />
                                {mod?.has_download && <p className="mt-1 text-xs text-emerald-400">Paket unduhan sudah terunggah</p>}
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4">
                        <h2 className="text-base font-semibold text-[#f3f2ee]">Info Skrip CLEO / ASI & Paket Download</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label htmlFor="script-runtime" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    Runtime Dibutuhkan
                                </label>
                                <input
                                    id="script-runtime"
                                    type="text"
                                    value={data.script_runtime}
                                    onChange={(e) => setData('script_runtime', e.target.value)}
                                    placeholder="CLEO 4.4+ / Silent's ASI Loader"
                                    className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                />
                            </div>
                            <div>
                                <label htmlFor="script-entry" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    Nama File Utama
                                </label>
                                <input
                                    id="script-entry"
                                    type="text"
                                    value={data.script_entry_file}
                                    onChange={(e) => setData('script_entry_file', e.target.value)}
                                    placeholder="maitri_rearcam.cs"
                                    className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                />
                            </div>
                            <div>
                                <label htmlFor="script-hotkey" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                    Kontrol / Hotkey
                                </label>
                                <input
                                    id="script-hotkey"
                                    type="text"
                                    value={data.script_hotkey}
                                    onChange={(e) => setData('script_hotkey', e.target.value)}
                                    className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                />
                            </div>
                        </div>

                        <div>
                            <label htmlFor="script-ini" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Contoh Konfigurasi (.ini)
                            </label>
                            <textarea
                                id="script-ini"
                                rows={3}
                                value={data.script_ini_config}
                                onChange={(e) => setData('script_ini_config', e.target.value)}
                                className="w-full rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-xs text-[#f3f2ee]"
                            />
                        </div>

                        <div>
                            <label htmlFor="mod-script-download" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                                Paket Download (.zip / .cs / .asi)
                            </label>
                            <input
                                id="mod-script-download"
                                type="file"
                                accept=".zip,.rar,.7z,.cs,.asi"
                                onChange={(e) => setData('download_file', e.target.files?.[0] || null)}
                                className="block w-full text-xs text-[#b8b5ad] file:mr-3 file:min-h-[44px] file:rounded-md file:border file:border-[#323642] file:bg-[#111214] file:px-3 file:text-xs file:text-[#f3f2ee]"
                            />
                            {mod?.has_download && <p className="mt-1 text-xs text-emerald-400">Paket unduhan sudah terunggah</p>}
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-3">
                    <Link
                        href="/admin/mods"
                        className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md border border-[#323642] text-sm font-medium text-[#f3f2ee] hover:bg-[#181a1f]"
                    >
                        Batal
                    </Link>
                    <button
                        type="submit"
                        disabled={processing}
                        className="min-h-[44px] px-6 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-sm font-semibold hover:bg-[#f28c38] disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Simpan Mod'}
                    </button>
                </div>
            </form>
        </AdminLayout>
    );
}
