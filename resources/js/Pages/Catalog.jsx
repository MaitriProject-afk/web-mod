import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import SiteHeader from '../Components/SiteHeader';
import { CATALOG_MODS, MOD_CATEGORIES } from '../data/modsCatalog';

export default function Catalog({
    initialMods = CATALOG_MODS,
    categories: serverCategories = null,
    initialError = null,
}) {
    const categoryList = serverCategories || MOD_CATEGORIES;
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [searchQuery, setSearchQuery] = useState('');
    const [mods, setMods] = useState(initialMods);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(initialError);

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredMods = mods.filter((mod) => {
        const matchesCategory = activeCategory === 'Semua' || mod.category === activeCategory;
        const matchesQuery =
            normalizedQuery === '' ||
            mod.title.toLowerCase().includes(normalizedQuery) ||
            mod.targetModel.toLowerCase().includes(normalizedQuery) ||
            mod.formats.toLowerCase().includes(normalizedQuery) ||
            mod.category.toLowerCase().includes(normalizedQuery);
        return matchesCategory && matchesQuery;
    });

    const resetFilters = () => {
        setActiveCategory('Semua');
        setSearchQuery('');
    };

    const reloadMods = () => {
        setErrorMessage(null);
        setIsLoading(true);
        window.setTimeout(() => {
            setMods(CATALOG_MODS);
            setIsLoading(false);
        }, 250);
    };

    return (
        <>
            <Head title="Katalog Mod - Maitri Modding" />

            <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex flex-col">
                <SiteHeader currentPage="catalog" />

                <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#252830]">
                        <div>
                            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#f3f2ee]">
                                Katalog Mod MaitriProject
                            </h1>
                            <p className="mt-2 text-sm sm:text-base text-[#b8b5ad] max-w-2xl">
                                Kumpulan mod kendaraan 3D (.dff & .txd), objek mapping, part, serta skrip pendukung CLEO dan ASI untuk GTA San Andreas dan SA-MP.
                            </p>
                        </div>

                        <div className="w-full md:w-72">
                            <label htmlFor="catalog-search" className="block text-xs font-medium text-[#b8b5ad] mb-1.5">
                                Cari nama mod, ID kendaraan, atau format
                            </label>
                            <input
                                id="catalog-search"
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Contoh: Benson, 499, CLEO..."
                                className="w-full min-h-[44px] rounded-md border border-[#323642] bg-[#181a1f] px-3.5 py-2 text-sm text-[#f3f2ee] placeholder:text-[#84817a]"
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter kategori katalog">
                            {categoryList.map((category) => {
                                const active = activeCategory === category;
                                return (
                                    <button
                                        key={category}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => setActiveCategory(category)}
                                        className={`min-h-[44px] px-4 py-2 rounded-md text-xs font-medium transition-colors ${
                                            active
                                                ? 'bg-[#e87a24] text-[#111214]'
                                                : 'border border-[#2d313a] bg-[#181a1f] text-[#b8b5ad] hover:text-[#f3f2ee] hover:bg-[#22252c]'
                                        }`}
                                    >
                                        {category}
                                    </button>
                                );
                            })}
                        </div>

                        <span className="text-xs text-[#b8b5ad]">
                            Menampilkan {filteredMods.length} item (Mode Preview Frontend)
                        </span>
                    </div>

                    {isLoading ? (
                        <div
                            role="status"
                            aria-live="polite"
                            className="mt-8 rounded-xl border border-[#252830] bg-[#181a1f] p-10 text-center text-sm text-[#b8b5ad]"
                        >
                            Memuat katalog mod...
                        </div>
                    ) : errorMessage ? (
                        <div
                            role="alert"
                            className="mt-8 rounded-xl border border-[#5c2b29] bg-[#1f1617] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                            <div>
                                <p className="text-sm font-medium text-[#f3f2ee]">
                                    Gagal memuat katalog: {errorMessage}
                                </p>
                                <p className="mt-1 text-xs text-[#b8b5ad]">
                                    Klik Muat Ulang untuk mengambil data contoh katalog.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={reloadMods}
                                className="min-h-[44px] px-4 py-2 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold hover:bg-[#f28c38]"
                            >
                                Muat Ulang
                            </button>
                        </div>
                    ) : filteredMods.length === 0 ? (
                        <div className="mt-8 rounded-xl border border-[#252830] bg-[#181a1f] p-10 text-center">
                            <p className="text-base font-medium text-[#f3f2ee]">
                                Mod tidak ditemukan.
                            </p>
                            <p className="mt-1.5 text-sm text-[#b8b5ad]">
                                Tidak ada mod yang cocok dengan filter atau kata kunci pencarian saat ini.
                            </p>
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="mt-5 min-h-[44px] px-4 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                            >
                                Reset Filter
                            </button>
                        </div>
                    ) : (
                        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredMods.map((mod) => (
                                <article
                                    key={mod.slug}
                                    className="group mod-card-lift rounded-xl border border-[#252830] bg-[#181a1f] overflow-hidden flex flex-col justify-between"
                                >
                                    <div>
                                        <Link href={`/catalog/${mod.slug}`} className="block relative aspect-video bg-[#111214] overflow-hidden border-b border-[#252830]">
                                            <img
                                                src={mod.thumbnail}
                                                alt={`Thumbnail preview ${mod.title}`}
                                                width={800}
                                                height={450}
                                                loading="lazy"
                                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                            />
                                            <span className="absolute top-3 left-3 rounded bg-[#111214]/90 px-2.5 py-1 text-[11px] font-semibold text-[#e87a24] border border-[#2d313a]">
                                                {mod.category}
                                            </span>
                                            <span className="absolute top-3 right-3 rounded bg-[#111214]/90 px-2.5 py-1 text-[11px] font-medium text-[#f3f2ee] border border-[#2d313a]">
                                                {mod.has3D ? '3D + Galeri' : 'Script / Plugin'}
                                            </span>
                                        </Link>

                                        <div className="p-5">
                                            <h2 className="text-lg font-semibold text-[#f3f2ee]">
                                                {mod.title}
                                            </h2>
                                            <p className="mt-2 text-sm leading-relaxed text-[#b8b5ad]">
                                                {mod.summary}
                                            </p>

                                            <dl className="mt-4 pt-4 border-t border-[#252830] space-y-1.5 text-xs">
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-[#b8b5ad]">Target:</dt>
                                                    <dd className="text-[#f3f2ee] font-medium text-right">{mod.targetModel}</dd>
                                                </div>
                                                <div className="flex justify-between gap-2">
                                                    <dt className="text-[#b8b5ad]">Format:</dt>
                                                    <dd className="text-[#f3f2ee] text-right">{mod.formats}</dd>
                                                </div>
                                            </dl>
                                        </div>
                                    </div>

                                    <div className="px-5 pb-5">
                                        <Link
                                            href={`/catalog/${mod.slug}`}
                                            className="min-h-[44px] w-full inline-flex items-center justify-center px-4 py-2 rounded-md bg-[#22252c] border border-[#323642] text-xs font-semibold text-[#f3f2ee] hover:bg-[#e87a24] hover:text-[#111214] hover:border-[#e87a24] transition-colors"
                                        >
                                            Lihat Detail & Preview
                                        </Link>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </main>

                <footer className="border-t border-[#252830] bg-[#111214] py-8">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#b8b5ad]">
                        <div>
                            <span className="font-semibold text-[#f3f2ee]">Maitri Modding</span>
                            <span className="ml-2">Aset 3D dan pendukung untuk GTA San Andreas & SA-MP.</span>
                        </div>
                        <Link href="/" className="hover:text-[#f3f2ee] transition-colors">
                            Kembali ke Beranda
                        </Link>
                    </div>
                </footer>
            </div>
        </>
    );
}
