import { Head, Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import ModViewport3D from '../Components/ModViewport3D';
import SiteHeader from '../Components/SiteHeader';
import { CATALOG_MODS } from '../data/modsCatalog';

const WORKFLOW_STAGES = [
    {
        id: 'blender',
        step: '01',
        title: 'Modeling di Blender',
        description: 'Mesh dibangun dengan topologi rapi, bevel terkontrol, dan skala yang disesuaikan dengan proporsi GTA San Andreas.',
        specs: ['Skala 1:1 terhadap ped & kendaraan SA', 'Bevel dan smoothing group bersih', 'Vertex color untuk pencahayaan siang/malam'],
    },
    {
        id: 'export',
        step: '02',
        title: 'Konversi .dff & .txd',
        description: 'Aset diekspor ke format RenderWare (.dff) dengan paket tekstur (.txd) serta collision (.col) bila berupa objek map.',
        specs: ['Hierarchy dummy terstruktur (wheel, chassis, exhaust)', 'Kompresi tekstur DXT1/DXT5 hemat VRAM', 'Collision box & sphere ringan'],
    },
    {
        id: 'deploy',
        step: '03',
        title: 'Siap Pakai di SA-MP',
        description: 'Langsung dipasang lewat folder Modloader di client atau didaftarkan ke artconfig.txt pada server SA-MP 0.3DL.',
        specs: ['Tanpa crash pada stream memory standar', 'Cocok untuk server RP, Drift, dan Freeroam', 'Didukung skrip CLEO & ASI pelengkap'],
    },
];

const INSTALL_TABS = {
    modloader: {
        label: 'Modloader (Client)',
        summary: 'Salin folder mod ke direktori modloader tanpa perlu mengganti gta3.img secara manual.',
        code: `GTA San Andreas/\n└── modloader/\n    └── maitri-mod-pack/\n        ├── benson.dff\n        └── benson.txd`,
    },
    samp03dl: {
        label: 'SA-MP 0.3DL (Server)',
        summary: 'Daftarkan model kustom di gamemode atau filterscript agar otomatis terunduh oleh pemain saat masuk server.',
        code: `AddSimpleModel(-1, 19377, -2001, "maitri_crate.dff", "maitri_crate.txd");\n// Gunakan ID -2001 pada CreateObject / CreateDynamicObject`,
    },
};

function useRevealOnScroll() {
    useEffect(() => {
        const elements = document.querySelectorAll('.reveal-section');
        if (elements.length === 0) return undefined;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );

        elements.forEach((el) => observer.observe(el));
        return () => observer.disconnect();
    }, []);
}

export default function Welcome({
    initialMods = CATALOG_MODS.slice(0, 4),
    categories: serverCategories = null,
    siteSettings = {},
    initialError = null,
}) {
    const { site } = usePage().props;
    const discordUrl = site?.discordUrl || '';
    const [activeCategory, setActiveCategory] = useState('Semua');
    const [activeWorkflow, setActiveWorkflow] = useState('blender');
    const [activeInstallTab, setActiveInstallTab] = useState('modloader');
    const [copiedCode, setCopiedCode] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);

    const [mods, setMods] = useState(initialMods);
    const [isLoadingMods, setIsLoadingMods] = useState(false);
    const [modsError, setModsError] = useState(initialError);

    useRevealOnScroll();

    useEffect(() => {
        const updateProgress = () => {
            const scrollTop = window.scrollY;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (docHeight > 0) {
                setScrollProgress(Math.min(1, Math.max(0, scrollTop / docHeight)));
            }
        };
        window.addEventListener('scroll', updateProgress, { passive: true });
        return () => window.removeEventListener('scroll', updateProgress);
    }, []);

    const reloadSampleMods = () => {
        setModsError(null);
        setIsLoadingMods(true);
        window.setTimeout(() => {
            setMods(CATALOG_MODS.slice(0, 4));
            setIsLoadingMods(false);
        }, 250);
    };

    const handleCopyCode = async () => {
        const snippet = INSTALL_TABS[activeInstallTab].code;
        try {
            await navigator.clipboard.writeText(snippet);
            setCopiedCode(true);
            window.setTimeout(() => setCopiedCode(false), 1800);
        } catch {
            setCopiedCode(false);
        }
    };

    const categories = serverCategories || ['Semua', 'Kendaraan', 'Mapping Object', 'Vehicle Parts'];
    const filteredMods =
        activeCategory === 'Semua'
            ? mods
            : mods.filter((item) => item.category === activeCategory);

    const currentStage = WORKFLOW_STAGES.find((stage) => stage.id === activeWorkflow) || WORKFLOW_STAGES[0];
    const currentInstall = INSTALL_TABS[activeInstallTab];

    return (
        <>
            <Head title="Maitri Modding - Aset 3D GTA San Andreas & SA-MP" />

            <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex flex-col">
                <div
                    aria-hidden="true"
                    className="fixed top-0 left-0 right-0 h-[2px] bg-[#e87a24] origin-left z-50 pointer-events-none"
                    style={{ transform: `scaleX(${scrollProgress})` }}
                />

                <SiteHeader currentPage="home" />

                <main id="top" className="flex-1">
                    <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                            <div className="lg:col-span-5">
                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-[#f3f2ee] leading-tight">
                                    {siteSettings?.heroTitle || 'Aset 3D MaitriProject untuk GTA San Andreas dan SA-MP.'}
                                </h1>
                                <p className="mt-4 text-base leading-relaxed text-[#b8b5ad]">
                                    {siteSettings?.heroSubtitle || 'Karya 3D dari Blender yang dioptimalkan ke format .dff dan .txd, dilengkapi skrip CLEO dan ASI pendukung untuk client maupun server SA-MP.'}
                                </p>

                                <div className="mt-8 flex flex-wrap gap-3">
                                    <Link
                                        href="/catalog"
                                        className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-sm font-semibold hover:bg-[#f28c38] active:scale-[0.98] transition-all"
                                    >
                                        Buka Katalog Mod
                                    </Link>
                                    <a
                                        href="#workflow"
                                        className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-md border border-[#323642] text-[#f3f2ee] text-sm font-medium hover:bg-[#181a1f] active:scale-[0.98] transition-all"
                                    >
                                        Proses Pembuatan
                                    </a>
                                </div>
                            </div>

                            <div className="lg:col-span-7">
                                <ModViewport3D />
                            </div>
                        </div>
                    </section>

                    <section id="workflow" className="reveal-section border-t border-[#252830] py-14 sm:py-18">
                        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                            <div className="max-w-2xl">
                                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                                    Dari Blender langsung ke server SA-MP
                                </h2>
                                <p className="mt-2 text-sm text-[#b8b5ad]">
                                    Pilih tiap tahap untuk melihat bagaimana aset 3D MaitriProject dipersiapkan sebelum dibagikan.
                                </p>
                            </div>

                            <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                                <div className="lg:col-span-5 flex flex-col gap-2" role="tablist" aria-label="Tahap pembuatan mod">
                                    {WORKFLOW_STAGES.map((stage) => {
                                        const active = activeWorkflow === stage.id;
                                        return (
                                            <button
                                                key={stage.id}
                                                type="button"
                                                role="tab"
                                                aria-selected={active}
                                                onClick={() => setActiveWorkflow(stage.id)}
                                                className={`min-h-[56px] w-full text-left px-4 py-3.5 rounded-lg border transition-all flex items-center gap-4 ${
                                                    active
                                                        ? 'border-[#e87a24] bg-[#181a1f] text-[#f3f2ee]'
                                                        : 'border-[#252830] bg-[#14161a] text-[#b8b5ad] hover:bg-[#181a1f] hover:text-[#f3f2ee]'
                                                }`}
                                            >
                                                <span className={`text-xs font-semibold tabular-nums ${active ? 'text-[#e87a24]' : 'text-[#b8b5ad]'}`}>
                                                    {stage.step}
                                                </span>
                                                <span className="text-sm font-medium">{stage.title}</span>
                                            </button>
                                        );
                                    })}
                                </div>

                                <div
                                    role="tabpanel"
                                    className="lg:col-span-7 rounded-xl border border-[#252830] bg-[#181a1f] p-6 sm:p-8"
                                >
                                    <span className="text-xs font-semibold text-[#e87a24] tabular-nums">
                                        TAHAP {currentStage.step}
                                    </span>
                                    <h3 className="mt-2 text-xl font-semibold text-[#f3f2ee]">
                                        {currentStage.title}
                                    </h3>
                                    <p className="mt-3 text-sm leading-relaxed text-[#b8b5ad]">
                                        {currentStage.description}
                                    </p>
                                    <ul className="mt-5 space-y-2.5 border-t border-[#252830] pt-5">
                                        {currentStage.specs.map((item) => (
                                            <li key={item} className="text-sm text-[#f3f2ee] flex items-start gap-2.5">
                                                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#e87a24] shrink-0" aria-hidden="true" />
                                                <span>{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="featured" className="reveal-section border-t border-[#252830] bg-[#14161a] py-14 sm:py-18">
                        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                                        Mod Pilihan
                                    </h2>
                                    <p className="mt-2 text-sm text-[#b8b5ad]">
                                        Cuplikan katalog mod 3D dan pendukung. Buka katalog lengkap untuk melihat seluruh daftar termasuk CLEO dan ASI.
                                    </p>
                                </div>
                                <Link
                                    href="/catalog"
                                    className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-md border border-[#323642] text-xs font-semibold text-[#f3f2ee] hover:bg-[#22252c] self-start sm:self-auto"
                                >
                                    Lihat Semua Katalog
                                </Link>
                            </div>

                            <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label="Filter kategori mod">
                                {categories.map((cat) => {
                                    const active = activeCategory === cat;
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => setActiveCategory(cat)}
                                            className={`min-h-[44px] px-4 py-2 rounded-md text-xs font-medium transition-colors ${
                                                active
                                                    ? 'bg-[#e87a24] text-[#111214]'
                                                    : 'border border-[#2d313a] bg-[#181a1f] text-[#b8b5ad] hover:text-[#f3f2ee] hover:bg-[#22252c]'
                                            }`}
                                        >
                                            {cat}
                                        </button>
                                    );
                                })}
                            </div>

                            {isLoadingMods ? (
                                <div
                                    role="status"
                                    aria-live="polite"
                                    className="mt-8 rounded-xl border border-[#252830] bg-[#181a1f] p-8 text-center text-sm text-[#b8b5ad]"
                                >
                                    Memuat daftar mod pilihan...
                                </div>
                            ) : modsError ? (
                                <div
                                    role="alert"
                                    className="mt-8 rounded-xl border border-[#5c2b29] bg-[#1f1617] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-[#f3f2ee]">
                                            Gagal memuat daftar mod: {modsError}
                                        </p>
                                        <p className="mt-1 text-xs text-[#b8b5ad]">
                                            Coba muat ulang daftar contoh di bawah ini.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={reloadSampleMods}
                                        className="min-h-[44px] px-4 py-2 rounded-md bg-[#e87a24] text-[#111214] text-xs font-semibold hover:bg-[#f28c38]"
                                    >
                                        Muat Ulang
                                    </button>
                                </div>
                            ) : filteredMods.length === 0 ? (
                                <div className="mt-8 rounded-xl border border-[#252830] bg-[#181a1f] p-8 text-center">
                                    <p className="text-sm font-medium text-[#f3f2ee]">
                                        Belum ada mod pada kategori ini.
                                    </p>
                                    <p className="mt-1 text-xs text-[#b8b5ad]">
                                        Pilih kategori lain atau buka halaman katalog lengkap.
                                    </p>
                                    <button
                                        type="button"
                                        onClick={() => setActiveCategory('Semua')}
                                        className="mt-4 min-h-[44px] px-4 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                                    >
                                        Tampilkan Semua
                                    </button>
                                </div>
                            ) : (
                                <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
                                    {filteredMods.map((mod) => (
                                        <article
                                            key={mod.slug}
                                            className={`mod-card-lift rounded-xl border border-[#252830] bg-[#181a1f] p-6 flex flex-col justify-between ${
                                                mod.featured && activeCategory === 'Semua'
                                                    ? 'md:col-span-2 lg:col-span-6'
                                                    : 'lg:col-span-6'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2 text-xs text-[#b8b5ad]">
                                                    <span className="text-[#e87a24] font-medium">{mod.category}</span>
                                                    <span>{mod.formats}</span>
                                                </div>
                                                <h3 className="mt-3 text-lg font-semibold text-[#f3f2ee]">
                                                    {mod.title}
                                                </h3>
                                                <p className="mt-2 text-sm leading-relaxed text-[#b8b5ad]">
                                                    {mod.summary}
                                                </p>
                                            </div>

                                            <div className="mt-6 pt-4 border-t border-[#252830] flex items-center justify-between gap-3">
                                                <span className="text-xs text-[#b8b5ad]">{mod.targetModel}</span>
                                                <Link
                                                    href={`/catalog/${mod.slug}`}
                                                    className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c] transition-colors"
                                                >
                                                    Detail & Preview
                                                </Link>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </div>
                    </section>

                    <section id="specs" className="reveal-section border-t border-[#252830] py-14 sm:py-18">
                        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                            <div className="lg:col-span-5">
                                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                                    Panduan pasang cepat
                                </h2>
                                <p className="mt-3 text-sm leading-relaxed text-[#b8b5ad]">
                                    Pilih target instalasi untuk melihat struktur folder Modloader atau baris fungsi SA-MP 0.3DL.
                                </p>

                                <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Metode instalasi">
                                    {Object.entries(INSTALL_TABS).map(([key, tab]) => {
                                        const active = activeInstallTab === key;
                                        return (
                                            <button
                                                key={key}
                                                type="button"
                                                role="tab"
                                                aria-selected={active}
                                                onClick={() => {
                                                    setActiveInstallTab(key);
                                                    setCopiedCode(false);
                                                }}
                                                className={`min-h-[44px] px-4 py-2 rounded-md text-xs font-medium transition-colors ${
                                                    active
                                                        ? 'bg-[#e87a24] text-[#111214]'
                                                        : 'border border-[#323642] bg-[#181a1f] text-[#f3f2ee] hover:bg-[#22252c]'
                                                }`}
                                            >
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="lg:col-span-7 rounded-xl border border-[#252830] bg-[#181a1f] p-6">
                                <div className="flex items-center justify-between gap-4 pb-3 border-b border-[#252830]">
                                    <span className="text-xs font-medium text-[#b8b5ad]">
                                        {currentInstall.label}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleCopyCode}
                                        className="min-h-[44px] px-3 py-1.5 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c] transition-colors"
                                    >
                                        {copiedCode ? 'Tersalin' : 'Salin Contoh'}
                                    </button>
                                </div>
                                <p className="mt-3 text-sm text-[#b8b5ad]">
                                    {currentInstall.summary}
                                </p>
                                <pre className="mt-4 overflow-x-auto rounded-lg border border-[#252830] bg-[#111214] p-4 text-xs text-[#f3f2ee] leading-relaxed">
                                    <code>{currentInstall.code}</code>
                                </pre>
                            </div>
                        </div>
                    </section>

                    {discordUrl && (
                        <section className="reveal-section border-t border-[#252830] bg-[#14161a] py-14">
                            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                                <div className="rounded-xl border border-[#2d313a] bg-[#181a1f] p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                                    <div className="max-w-xl">
                                        <span className="text-xs font-semibold text-[#e87a24]">
                                            Komunitas Discord Maitri Modding
                                        </span>
                                        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                                            Ikuti update rilis mod dan diskusi SA-MP
                                        </h2>
                                        <p className="mt-2 text-sm leading-relaxed text-[#b8b5ad]">
                                            Gabung ke server Discord untuk mendapatkan info rilis mod terbaru, tanya cara pasang `.dff`/`.txd`, dan kirim permintaan mod 3D.
                                        </p>
                                    </div>
                                    <a
                                        href={discordUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="min-h-[44px] inline-flex items-center justify-center px-6 py-3 rounded-md bg-[#e87a24] text-[#111214] text-sm font-semibold hover:bg-[#f28c38] shrink-0"
                                    >
                                        Gabung Server Discord
                                    </a>
                                </div>
                            </div>
                        </section>
                    )}
                </main>

                <footer className="border-t border-[#252830] bg-[#111214] py-8">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#b8b5ad]">
                        <div>
                            <span className="font-semibold text-[#f3f2ee]">Maitri Modding</span>
                            <span className="ml-2">Aset 3D untuk GTA San Andreas & SA-MP.</span>
                        </div>
                        <div className="flex flex-wrap gap-5">
                            <Link href="/catalog" className="hover:text-[#f3f2ee] transition-colors">
                                Katalog Mod
                            </Link>
                            <a href="#workflow" className="hover:text-[#f3f2ee] transition-colors">
                                Alur Kerja
                            </a>
                            <a href="#specs" className="hover:text-[#f3f2ee] transition-colors">
                                Instalasi
                            </a>
                            {discordUrl && (
                                <a
                                    href={discordUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="hover:text-[#e87a24] transition-colors"
                                >
                                    Discord
                                </a>
                            )}
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}
