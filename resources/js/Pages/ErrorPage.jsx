import { Head, Link } from '@inertiajs/react';

const ERROR_COPY = {
    403: {
        title: 'Akses Ditolak',
        description: 'Anda tidak memiliki izin untuk membuka halaman ini.',
    },
    404: {
        title: 'Halaman Tidak Ditemukan',
        description: 'Halaman atau mod yang Anda cari tidak tersedia atau sudah dipindahkan.',
    },
    413: {
        title: 'Ukuran File Terlalu Besar',
        description: 'Total ukuran file yang diunggah melebihi batas maksimal server. Kurangi ukuran file atau unggah secara bertahap.',
    },
    419: {
        title: 'Sesi Kedaluwarsa',
        description: 'Sesi formulir Anda telah berakhir. Silakan muat ulang halaman dan coba lagi.',
    },
    500: {
        title: 'Kesalahan Server',
        description: 'Terjadi kendala pada server saat memproses permintaan Anda.',
    },
    503: {
        title: 'Layanan Sedang Maintenance',
        description: 'Web sedang dalam pemeliharaan sementara. Silakan kembali beberapa saat lagi.',
    },
};

export default function ErrorPage({ status = 404 }) {
    const info = ERROR_COPY[status] || {
        title: 'Terjadi Kesalahan',
        description: 'Permintaan tidak dapat diproses saat ini.',
    };

    return (
        <>
            <Head title={`${status} - ${info.title} | Maitri Modding`} />

            <div className="min-h-screen bg-[#111214] text-[#f3f2ee] flex items-center justify-center p-6">
                <div className="max-w-lg w-full rounded-xl border border-[#2d313a] bg-[#181a1f] p-8 text-center shadow-2xl">
                    <div className="inline-flex items-center justify-center rounded-md border border-[#e87a24]/40 bg-[#e87a24]/15 px-3 py-1 text-xs font-semibold text-[#e87a24] tabular-nums">
                        ERROR {status}
                    </div>

                    <h1 className="mt-4 text-2xl sm:text-3xl font-semibold tracking-tight text-[#f3f2ee]">
                        {info.title}
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-[#b8b5ad]">
                        {info.description}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                        <Link
                            href="/"
                            className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md bg-[#e87a24] text-[#111214] text-sm font-semibold hover:bg-[#f28c38]"
                        >
                            Kembali ke Beranda
                        </Link>
                        <Link
                            href="/catalog"
                            className="min-h-[44px] inline-flex items-center px-5 py-2.5 rounded-md border border-[#323642] text-sm font-medium text-[#f3f2ee] hover:bg-[#22252c]"
                        >
                            Buka Katalog Mod
                        </Link>
                    </div>
                </div>
            </div>
        </>
    );
}
