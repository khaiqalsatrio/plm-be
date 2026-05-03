# Dokumentasi Integrasi WebSocket: Real-Time Chat

Dokumen ini ditujukan bagi tim Frontend (FE) untuk mengintegrasikan fitur obrolan waktu-nyata (*real-time chat*) pada modul komentar assessment menggunakan **Socket.IO**.

## 1. Informasi Koneksi

- **Base URL:** `http://localhost:3000` (Sesuaikan dengan URL API)
- **Namespace:** `/comments`
- **Full WebSocket URL:** `ws://localhost:3000/comments`

### Autentikasi (Handshake)
Frontend **WAJIB** menyertakan Token JWT yang valid saat melakukan koneksi awal. Jika token tidak ada atau tidak valid, koneksi akan diputus secara otomatis oleh server.

Kirim token melalui objek `auth` saat inisialisasi:

```javascript
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/comments', {
  auth: {
    token: 'ISI_DENGAN_TOKEN_JWT_DARI_LOCAL_STORAGE'
  }
});
```

---

## 2. Event Sisi Klien (Emit)

Berikut adalah sinyal-sinyal yang bisa dikirimkan dari Frontend ke Backend.

### `join_assessment`
Digunakan untuk masuk ke dalam "ruangan" obrolan berdasarkan ID Assessment. Anda harus melakukan *emit* ini segera setelah koneksi berhasil tersambung.

- **Payload:** `string` (Assessment ID - UUID)
- **Contoh:**
  ```javascript
  socket.emit('join_assessment', 'a1b2c3d4-e5f6-7890-abcd-1234567890ab');
  ```

### `send_comment`
Digunakan untuk mengirim pesan baru. Pesan ini akan disimpan ke database dan disiarkan ke semua pengguna lain di ruangan yang sama.

- **Payload (Object):**
  | Key | Type | Description | Required |
  | :--- | :--- | :--- | :--- |
  | `assessmentId` | `string` | ID dari Assessment terkait | Ya |
  | `text` | `string` | Isi pesan chat | Ya |
  | `parentId` | `string` | ID komentar orang lain jika ingin melakukan 'Reply' | Tidak |

- **Contoh:**
  ```javascript
  socket.emit('send_comment', {
    assessmentId: 'a1b2c3d4-e5f6-7890-abcd-1234567890ab',
    text: 'Mohon direview bagian teknisnya ya pak.',
    parentId: null // Isi jika ingin reply
  });
  ```

---

## 3. Event Sisi Server (Listen)

Berikut adalah sinyal-sinyal yang akan diterima oleh Frontend dari Backend.

### `new_comment`
Akan terpancing secara otomatis setiap kali ada pesan baru (termasuk pesan yang dikirim oleh Anda sendiri) di dalam assessment yang sedang dibuka.

- **Data Response:**
  ```json
  {
    "id": "uuid-komentar-baru",
    "assessment_id": "uuid-assessment",
    "comment_text": "Isi pesannya",
    "parent_comment_id": null,
    "created_at": "2024-03-20T10:00:00Z",
    "user": {
      "id": "uuid-pengirim",
      "name": "Nama Pengirim",
      "role": "reviewer"
    }
  }
  ```

- **Contoh Listen di React:**
  ```javascript
  socket.on('new_comment', (data) => {
    // Update state daftar komentar di UI
    setComments((prev) => [...prev, data]);
  });
  ```

### `error`
Diterima jika terjadi kesalahan validasi atau masalah teknis di server.

- **Data Response:** `{ "message": "Pesan error" }`

---

## 4. Checklist Integrasi Frontend

1. [ ] Install library: `npm install socket.io-client`
2. [ ] Inisialisasi socket di halaman Detail Assessment.
3. [ ] Pastikan Token JWT dikirim di objek `auth`.
4. [ ] Lakukan `emit('join_assessment', id)` saat komponen di-*mount*.
5. [ ] Gunakan `on('new_comment')` untuk menerima data instan.
6. [ ] **Penting:** Lakukan `socket.disconnect()` saat komponen di-*unmount* (bersih-bersih) agar tidak terjadi kebocoran memori.

---

## 5. Tips Debugging
Gunakan **Postman** (fitur WebSocket Request) atau Chrome Extension seperti **Simple WebSocket Client** untuk mengetes koneksi jika UI belum siap. Pilih tipe request **Socket.io** saat mencoba.
