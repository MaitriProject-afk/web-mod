import { Head, Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import ModPreview3D from '../Components/ModPreview3D';
import SiteHeader from '../Components/SiteHeader';
import { CATALOG_MODS } from '../data/modsCatalog';

const MAX_GALLERY_IMAGES = 5;

export default function CatalogDetail({ slug, mod: serverMod = null }) {
    const { site } = usePage().props;
    const discordUrl = site?.discordUrl || '';
    const mod = serverMod || CATALOG_MODS.find((item) => item.slug === slug) || null;
    const galleryImages = (mod?.gallery || []).slice(0, MAX_GALLERY_IMAGES);

    const [stageTab, setStageTab] = useState(mod?.has3D ? '3d' : 'gallery');
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [copiedIni, setCopiedIni] = useState(false);

    if (!mod) {
        return (
            <>
                <Head title="Mod Tidak Ditemukan - Maitri Modding" />
                <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex flex-col">
                    <SiteHeader currentPage="catalog" />
                    <main className="flex-1 mx-auto max-w-3xl w-full px-4 py-16 text-center">
                        <h1 className="text-2xl font-semibold text-[#f3f2ee]">
                            Mod tidak ditemukan
                        </h1>
                        <p className="mt-2 text-sm text-[#b8b5ad]">
                            Halaman detail mod yang Anda buka belum tersedia di daftar katalog saat ini.
                        </p>
                        <Link
                            href="/catalog"
                            className="mt-6 min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-sm font-semibold hover:bg-[#f28c38]"
                        >
                            Kembali ke Katalog
                        </Link>
                    </main>
                </div>
            </>
        );
    }

    const activeImage = galleryImages[activeImageIndex] || galleryImages[0] || null;

    const handleCopyIni = async () => {
        if (!mod.scriptPreview?.iniConfig) return;
        try {
            await navigator.clipboard.writeText(mod.scriptPreview.iniConfig);
            setCopiedIni(true);
            window.setTimeout(() => setCopiedIni(false), 1800);
        } catch {
            setCopiedIni(false);
        }
    };

    return (
        <>
            <Head title={`${mod.title} - Maitri Modding`} />

            <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex flex-col">
                <SiteHeader currentPage="catalog" />

                <main className="flex-1 mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
                    <nav aria-label="Breadcrumb" className="text-xs text-[#b8b5ad] flex flex-wrap items-center gap-2">
                        <Link href="/" className="hover:text-[#f3f2ee] py-1">
                            Beranda
                        </Link>
                        <span aria-hidden="true">/</span>
                        <Link href="/catalog" className="hover:text-[#f3f2ee] py-1">
                            Katalog
                        </Link>
                        <span aria-hidden="true">/</span>
                        <span className="text-[#f3f2ee]">{mod.title}</span>
                    </nav>

                    <div className="mt-5 pb-6 border-b border-[#252830] flex flex-col md:flex-row md:items-end justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="rounded bg-[#e87a24]/15 px-2.5 py-1 font-semibold text-[#e87a24] border border-[#e87a24]/30">
                                    {mod.category}
                                </span>
                                <span className="text-[#b8b5ad]">{mod.targetModel}</span>
                                <span className="text-[#323642]" aria-hidden="true">/</span>
                                <span className="text-[#b8b5ad]">Versi {mod.version}</span>
                            </div>
                            <h1 className="mt-3 text-2xl sm:text-4xl font-semibold tracking-tight text-[#f3f2ee]">
                                {mod.title}
                            </h1>
                        </div>

                        <Link
                            href="/catalog"
                            className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#181a1f] self-start md:self-auto"
                        >
                            Kembali ke Katalog
                        </Link>
                    </div>

                    <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                        <div className="lg:col-span-8 space-y-8">
                            <section aria-label="Preview mod" className="rounded-xl border border-[#2d313a] bg-[#181a1f] overflow-hidden">
                                <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[#252830] bg-[#14161a]">
                                    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Mode preview">
                                        {mod.has3D && (
                                            <button
                                                type="button"
                                                role="tab"
                                                aria-selected={stageTab === '3d'}
                                                onClick={() => setStageTab('3d')}
                                                className={`min-h-[44px] px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                                                    stageTab === '3d'
                                                        ? 'bg-[#e87a24] text-[#111214]'
                                                        : 'bg-[#22252c] text-[#f3f2ee] hover:bg-[#2c303a]'
                                                }`}
                                            >
                                                Preview 3D
                                            </button>
                                        )}
                                        <button
                                            type="button"
                                            role="tab"
                                            aria-selected={stageTab === 'gallery'}
                                            onClick={() => setStageTab('gallery')}
                                            className={`min-h-[44px] px-4 py-2 rounded-md text-xs font-semibold transition-colors ${
                                                stageTab === 'gallery'
                                                    ? 'bg-[#e87a24] text-[#111214]'
                                                    : 'bg-[#22252c] text-[#f3f2ee] hover:bg-[#2c303a]'
                                            }`}
                                        >
                                            Foto In-Game ({galleryImages.length}/{MAX_GALLERY_IMAGES})
                                        </button>
                                    </div>

                                    <span className="text-xs text-[#b8b5ad]">
                                        Maksimal {MAX_GALLERY_IMAGES} gambar preview
                                    </span>
                                </div>

                                {stageTab === '3d' && mod.has3D ? (
                                    <ModPreview3D
                                        previewPreset={mod.previewPreset}
                                        dffUrl={mod.dffUrl}
                                        txdUrl={mod.txdUrl}
                                    />
                                ) : (
                                    <div className="p-4 space-y-4">
                                        {activeImage ? (
                                            <div className="relative aspect-video rounded-lg overflow-hidden border border-[#252830] bg-[#111214]">
                                                <img
                                                    src={activeImage.src}
                                                    alt={activeImage.alt}
                                                    width={800}
                                                    height={450}
                                                    fetchPriority="high"
                                                    className="w-full h-full object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="aspect-video rounded-lg border border-[#252830] bg-[#111214] flex items-center justify-center p-6 text-sm text-[#b8b5ad]">
                                                Belum ada screenshot in-game yang diunggah.
                                            </div>
                                        )}

                                        <div className="grid grid-cols-5 gap-2.5" role="group" aria-label="Pilih gambar preview in-game">
                                            {Array.from({ length: MAX_GALLERY_IMAGES }).map((_, idx) => {
                                                const item = galleryImages[idx];
                                                const isActive = idx === activeImageIndex && Boolean(item);
                                                if (!item) {
                                                    return (
                                                        <div
                                                            key={`empty-slot-${idx}`}
                                                            className="aspect-video rounded-md border border-dashed border-[#2d313a] bg-[#111214]/60 flex items-center justify-center text-[11px] text-[#706e68]"
                                                        >
                                                            Slot {idx + 1}
                                                        </div>
                                                    );
                                                }
                                                return (
                                                    <button
                                                        key={`thumb-${idx}`}
                                                        type="button"
                                                        onClick={() => setActiveImageIndex(idx)}
                                                        aria-pressed={isActive}
                                                        aria-label={`Lihat gambar ${idx + 1}`}
                                                        className={`aspect-video rounded-md overflow-hidden border transition-all ${
                                                            isActive
                                                                ? 'border-[#e87a24] ring-2 ring-[#e87a24]/40'
                                                                : 'border-[#2d313a] opacity-75 hover:opacity-100'
                                                        }`}
                                                    >
                                                        <img
                                                            src={item.src}
                                                            alt={item.alt}
                                                            width={160}
                                                            height={90}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </section>

                            {!mod.has3D && mod.scriptPreview && (
                                <section className="rounded-xl border border-[#252830] bg-[#181a1f] p-6">
                                    <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#252830]">
                                        <div>
                                            <span className="text-xs font-medium text-[#e87a24]">
                                                Konfigurasi Skrip / Plugin
                                            </span>
                                            <h2 className="mt-1 text-base font-semibold text-[#f3f2ee]">
                                                {mod.scriptPreview.entryFile}
                                            </h2>
                                        </div>
                                        {mod.scriptPreview.iniConfig && (
                                            <button
                                                type="button"
                                                onClick={handleCopyIni}
                                                className="min-h-[44px] px-3 py-2 rounded-md border border-[#323642] text-xs font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                                            >
                                                {copiedIni ? 'Tersalin' : 'Salin Konfigurasi'}
                                            </button>
                                        )}
                                    </div>

                                    <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                                        <div className="rounded-lg border border-[#252830] bg-[#111214] p-3.5">
                                            <dt className="text-[#b8b5ad]">Kebutuhan Runtime</dt>
                                            <dd className="mt-1 font-medium text-[#f3f2ee]">
                                                {mod.scriptPreview.runtime}
                                            </dd>
                                        </div>
                                        <div className="rounded-lg border border-[#252830] bg-[#111214] p-3.5">
                                            <dt className="text-[#b8b5ad]">Kontrol / Aktivasi</dt>
                                            <dd className="mt-1 font-medium text-[#f3f2ee]">
                                                {mod.scriptPreview.hotkey}
                                            </dd>
                                        </div>
                                    </dl>

                                    {mod.scriptPreview.iniConfig && (
                                        <pre className="mt-4 overflow-x-auto rounded-lg border border-[#252830] bg-[#111214] p-4 text-xs text-[#f3f2ee] leading-relaxed">
                                            <code>{mod.scriptPreview.iniConfig}</code>
                                        </pre>
                                    )}
                                </section>
                            )}

                            <section className="rounded-xl border border-[#252830] bg-[#181a1f] p-6 space-y-6">
                                <div>
                                    <h2 className="text-lg font-semibold text-[#f3f2ee]">
                                        Tentang Mod Ini
                                    </h2>
                                    <p className="mt-2 text-sm leading-relaxed text-[#b8b5ad]">
                                        {mod.details}
                                    </p>
                                </div>

                                <div className="pt-5 border-t border-[#252830]">
                                    <h2 className="text-lg font-semibold text-[#f3f2ee]">
                                        Catatan Pemasangan
                                    </h2>
                                    <ol className="mt-3 space-y-2 text-sm text-[#b8b5ad] list-decimal list-inside">
                                        {mod.installNotes.map((note) => (
                                            <li key={note}>{note}</li>
                                        ))}
                                    </ol>
                                </div>
                            </section>
                        </div>

                        <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
                            <div className="rounded-xl border border-[#2d313a] bg-[#181a1f] p-6">
                                <h2 className="text-base font-semibold text-[#f3f2ee]">
                                    Informasi Paket Mod
                                </h2>

                                <dl className="mt-4 divide-y divide-[#252830] border-y border-[#252830] text-sm">
                                    <div className="py-3 flex justify-between gap-4">
                                        <dt className="text-[#b8b5ad]">Target / Slot</dt>
                                        <dd className="text-[#f3f2ee] font-medium text-right">{mod.targetModel}</dd>
                                    </div>
                                    <div className="py-3 flex justify-between gap-4">
                                        <dt className="text-[#b8b5ad]">Format File</dt>
                                        <dd className="text-[#f3f2ee] text-right">{mod.formats}</dd>
                                    </div>
                                    <div className="py-3 flex justify-between gap-4">
                                        <dt className="text-[#b8b5ad]">Kompatibilitas</dt>
                                        <dd className="text-[#f3f2ee] text-right">{mod.compatibility}</dd>
                                    </div>
                                    <div className="py-3 flex justify-between gap-4">
                                        <dt className="text-[#b8b5ad]">Versi</dt>
                                        <dd className="text-[#f3f2ee] text-right">{mod.version}</dd>
                                    </div>
                                    <div className="py-3 flex justify-between gap-4">
                                        <dt className="text-[#b8b5ad]">Ukuran Paket</dt>
                                        <dd className="text-[#f3f2ee] text-right">{mod.fileSize}</dd>
                                    </div>
                                    <div className="py-3 flex justify-between gap-4">
                                        <dt className="text-[#b8b5ad]">Metode Pasang</dt>
                                        <dd className="text-[#f3f2ee] text-right">{mod.installMethod}</dd>
                                    </div>
                                </dl>

                                <div className="mt-6 space-y-3">
                                    {mod.downloadUrl ? (
                                        <a
                                            href={mod.downloadUrl}
                                            className="min-h-[44px] w-full inline-flex items-center justify-center rounded-md bg-[#e87a24] px-5 py-2.5 text-sm font-semibold text-[#111214] hover:bg-[#f28c38]"
                                        >
                                            Unduh Paket ({mod.fileSize})
                                        </a>
                                    ) : (
                                        <>
                                            <button
                                                type="button"
                                                disabled
                                                className="min-h-[44px] w-full rounded-md bg-[#252830] px-5 py-2.5 text-sm font-semibold text-[#b8b5ad]"
                                            >
                                                Unduh Paket [BELUM DIUNGGAH]
                                            </button>
                                            <p className="text-xs text-[#b8b5ad]">
                                                Unggah file paket mod melalui Dashboard Admin agar tombol unduh aktif.
                                            </p>
                                        </>
                                    )}
                                </div>
                            </div>

                            {discordUrl && (
                                <div className="rounded-xl border border-[#252830] bg-[#181a1f] p-5 space-y-3">
                                    <h2 className="text-sm font-semibold text-[#f3f2ee]">
                                        Butuh Bantuan Pasang atau Request Mod?
                                    </h2>
                                    <p className="text-xs leading-relaxed text-[#b8b5ad]">
                                        Gabung ke Discord Maitri Modding untuk tanya pemasangan dan info rilis mod terbaru.
                                    </p>
                                    <a
                                        href={discordUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="min-h-[44px] w-full inline-flex items-center justify-center rounded-md border border-[#323642] bg-[#111214] px-4 py-2 text-xs font-semibold text-[#f3f2ee] hover:border-[#e87a24] hover:text-[#e87a24] transition-colors"
                                    >
                                        Gabung Discord Maitri Modding
                                    </a>
                                </div>
                            )}
                        </aside>
                    </div>
                </main>

                <footer className="border-t border-[#252830] bg-[#111214] py-8">
                    <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-[#b8b5ad]">
                        <div>
                            <span className="font-semibold text-[#f3f2ee]">Maitri Modding</span>
                            <span className="ml-2">Aset 3D dan pendukung untuk GTA San Andreas & SA-MP.</span>
                        </div>
                        <Link href="/catalog" className="hover:text-[#f3f2ee] transition-colors">
                            Kembali ke Katalog
                        </Link>
                    </div>
                </footer>
            </div>
        </>
    );
}
