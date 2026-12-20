import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export default function SiteHeader({ currentPage = 'home' }) {
    const { site } = usePage().props;
    const discordUrl = site?.discordUrl || '';
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    return (
        <header className="sticky top-0 z-40 border-b border-[#252830] bg-[#111214]/95 backdrop-blur-sm">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
                <Link
                    href="/"
                    className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#f3f2ee] py-2"
                >
                    <svg
                        width="28"
                        height="18"
                        viewBox="0 0 120 76"
                        fill="none"
                        aria-hidden="true"
                        className="shrink-0"
                    >
                        <path d="M4 72V4H18L42 28V48L36 55L30 48V34L18 22V58L4 72Z" fill="#f3f2ee" />
                        <path d="M46 28L70 4L78 12V72L64 58V28L52 40L46 28Z" fill="#f3f2ee" />
                        <path
                            d="M74 4H98C110 4 118 12 118 24C118 36 110 44 98 44H80V32H96C101 32 105 29 105 24C105 19 101 16 96 16H82L74 4Z"
                            fill="#e87a24"
                        />
                        <rect x="80" y="50" width="12" height="22" fill="#e87a24" />
                    </svg>
                    <span>
                        Maitri <span className="text-[#e87a24]">Modding</span>
                    </span>
                </Link>

                <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-6 text-sm">
                    <Link
                        href="/"
                        className={`py-2 transition-colors ${
                            currentPage === 'home' ? 'text-[#f3f2ee] font-medium' : 'text-[#b8b5ad] hover:text-[#f3f2ee]'
                        }`}
                    >
                        Beranda
                    </Link>
                    <Link
                        href="/#workflow"
                        className="py-2 text-[#b8b5ad] hover:text-[#f3f2ee] transition-colors"
                    >
                        Alur Kerja
                    </Link>
                    <Link
                        href="/#specs"
                        className="py-2 text-[#b8b5ad] hover:text-[#f3f2ee] transition-colors"
                    >
                        Instalasi
                    </Link>
                    {discordUrl && (
                        <a
                            href={discordUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="py-2 text-[#b8b5ad] hover:text-[#e87a24] transition-colors"
                        >
                            Discord
                        </a>
                    )}
                    <Link
                        href="/catalog"
                        className={`min-h-[44px] inline-flex items-center px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                            currentPage === 'catalog'
                                ? 'bg-[#e87a24] text-[#111214]'
                                : 'border border-[#323642] bg-[#181a1f] text-[#f3f2ee] hover:bg-[#22252c]'
                        }`}
                    >
                        Katalog Mod
                    </Link>
                </nav>

                <button
                    type="button"
                    className="md:hidden min-h-[44px] min-w-[44px] px-3 rounded-md border border-[#2d313a] text-sm font-medium text-[#f3f2ee] hover:bg-[#181a1f]"
                    aria-expanded={mobileMenuOpen}
                    aria-controls="mobile-nav"
                    onClick={() => setMobileMenuOpen((prev) => !prev)}
                >
                    {mobileMenuOpen ? 'Tutup' : 'Menu'}
                </button>
            </div>

            {mobileMenuOpen && (
                <nav
                    id="mobile-nav"
                    aria-label="Navigasi mobile"
                    className="md:hidden border-t border-[#252830] bg-[#181a1f] px-4 py-3 flex flex-col gap-1"
                >
                    <Link
                        href="/"
                        onClick={() => setMobileMenuOpen(false)}
                        className="min-h-[44px] flex items-center px-3 rounded-md text-sm text-[#f3f2ee] hover:bg-[#22252c]"
                    >
                        Beranda
                    </Link>
                    <Link
                        href="/#workflow"
                        onClick={() => setMobileMenuOpen(false)}
                        className="min-h-[44px] flex items-center px-3 rounded-md text-sm text-[#f3f2ee] hover:bg-[#22252c]"
                    >
                        Alur Kerja
                    </Link>
                    <Link
                        href="/#specs"
                        onClick={() => setMobileMenuOpen(false)}
                        className="min-h-[44px] flex items-center px-3 rounded-md text-sm text-[#f3f2ee] hover:bg-[#22252c]"
                    >
                        Instalasi
                    </Link>
                    {discordUrl && (
                        <a
                            href={discordUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => setMobileMenuOpen(false)}
                            className="min-h-[44px] flex items-center px-3 rounded-md text-sm text-[#f3f2ee] hover:bg-[#22252c]"
                        >
                            Gabung Discord
                        </a>
                    )}
                    <Link
                        href="/catalog"
                        onClick={() => setMobileMenuOpen(false)}
                        className="min-h-[44px] flex items-center px-3 rounded-md text-sm font-semibold text-[#e87a24] hover:bg-[#22252c]"
                    >
                        Katalog Mod
                    </Link>
                </nav>
            )}
        </header>
    );
}
