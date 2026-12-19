import { Head, useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Account({ user }) {
    const profileForm = useForm({
        name: user?.name || '',
        email: user?.email || '',
        current_password: '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const handleProfileSubmit = (e) => {
        e.preventDefault();
        profileForm.put('/admin/account/profile', {
            onSuccess: () => profileForm.setData('current_password', ''),
        });
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        passwordForm.put('/admin/account/password', {
            onSuccess: () => passwordForm.reset(),
        });
    };

    return (
        <AdminLayout active="account" title="Akun & Keamanan Admin">
            <Head title="Akun Admin - Maitri Modding" />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
                <form
                    onSubmit={handleProfileSubmit}
                    className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4"
                >
                    <div className="pb-3 border-b border-[#252830]">
                        <h2 className="text-base font-semibold text-[#f3f2ee]">Ubah Nama & Email</h2>
                        <p className="mt-1 text-xs text-[#b8b5ad]">
                            Ganti email login admin sebelum atau sesudah website diunggah ke shared hosting.
                        </p>
                    </div>

                    <div>
                        <label htmlFor="acc-name" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Nama Admin
                        </label>
                        <input
                            id="acc-name"
                            type="text"
                            required
                            value={profileForm.data.name}
                            onChange={(e) => profileForm.setData('name', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {profileForm.errors.name && (
                            <p className="mt-1 text-xs text-red-400">{profileForm.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="acc-email" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Email Login
                        </label>
                        <input
                            id="acc-email"
                            type="email"
                            required
                            value={profileForm.data.email}
                            onChange={(e) => profileForm.setData('email', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {profileForm.errors.email && (
                            <p className="mt-1 text-xs text-red-400">{profileForm.errors.email}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="acc-profile-pass" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Konfirmasi Kata Sandi Saat Ini
                        </label>
                        <input
                            id="acc-profile-pass"
                            type="password"
                            required
                            autoComplete="current-password"
                            value={profileForm.data.current_password}
                            onChange={(e) => profileForm.setData('current_password', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {profileForm.errors.current_password && (
                            <p className="mt-1 text-xs text-red-400">{profileForm.errors.current_password}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={profileForm.processing}
                        className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold hover:bg-[#f28c38] disabled:opacity-60"
                    >
                        {profileForm.processing ? 'Menyimpan...' : 'Simpan Email & Nama'}
                    </button>
                </form>

                <form
                    onSubmit={handlePasswordSubmit}
                    className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-4"
                >
                    <div className="pb-3 border-b border-[#252830]">
                        <h2 className="text-base font-semibold text-[#f3f2ee]">Ubah Kata Sandi</h2>
                        <p className="mt-1 text-xs text-[#b8b5ad]">
                            Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.
                        </p>
                    </div>

                    <div>
                        <label htmlFor="acc-cur-pass" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Kata Sandi Saat Ini
                        </label>
                        <input
                            id="acc-cur-pass"
                            type="password"
                            required
                            autoComplete="current-password"
                            value={passwordForm.data.current_password}
                            onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {passwordForm.errors.current_password && (
                            <p className="mt-1 text-xs text-red-400">{passwordForm.errors.current_password}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="acc-new-pass" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Kata Sandi Baru
                        </label>
                        <input
                            id="acc-new-pass"
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={passwordForm.data.password}
                            onChange={(e) => passwordForm.setData('password', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                        {passwordForm.errors.password && (
                            <p className="mt-1 text-xs text-red-400">{passwordForm.errors.password}</p>
                        )}
                    </div>

                    <div>
                        <label htmlFor="acc-confirm-pass" className="block text-xs font-medium text-[#b8b5ad] mb-1">
                            Ulangi Kata Sandi Baru
                        </label>
                        <input
                            id="acc-confirm-pass"
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={passwordForm.data.password_confirmation}
                            onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                            className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3 py-2 text-sm text-[#f3f2ee]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={passwordForm.processing}
                        className="min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold hover:bg-[#f28c38] disabled:opacity-60"
                    >
                        {passwordForm.processing ? 'Memperbarui...' : 'Perbarui Kata Sandi'}
                    </button>
                </form>
            </div>
        </AdminLayout>
    );
}
