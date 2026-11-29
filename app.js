'use strict';
const $ = id => document.getElementById(id);
const video = $('video'), canvas = $('canvas'), ctx = canvas.getContext('2d', {willReadFrequently:true});
let stream = null, timer = null, rear = true, destination = null, generation = 0;
function status(message) { $('status').textContent = message; }
function stopCamera() {
  generation++;
  clearTimeout(timer); timer = null;
  if (stream) stream.getTracks().forEach(track => track.stop());
  stream = null; video.srcObject = null;
  $('placeholder').hidden = false; $('stop').disabled = true;
}
function voucherURL(raw) {
  try {
    const url = new URL(raw.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) return null;
    return url;
  } catch { return null; }
}
function accept(raw) {
  const url = voucherURL(raw);
  if (!url) { status('QR ini bukan alamat login HTTP/HTTPS. Gunakan QR voucher Mikhmon.'); return false; }
  destination = url.href; stopCamera();
  $('destination').textContent = url.host;
  $('result').hidden = false;
  status('QR voucher berhasil dibaca. Tekan Buka login Wi-Fi untuk melanjutkan.');
  $('result').scrollIntoView({behavior:'smooth', block:'nearest'});
  return true;
}
function decodeImage(source, width, height) {
  const scale = Math.min(1, 1000 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const code = jsQR(pixels.data, pixels.width, pixels.height, {inversionAttempts:'attemptBoth'});
  return code && code.data;
}
function scan(token) {
  if (token !== generation || !stream) return;
  if (video.readyState >= 2 && video.videoWidth) {
    const code = decodeImage(video, video.videoWidth, video.videoHeight);
    if (code && accept(code)) return;
  }
  timer = setTimeout(() => scan(token), 220);
}
async function startCamera() {
  stopCamera(); destination = null; $('result').hidden = true;
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    status('Kamera memerlukan HTTPS. Buka halaman ini melalui HTTPS di Safari atau Chrome.'); return;
  }
  const token = generation;
  $('start').disabled = true; status('Meminta izin kamera…');
  try {
    const acquired = await navigator.mediaDevices.getUserMedia({audio:false, video:{facingMode:{ideal:rear?'environment':'user'},width:{ideal:1280},height:{ideal:720}}});
    if (token !== generation || document.hidden) { acquired.getTracks().forEach(t=>t.stop()); return; }
    stream = acquired; video.srcObject = stream; await video.play();
    if (token !== generation) return;
    $('placeholder').hidden = true; $('stop').disabled = false;
    $('camera-label').textContent = rear ? 'KAMERA BELAKANG' : 'KAMERA DEPAN';
    status('Arahkan kamera ke QR voucher.'); scan(token);
  } catch (error) {
    if (token !== generation) return;
    stopCamera();
    const messages = {NotAllowedError:'Izin kamera ditolak. Izinkan kamera di pengaturan situs, lalu coba lagi.',NotFoundError:'Kamera tidak ditemukan. Anda dapat memilih foto QR voucher.',NotReadableError:'Kamera sedang digunakan aplikasi lain. Tutup aplikasi tersebut lalu coba lagi.'};
    status(messages[error.name] || 'Kamera gagal dibuka. Coba Safari/Chrome atau pilih foto QR voucher.');
  } finally { $('start').disabled = false; }
}
$('start').onclick = startCamera;
$('switch').onclick = () => { rear = !rear; startCamera(); };
$('stop').onclick = () => { stopCamera(); status('Kamera dihentikan. Tekan Mulai kamera untuk melanjutkan.'); };
$('again').onclick = startCamera;
$('open').onclick = () => { if (destination) window.location.assign(destination); };
$('photo').onchange = async event => {
  const file = event.target.files[0]; if (!file) return;
  stopCamera(); destination = null; $('result').hidden = true;
  if (file.size > 20 * 1024 * 1024) { status('Foto terlalu besar. Pilih gambar kurang dari 20 MB.'); event.target.value=''; return; }
  status('Membaca QR dari foto…');
  const image = new Image(), objectURL = URL.createObjectURL(file);
  try {
    await new Promise((resolve,reject)=>{ image.onload=resolve; image.onerror=reject; image.src=objectURL; });
    const raw = decodeImage(image, image.naturalWidth, image.naturalHeight);
    if (!raw) status('QR belum terbaca. Pilih foto yang lebih jelas dan tidak terpotong.');
    else accept(raw);
  } catch { status('Foto tidak dapat dibaca. Coba gambar JPG atau PNG.'); }
  finally { URL.revokeObjectURL(objectURL); event.target.value=''; }
};
document.addEventListener('visibilitychange',()=>{ if(document.hidden){stopCamera();status('Kamera dijeda. Tekan Mulai kamera untuk melanjutkan.');} });
window.addEventListener('pagehide',stopCamera);
$('stop').disabled = true;
