import { Link, router, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const NAV_ITEMS = [
    { key: 'dashboard', label: 'Ringkasan', href: '/admin' },
    { key: 'mods', label: 'Kelola Mod', href: '/admin/mods' },
    { key: 'categories', label: 'Kelola Kategori', href: '/admin/categories' },
    { key: 'settings', label: 'Pengaturan & Maintenance', href: '/admin/settings' },
    { key: 'account', label: 'Akun & Password', href: '/admin/account' },
];

export default function AdminLayout({ active = 'dashboard', title = 'Admin Maitri Modding', children }) {
    const { auth, flash } = usePage().props;
    const [mobileOpen, setMobileOpen] = useState(false);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'Escape') setMobileOpen(false);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const handleLogout = () => {
        router.post('/admin/logout');
    };

    const renderNav = (onNavigate) => (
        <nav aria-label="Menu Admin" className="flex flex-col gap-1">
            <p className="px-3 pb-1 text-[11px] font-semibold text-[#b8b5ad] uppercase tracking-wider">
                Manajemen
            </p>
            {NAV_ITEMS.map((item) => {
                const isActive = active === item.key;
                return (
                    <Link
                        key={item.key}
                        href={item.href}
                        onClick={onNavigate}
                        className={`min-h-[44px] flex items-center px-3 rounded-md text-sm font-medium transition-colors ${
                            isActive
                                ? 'bg-[#e87a24] text-[#111214]'
                                : 'text-[#b8b5ad] hover:bg-[#22252c] hover:text-[#f3f2ee]'
                        }`}
                    >
                        {item.label}
                    </Link>
                );
            })}

            <div className="my-3 border-t border-[#252830]" />
            <p className="px-3 pb-1 text-[11px] font-semibold text-[#b8b5ad] uppercase tracking-wider">
                Website Publik
            </p>
            <Link
                href="/"
                className="min-h-[44px] flex items-center px-3 rounded-md text-sm text-[#b8b5ad] hover:bg-[#22252c] hover:text-[#f3f2ee]"
            >
                Lihat Beranda
            </Link>
            <Link
                href="/catalog"
                className="min-h-[44px] flex items-center px-3 rounded-md text-sm text-[#b8b5ad] hover:bg-[#22252c] hover:text-[#f3f2ee]"
            >
                Lihat Katalog
            </Link>
        </nav>
    );

    return (
        <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex flex-col lg:flex-row">
            <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#252830] bg-[#14161a] p-5 justify-between">
                <div>
                    <Link href="/admin" className="inline-flex items-center gap-2 text-lg font-semibold text-[#f3f2ee] mb-6">
                        <span>Maitri <span className="text-[#e87a24]">Admin</span></span>
                    </Link>
                    {renderNav()}
                </div>

                <div className="pt-4 border-t border-[#252830] space-y-3">
                    <div className="text-xs text-[#b8b5ad]">
                        <div className="font-medium text-[#f3f2ee]">{auth?.user?.name}</div>
                        <div className="truncate">{auth?.user?.email}</div>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="min-h-[44px] w-full rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                    >
                        Keluar
                    </button>
                </div>
            </aside>

            <header className="lg:hidden sticky top-0 z-40 border-b border-[#252830] bg-[#14161a] px-4 h-16 flex items-center justify-between">
                <Link href="/admin" className="text-base font-semibold text-[#f3f2ee]">
                    Maitri <span className="text-[#e87a24]">Admin</span>
                </Link>
                <button
                    type="button"
                    aria-expanded={mobileOpen}
                    aria-controls="admin-mobile-nav"
                    onClick={() => setMobileOpen((prev) => !prev)}
                    className="min-h-[44px] min-w-[44px] px-3 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee]"
                >
                    {mobileOpen ? 'Tutup' : 'Menu'}
                </button>
            </header>

            {mobileOpen && (
                <div
                    id="admin-mobile-nav"
                    className="lg:hidden border-b border-[#252830] bg-[#14161a] p-4 space-y-4"
                >
                    {renderNav(() => setMobileOpen(false))}
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="min-h-[44px] w-full rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee]"
                    >
                        Keluar
                    </button>
                </div>
            )}

            <div className="flex-1 min-w-0 lg:pl-64 flex flex-col">
                <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
                    <div className="mb-6">
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                            {title}
                        </h1>
                    </div>

                    {flash?.success && (
                        <div
                            role="status"
                            className="mb-6 rounded-lg border border-emerald-700/60 bg-emerald-950/50 px-4 py-3 text-sm text-emerald-200"
                        >
                            {flash.success}
                        </div>
                    )}

                    {flash?.error && (
                        <div
                            role="alert"
                            className="mb-6 rounded-lg border border-[#5c2b29] bg-[#1f1617] px-4 py-3 text-sm text-[#f3f2ee]"
                        >
                            {flash.error}
                        </div>
                    )}

                    {children}
                </main>
            </div>
        </div>
    );
}
