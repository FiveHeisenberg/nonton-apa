# Nonton Apa?

<div align="center">
  <h3>Movie roulette untuk menjawab pertanyaan: “Mau nonton apa?”</h3>
  <p>Aplikasi web interaktif untuk memilih film secara acak, melihat detail film, dan membuka trailer dari TMDB.</p>

  <p>
    <a href="https://your-screenshot-link.example/landing">Screenshot Landing Page</a>
    ·
    <a href="https://your-screenshot-link.example/rolling">Screenshot Movie Rolling</a>
    ·
    <a href="https://your-screenshot-link.example/trailer">Screenshot Trailer Modal</a>
  </p>
</div>

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Fitur](#fitur)
- [Teknologi](#teknologi)
- [Arsitektur](#arsitektur)
- [Alur Data](#alur-data)
- [Struktur Folder](#struktur-folder)
- [Persiapan](#persiapan)
- [Environment Variables](#environment-variables)
- [Menjalankan Proyek](#menjalankan-proyek)
- [API](#api)
- [Database](#database)
- [Deployment ke Vercel](#deployment-ke-vercel)
- [Pengembangan Lanjutan](#pengembangan-lanjutan)

## Tentang Proyek

**Nonton Apa?** adalah aplikasi movie roulette berbasis Next.js. Pengguna dapat memulai proses rolling film, melihat kumpulan kandidat film dari TMDB, mendapatkan satu film pilihan, membaca informasi film, dan menonton trailer yang tersedia.

Aplikasi menggunakan server-side API route untuk menjaga `TMDB_API_KEY` tetap berada di server. Browser hanya memanggil endpoint internal seperti `/api/movie` dan `/api/trailer`.

## Fitur

- Landing page dengan visual bertema sinema.
- Movie rolling dengan animasi pergantian film.
- Pengambilan beberapa kandidat film populer secara acak dari TMDB.
- Detail film: judul, poster, rating, tanggal rilis, genre, durasi, dan informasi terkait.
- Trailer modal dengan fallback pencarian video berbahasa umum jika trailer `en-US` tidak tersedia.
- Loading state, error state, dan pembatalan request lama agar hasil rolling tidak saling menimpa.
- Responsive styling berbasis Tailwind CSS.
- Font lokal `Grime Slime` untuk identitas visual aplikasi.

## Teknologi

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js `16.5.3` |
| UI | React `19.3.1` |
| Styling | Tailwind CSS `4.3.3` |
| Build CSS | `@tailwindcss/turbopack` |
| Data film | TMDB API |
| Trailer | TMDB Videos API + YouTube embed |
| Deployment | Vercel |

## Arsitektur

```text
Browser
  │
  ├── /api/movie?count=12
  │       └── TMDB Discover Movie API
  │             └── TMDB Movie Detail API
  │
  └── /api/trailer?id=<movieId>
          └── TMDB Movie Videos API
                └── YouTube embed URL
```

### Frontend

- `src/app/page.js` mengatur state utama, proses rolling, detail film, dan trailer.
- `src/app/landing.js` berisi tampilan landing page.
- `src/app/trailer-modal.js` berisi modal trailer reusable.
- `src/app/globals.css` berisi token warna, font, dan animasi global.

### Backend

- `src/app/api/movie/route.js` mengambil film populer secara acak dari TMDB.
- `src/app/api/trailer/route.js` mengambil video trailer dan memilih trailer YouTube terbaik.

API key hanya digunakan di server melalui `process.env.TMDB_API_KEY`; jangan menaruh key pada kode client atau variable `NEXT_PUBLIC_*`.

## Alur Data

### Movie Rolling

1. Pengguna menekan tombol rolling.
2. Frontend meminta `/api/movie?count=12`.
3. Backend memilih halaman acak dari endpoint Discover TMDB.
4. Film tanpa poster disaring.
5. Maksimal 12 film kandidat diambil detailnya secara paralel.
6. Frontend menjalankan animasi rolling dari daftar kandidat.
7. Film terakhir ditampilkan sebagai hasil pilihan.

### Trailer

1. Pengguna membuka trailer dari film terpilih.
2. Frontend meminta `/api/trailer?id=<movieId>`.
3. Backend meminta video TMDB dengan bahasa `en-US`.
4. Jika tidak ada trailer, backend mencoba kembali tanpa parameter bahasa.
5. Trailer YouTube resmi diprioritaskan, lalu trailer biasa, lalu teaser.
6. Frontend menampilkan `embedUrl` di `TrailerModal`.

## Struktur Folder

```text
nonton-apa/
├── public/
│   └── font/
│       └── GrimeSlime-Regular.ttf
├── src/
│   └── app/
│       ├── api/
│       │   ├── movie/
│       │   │   └── route.js
│       │   └── trailer/
│       │       └── route.js
│       ├── globals.css
│       ├── landing.js
│       ├── layout.js
│       ├── page.js
│       └── trailer-modal.js
├── .env.local
├── next.config.mjs
├── package.json
└── README.md
```

## Persiapan

### Prasyarat

- Node.js 20 atau lebih baru.
- npm.
- TMDB API key.

### Instalasi

```bash
git clone <repository-url>
cd nonton-apa
npm install
```

## Environment Variables

Buat file `.env.local` di root proyek:

```env
TMDB_API_KEY=your_tmdb_api_key
```

`.env.local` sudah di-ignore oleh Git. Jangan commit API key ke repository.

## Menjalankan Proyek

### Development

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

### Akses dari device satu jaringan

Jalankan server dengan host terbuka:

```bash
npm run dev -- -H 0.0.0.0
```

Akses menggunakan IP LAN komputer yang menjalankan server:

```text
http://<IP-LAN-KOMPUTER>:3000
```

Jika Windows Firewall memblokir koneksi, izinkan inbound TCP port `3000` untuk Node.js.

### Production lokal

```bash
npm run build
npm run start
```

## API

### `GET /api/movie`

Mengambil satu film acak.

```text
GET /api/movie
```

Response berupa object detail film TMDB.

### `GET /api/movie?count=12`

Mengambil kandidat film untuk proses rolling. Nilai `count` dibatasi maksimal 20.

```json
{
  "movies": [
    {
      "id": 123,
      "title": "Movie Title",
      "poster_path": "/poster.jpg"
    }
  ]
}
```

### `GET /api/trailer?id=<movieId>`

Mengambil trailer terbaik untuk film tertentu.

```json
{
  "key": "youtube-video-key",
  "name": "Official Trailer",
  "type": "Trailer",
  "site": "YouTube",
  "embedUrl": "https://www.youtube-nocookie.com/embed/youtube-video-key?autoplay=1&rel=0"
}
```

## Lisensi

Proyek ini dibuat untuk kebutuhan pembelajaran dan pengembangan aplikasi movie discovery. Pastikan penggunaan data dan logo pihak ketiga mengikuti ketentuan masing-masing layanan.

Data film disediakan oleh [TMDB](https://www.themoviedb.org/). Proyek ini tidak didukung atau disertifikasi oleh TMDB.
