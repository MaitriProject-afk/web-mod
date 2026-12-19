<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        @php
            $metaTitle = $meta['title'] ?? config('app.name', 'Maitri Modding');
            $metaDescription = $meta['description'] ?? 'Katalog mod 3D, CLEO, dan ASI untuk GTA San Andreas & SA-MP dari Maitri Modding.';
            $metaImage = $meta['image'] ?? url('/images/placeholders/vehicle-preview.svg');
            $metaUrl = $meta['url'] ?? url()->current();
        @endphp
        <title inertia>{{ $metaTitle }}</title>
        <meta name="description" content="{{ $metaDescription }}" />

        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="Maitri Modding" />
        <meta property="og:title" content="{{ $metaTitle }}" />
        <meta property="og:description" content="{{ $metaDescription }}" />
        <meta property="og:image" content="{{ $metaImage }}" />
        <meta property="og:url" content="{{ $metaUrl }}" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="{{ $metaTitle }}" />
        <meta name="twitter:description" content="{{ $metaDescription }}" />
        <meta name="twitter:image" content="{{ $metaImage }}" />

        @fonts
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased bg-[#111214] text-[#f3f2ee]">
        @inertia
    </body>
</html>
