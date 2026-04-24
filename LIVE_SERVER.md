# Run with Live Server

Project ini pakai Vite + React + TSX, jadi source `src/*.tsx` tidak bisa langsung dijalankan oleh Live Server.

## Cara pakai

1. Build dulu project:
   - `npm install`
   - `npm run build`
2. Di VS Code/Cursor, klik **Go Live**.
3. Karena setting sudah diatur, Live Server akan serve folder `dist`.

## Catatan

- Jika ada perubahan kode, jalankan `npm run build` lagi agar `dist` ter-update.
- Tombol `Unduh NovelKita` tetap bisa jalan di hosting statis karena fallback ke `/downloads/NovelKita.zip`.
