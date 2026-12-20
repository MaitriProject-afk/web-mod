import { Head, Link } from '@inertiajs/react';

export default function Maintenance({
    title = 'Maitri Modding Sedang Maintenance',
    message = 'Kami sedang memperbarui katalog mod dan aset 3D. Silakan kembali beberapa saat lagi.',
    eta = '',
    discordUrl = '',
}) {
    return (
        <>
            <Head title={`${title} | Maitri Modding`} />

            <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex items-center justify-center p-6">
                <div className="max-w-lg w-full rounded-xl border border-[#2d313a] bg-[#181a1f] p-8 shadow-2xl">
                    <div className="flex items-center justify-between gap-4 pb-5 border-b border-[#252830]">
                        <span className="text-lg font-semibold tracking-tight text-[#f3f2ee]">
                            Maitri <span className="text-[#e87a24]">Modding</span>
                        </span>
                        <span className="rounded bg-[#e87a24]/15 px-2.5 py-1 text-xs font-semibold text-[#e87a24] border border-[#e87a24]/30">
                            Mode Maintenance (503)
                        </span>
                    </div>

                    <h1 className="mt-6 text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                        {title}
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-[#b8b5ad]">
                        {message}
                    </p>

                    {eta && (
                        <div className="mt-5 rounded-lg border border-[#252830] bg-[#111214] px-4 py-3 text-xs text-[#f3f2ee]">
                            Perkiraan aktif kembali: <span className="font-semibold text-[#e87a24]">{eta}</span>
                        </div>
                    )}

                    <div className="mt-6 pt-5 border-t border-[#252830] flex flex-wrap items-center justify-between gap-3 text-xs text-[#b8b5ad]">
                        {discordUrl ? (
                            <a
                                href={discordUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[#e87a24] hover:underline underline-offset-4 font-medium"
                            >
                                Pantau Update di Discord
                            </a>
                        ) : (
                            <span>Akses publik ditutup sementara</span>
                        )}
                        <Link href="/admin/login" className="text-[#f3f2ee] hover:text-[#e87a24] underline underline-offset-4">
                            Login Admin
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
