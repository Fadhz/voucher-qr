# NET.LINK — Scanner QR Voucher

Halaman statis untuk memindai QR voucher Mikhmon di browser ponsel. Kamera belakang/depan dan unggah foto, tanpa backend, analytics, CDN, atau penyimpanan voucher. Pustaka jsQR 1.4.0 disertakan lokal dengan lisensi MIT.

## GitHub Pages

Unggah seluruh isi folder ini ke repository public `voucher-qr`. Aktifkan Settings → Pages → Deploy from a branch → main → /(root). Halaman tersedia di `https://fadhz.github.io/voucher-qr/`. Gunakan HTTPS dan izinkan kamera.

## Penggunaan

1. Sambungkan ponsel ke Wi-Fi hotspot.
2. Buka scanner di Safari/Chrome, izinkan kamera atau pilih foto voucher.
3. Pindai QR voucher yang berisi URL login lengkap.
4. Periksa host tujuan, tekan Buka login Wi-Fi.

Alamat HTTP/HTTPS diterima; javascript:, data:, URL relatif, dan URL dengan userinfo ditolak. Isi QR dan query username/password tidak ditampilkan dan tidak disimpan. Tombol login berpindah langsung ke URL voucher tanpa fetch/XHR, sehingga scanner tidak memerlukan CORS pada MikroTik. QR yang hanya berisi kode voucher tanpa URL belum didukung.

## MikroTik sebelum login

Izinkan host scanner `fadhz.github.io` melalui Walled Garden HTTPS sebelum pengguna login. Tes menggunakan perangkat yang belum diautentikasi, tanpa data seluler. File HTML, CSS, JS dan library semuanya satu host. Konfigurasi sertifikat/HTTPS halaman login MikroTik terpisah dari HTTPS scanner. Scan QR dari voucher yang sudah ada: tidak perlu mengubah isi QR.

## Verifikasi

Pemeriksaan sintaks JavaScript dan unit test parser URL dilakukan lokal. Kamera nyata, QR voucher cetak dan Walled Garden harus diuji pada ponsel di hotspot yang sebenarnya. Scanner tidak menyimpan kata sandi admin Mikhmon atau RouterOS.
