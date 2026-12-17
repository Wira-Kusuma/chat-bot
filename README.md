# 🤖 Personal AI Chatbot — Wira Kusuma Phandawa

Asisten virtual berbasis web yang interaktif, ringan, dan responsif. Dibangun menggunakan **HTML, CSS, dan Vanilla JavaScript** serta terintegrasi dengan **Google Gemini API** (`gemini-3.5-flash-lite`) menggunakan arsitektur **BYOK (*Bring Your Own Key*)** agar aman di-hosting secara statis di **GitHub Pages**.

🔗 **Live Demo:** [wira-kusuma.github.io/chat-bot](https://github.io)

---

## ✨ Fitur Utama

* **Integrasi AI Sungguhan (Google Gemini):** Mampu menjawab pertanyaan umum, membantu *coding*, matematika, hingga berdiskusi santai secara *real-time*.
* **Arsitektur Aman BYOK (*Bring Your Own Key*):** Tidak ada API Key yang disimpan di dalam kode sumber repositori. Pengunjung cukup menempelkan API Key Gemini mereka sendiri langsung di kolom chat.
* **Penyimpanan Lokal & Sensor Otomatis:** API Key pengunjung disimpan secara lokal di browser (`localStorage`), disamarkan secara visual di dalam gelembung chat (`AQ.Ab8••••••`), dan dapat dihapus kapan saja dengan mengetik `reset key`.
* **Persona & Konteks Khusus:** Dilengkapi *System Instruction* agar asisten mengenal profil, keahlian, dan latar belakang pembuatnya.
* **Memori Percakapan (*Context-Aware*):** Menyimpan riwayat obrolan terakhir dengan pembatas otomatis (`MAX_HISTORY = 10`) agar percakapan tetap nyambung dan hemat kuota token.
* **10 Pertanyaan Cepat (*Quick Suggestions*):** Menu saran interaktif yang tetap dapat digunakan secara instan bahkan sebelum memasukkan API Key.

---

## 🛠️ Teknologi yang Digunakan

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **AI Engine:** Google Gemini API (`gemini-3.5-flash-lite`)
* **Storage & Security:** Browser `localStorage` + BYOK Pattern
* **Hosting:** GitHub Pages

---

## 🔑 Cara Mendapatkan Gemini API Key (Gratis)

Sebelum menggunakan mode AI penuh, kamu memerlukan API Key dari Google AI Studio (gratis tanpa kartu kredit):

1. Buka halaman **[Google AI Studio API Keys](https://google.com)** dan masuk (*sign in*) menggunakan akun Google-mu.
2. Klik tombol **Create API key** di pojok kanan atas.
3. Pilih proyek yang tersedia (atau buat proyek baru jika diminta), lalu klik **Create API key in existing project**.
4. Klik tombol **Copy** untuk menyalin kunci yang muncul (biasanya diawali dengan `AQ.` atau `AIza`).

> **⚠️ Penting:** Jaga kerahasiaan API Key milikmu dan jangan pernah mempublikasikannya di repositori publik agar kuota gratismu tetap aman.

---

## 🚀 Cara Menggunakan (Live Demo)

1. Buka halaman **[Live Demo](https://github.io)**.
2. **Mode Instan (Tanpa API Key):** Klik ikon menu di pojok kiri atas untuk mencoba 10 pertanyaan cepat seputar pembuat chatbot.
3. **Mode AI Penuh:**
   * Tempelkan (*paste*) **Gemini API Key** yang sudah kamu salin langsung ke kolom chat dan tekan **Send / Enter**.
   * API Key akan otomatis disensor di layar dan tersimpan aman di browser-mu.
   * Mulai mengobrol tentang topik apa saja!
   * Ketik `reset key` kapan saja jika ingin menghapus atau mengganti API Key dari browser.

---

## 💻 Cara Menjalankan di Lokal

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com
   cd chat-bot
