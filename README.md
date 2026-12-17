# 🤖 Personal AI Chatbot — Wira Kusuma Phandawa

Asisten virtual berbasis web yang interaktif, ringan, dan responsif. Dibangun menggunakan **HTML, CSS, dan Vanilla JavaScript** serta terintegrasi dengan **Google Gemini API** (`gemini-3.5-flash-lite`) untuk menjawab berbagai pertanyaan secara cerdas dan natural.

🔗 **Live Demo:** [https://wira-kusuma.github.io/chat-bot/](https://wira-kusuma.github.io/chat-bot/)

---

## ✨ Fitur Utama

* **Integrasi AI Sungguhan (Google Gemini):** Mampu menjawab pertanyaan umum, membantu *coding*, matematika, hingga berdiskusi santai secara *real-time*.
* **Persona & Konteks Khusus:** Dilengkapi *System Instruction* agar asisten mengenal profil, keahlian, dan latar belakang pembuatnya.
* **Memori Percakapan (*Context-Aware*):** Menyimpan riwayat obrolan terakhir menggunakan pembatas token (`MAX_HISTORY`) agar percakapan tetap nyambung dan hemat kuota.
* **10 Pertanyaan Cepat (*Quick Suggestions*):** Menu saran interaktif untuk memudahkan pengunjung memulai obrolan secara instan.
* **Arsitektur Aman (*API Proxy*):** Menggunakan *serverless proxy* (Cloudflare Workers) untuk melindungi API Key agar tidak terekspos di sisi klien (GitHub Pages).
* **Desain Responsif:** Tampilan antarmuka bersih yang nyaman diakses baik melalui desktop maupun perangkat mobile.

---

## 🛠️ Teknologi yang Digunakan

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **AI Engine:** Google Gemini API (`gemini-3.5-flash-lite`)
* **Backend Proxy & Security:** Cloudflare Workers
* **Hosting:** GitHub Pages

---

## 🚀 Cara Menjalankan di Lokal

1. **Clone repositori ini:**
   ```bash
   git clone https://github.com
   cd chat-bot
