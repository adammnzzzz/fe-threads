# Threads Clone API Documentation 🚀

Selamat datang di dokumentasi API Threads Clone. Dokumentasi ini disusun khusus untuk membantu tim Frontend (FE) mengintegrasikan fitur-fitur sosial media dengan mudah dan efisien.

---

## 📌 Informasi Umum
- **Base URL**: `https://<your-ngrok-id>.ngrok-free.app` (Dapatkan link terbaru dari tim Backend)
- **Socket.io Endpoint**: `https://<your-ngrok-id>.ngrok-free.app`
- **Format Data**: JSON (kecuali untuk upload file menggunakan `multipart/form-data`)
- **Autentikasi**: JWT (JSON Web Token) via Header `Authorization: Bearer <token>`

> [!IMPORTANT]
> Karena kita menggunakan **Ngrok** untuk development, pastikan Anda memperbarui `BASE_URL` di aplikasi Frontend setiap kali tim Backend menyalakan ulang server mereka di terminal.

---

## 🔐 Autentikasi (`/api/auth`)

### 1. Register User
- **Endpoint**: `POST /api/auth/register`
- **Body**:
    ```json
    {
      "username": "adams",
      "email": "adams@example.com",
      "password": "yourpassword"
    }
    ```
- **Response**: `201 Created`

### 2. Login User
- **Endpoint**: `POST /api/auth/login`
- **Body**:
    ```json
    {
      "email": "adams@example.com",
      "password": "yourpassword"
    }
    ```
- **Response**: `200 OK` (dengan JWT Token)

---

## 👤 User Management (`/api/users`)

### 1. Get Logged-in User (Me)
- **Endpoint**: `GET /api/users/me`
- **Header**: `Authorization: Bearer <token>`

### 2. Update Profile
- **Endpoint**: `PATCH /api/users/update`
- **Content-Type**: `multipart/form-data`
- **Body**:
    - `bio` (string)
    - `avatar` (file - image)
- **Header**: `Authorization: Bearer <token>`

### 3. Search Users
- **Endpoint**: `GET /api/users/search?query=keyword`
- **Header**: `Authorization: Bearer <token>`

---

## 🧵 Thread System (`/api/threads`)

### 1. Get Feeds (Main Timeline)
- **Endpoint**: `GET /api/threads`
- **Query Params**:
    - `page` (number, default: 1)
    - `limit` (number, default: 10)
    - `filter` (string: `all` | `following`)
- **Header**: `Authorization: Bearer <token>` (Wajib untuk filter `following`)

### 2. Create Thread / Post (Support Multiple Images)
- **Endpoint**: `POST /api/threads`
- **Content-Type**: `multipart/form-data`
- **Body**:
    - `content` (string, opsional jika ada gambar/repost)
    - `parentId` (string, untuk reply)
    - `repostId` (string, untuk repost/quote)
    - `images` (file, pilih multiple/array - max 10 file)
- **Header**: `Authorization: Bearer <token>`

### 3. Interaction (Like & Bookmark)
- **Toggle Like**: `POST /api/threads/:id/like`
- **Toggle Bookmark**: `POST /api/threads/:id/bookmark`
- **Get My Bookmarks**: `GET /api/threads/bookmarks`
- **Header**: `Authorization: Bearer <token>`

---

## ⚡ Real-time (Socket.io)

Sistem menggunakan Socket.io untuk notifikasi instan.

### Flow Koneksi:
1. Hubungkan client ke **Ngrok URL**.
2. Kirim event `join` dengan payload `userId` setelah login berhasil.
3. Dengarkan event `newNotification`.

### Contoh Implementasi (React/JS):
```javascript
import { io } from 'socket.io-client';

const socket = io('https://your-ngrok-link.ngrok-free.app');

// Setelah login berhasil
socket.emit('join', user.id);

// Dengarkan notifikasi
socket.on('newNotification', (notification) => {
  alert(`Notifikasi baru: ${notification.message}`);
});
```

---

## 🛠️ Model Data Utama

### Thread Object
```json
{
  "id": "uuid",
  "content": "Isi thread",
  "images": ["https://cloudinary.com/...", "https://..."],
  "user": { "username": "adams", "avatar": "url" },
  "_count": { "replies": 5, "likes": 10 }
}
```

---

**Happy Coding!** Link API terbaru hari ini adalah: **[MASUKKAN LINK NGROK ANDA DI SINI]**
