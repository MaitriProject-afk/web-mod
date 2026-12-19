import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Categories({ categories = [] }) {
    const [editingId, setEditingId] = useState(null);

    const createForm = useForm({
        name: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    const editForm = useForm({
        name: '',
        description: '',
        sort_order: 0,
        is_active: true,
    });

    const handleCreate = (e) => {
        e.preventDefault();
        createForm.post('/admin/categories', {
            onSuccess: () => createForm.reset(),
        });
    };

    const startEdit = (cat) => {
        setEditingId(cat.id);
        editForm.setData({
            name: cat.name,
            description: cat.description || '',
            sort_order: cat.sort_order ?? 0,
            is_active: Boolean(cat.is_active),
        });
    };

    const handleUpdate = (e, id) => {
        e.preventDefault();
        editForm.put(`/admin/categories/${id}`, {
            onSuccess: () => setEditingId(null),
        });
    };

    const handleDelete = (cat) => {
        if (!window.confirm(`Hapus kategori "${cat.name}"?`)) return;
        router.delete(`/admin/categories/${cat.id}`);
    };

    return (
        <AdminLayout active="categories" title="Kelola Kategori">
            <Head title="Kelola Kategori - Admin Maitri Modding" />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <form
                    onSubmit={handleCreate}
                    className="lg:col-span-4 rounded-xl border border-[#252830] bg-[#181a1f] p-5 space-y-4"
                >
                    <h2 className="text-base font-semibold text-[#f3f2ee]">Tambah Kategori</h2>

                    <div>
                        <label htmlFor="cat-name" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Nama Kategori
                        </label>
                        <input
                            id="cat-name"
                            type="text"
                            required
                            value={createForm.data.name}
                            onChange={(e) => createForm.setData('name', e.target.value)}
                            placeholder="Contoh: Skin / Ped"
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {createForm.errors.name && (
                            <p className="mt-1 text-xs text-red-400">{createForm.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="cat-desc" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Deskripsi Singkat
                        </label>
                        <input
                            id="cat-desc"
                            type="text"
                            value={createForm.data.description}
                            onChange={(e) => createForm.setData('description', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <div>
                        <label htmlFor="cat-order" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Urutan Tampil
                        </label>
                        <input
                            id="cat-order"
                            type="number"
                            min="0"
                            value={createForm.data.sort_order}
                            onChange={(e) => createForm.setData('sort_order', Number(e.target.value))}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={createForm.processing}
                        className="min-h-[44px] w-full rounded-md bg-[#e87a24] px-4 py-2 text-xs font-semibold text-[#111214] hover:bg-[#f28c38]"
                    >
                        {createForm.processing ? 'Menyimpan...' : 'Simpan Kategori'}
                    </button>
                </form>

                <div className="lg:col-span-8 rounded-xl border border-[#252830] bg-[#181a1f] divide-y divide-[#252830]">
                    {categories.length === 0 ? (
                        <div className="p-8 text-center text-sm text-[#b8b5ad]">
                            Belum ada kategori.
                        </div>
                    ) : (
                        categories.map((cat) => (
                            <div key={cat.id} className="p-5">
                                {editingId === cat.id ? (
                                    <form onSubmit={(e) => handleUpdate(e, cat.id)} className="space-y-3">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <input
                                                type="text"
                                                required
                                                value={editForm.data.name}
                                                onChange={(e) => editForm.setData('name', e.target.value)}
                                                className="min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                            />
                                            <input
                                                type="number"
                                                min="0"
                                                value={editForm.data.sort_order}
                                                onChange={(e) => editForm.setData('sort_order', Number(e.target.value))}
                                                className="min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                            />
                                        </div>
                                        <input
                                            type="text"
                                            value={editForm.data.description}
                                            onChange={(e) => editForm.setData('description', e.target.value)}
                                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                                        />
                                        <label className="inline-flex items-center gap-2 text-xs text-[#b8b5ad]">
                                            <input
                                                type="checkbox"
                                                checked={editForm.data.is_active}
                                                onChange={(e) => editForm.setData('is_active', e.target.checked)}
                                            />
                                            <span>Aktif di katalog publik</span>
                                        </label>
                                        <div className="flex gap-2">
                                            <button
                                                type="submit"
                                                className="min-h-[44px] px-4 py-2 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold"
                                            >
                                                Simpan
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setEditingId(null)}
                                                className="min-h-[44px] px-4 py-2 rounded-md border border-[#323642] text-xs text-[#f3f2ee]"
                                            >
                                                Batal
                                            </button>
                                        </div>
                                    </form>
                                ) : (
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-semibold text-[#f3f2ee]">{cat.name}</span>
                                                <span className="text-xs text-[#b8b5ad]">({cat.mods_count} mod)</span>
                                                {!cat.is_active && (
                                                    <span className="text-[11px] rounded bg-[#252830] px-2 py-0.5 text-[#b8b5ad]">
                                                        Nonaktif
                                                    </span>
                                                )}
                                            </div>
                                            {cat.description && (
                                                <p className="mt-1 text-xs text-[#b8b5ad]">{cat.description}</p>
                                            )}
                                        </div>
                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => startEdit(cat)}
                                                className="min-h-[44px] px-3 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(cat)}
                                                className="min-h-[44px] px-3 py-2 rounded-md border border-[#5c2b29] text-xs font-medium text-red-300 hover:bg-[#2c1919]"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
