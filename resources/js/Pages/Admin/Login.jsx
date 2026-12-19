import { Head, Link, useForm } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/admin/login');
    };

    return (
        <>
            <Head title="Login Admin - Maitri Modding" />

            <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex items-center justify-center p-6">
                <div className="max-w-md w-full rounded-xl border border-[#2d313a] bg-[#181a1f] p-8 shadow-2xl">
                    <div className="pb-5 border-b border-[#252830]">
                        <span className="text-lg font-semibold text-[#f3f2ee]">
                            Maitri <span className="text-[#e87a24]">Admin</span>
                        </span>
                        <h1 className="mt-2 text-2xl font-semibold text-[#f3f2ee]">
                            Masuk ke Dashboard
                        </h1>
                        <p className="mt-1 text-xs text-[#b8b5ad]">
                            Kelola kategori, katalog mod 3D, dan mode maintenance website.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-xs font-medium text-[#b8b5ad] mb-1.5">
                                Email Admin
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                required
                                autoComplete="email"
                                placeholder="admin@maitrimodding.local"
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3.5 py-2 text-sm text-[#f3f2ee]"
                            />
                            {errors.email && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>
                            )}
                        </div>

                        <div>
                            <label htmlFor="password" className="block text-xs font-medium text-[#b8b5ad] mb-1.5">
                                Kata Sandi
                            </label>
                            <input
                                id="password"
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                required
                                autoComplete="current-password"
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#111214] px-3.5 py-2 text-sm text-[#f3f2ee]"
                            />
                            {errors.password && (
                                <p className="mt-1.5 text-xs text-red-400">{errors.password}</p>
                            )}
                        </div>

                        <label className="inline-flex items-center gap-2 text-xs text-[#b8b5ad] py-1">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="h-4 w-4 rounded border-[#323642] bg-[#111214]"
                            />
                            <span>Ingat sesi masuk</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="min-h-[44px] w-full rounded-md bg-[#e87a24] px-4 py-2.5 text-sm font-semibold text-[#111214] hover:bg-[#f28c38] disabled:opacity-60"
                        >
                            {processing ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>

                    <div className="mt-6 pt-4 border-t border-[#252830] text-center">
                        <Link href="/" className="text-xs text-[#b8b5ad] hover:text-[#f3f2ee]">
                            Kembali ke Beranda
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
