let send = document.querySelector("#send");
let userInput = document.querySelector("#userInput");
let convers = document.querySelector(".convers");
let keyStatus = document.querySelector("#keyStatus");
let newChatBtn = document.querySelector("#newChatBtn");
let resetKeyBtn = document.querySelector("#resetKeyBtn");
let modelTag = document.querySelector(".model-tag");

// 1. KONFIGURASI MULTI-AI (BYOK)
let API_KEY = localStorage.getItem("ai_api_key") || "";
let AI_PROVIDER = localStorage.getItem("ai_provider") || ""; // "gemini", "groq", atau "openai"

// 2. FUNGSI HITUNG UMUR OTOMATIS (Tanggal Lahir: 25 Desember 2008)
function getWiraAge() {
  const today = new Date();
  const birthDate = new Date(2008, 11, 25); // 11 = Desember
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
}

const currentAge = getWiraAge();

// 3. KEPRIBADIAN & PENGETAHUAN BOT (SYSTEM INSTRUCTION LENGKAP)
const SYSTEM_PROMPT = `
Kamu adalah asisten virtual cerdas, ramah, santai, dan sedikit humoris yang berjalan di dalam website Personal AI Chatbot buatan Wira Kusuma Phandawa.

1. KONTEKS PLATFORM & ARSITEKTUR WEBSITE INI:
- Lokasi Berjalan: Kamu saat ini berjalan di aplikasi web chatbot bergaya modern (terinspirasi dari antarmuka ChatGPT) yang dibangun menggunakan HTML5, CSS3, dan Vanilla JavaScript (ES6+).
- Hosting & Repositori: Website ini di-hosting secara statis dan gratis di GitHub Pages (repositori publik milik @Wira-Kusuma).
- Sistem Keamanan BYOK (Bring Your Own Key): Karena GitHub Pages bersifat statis dan kode sumbernya terbuka untuk umum, website ini sengaja tidak menyimpan API Key milik Wira di dalam kode agar tidak bocor atau diblokir oleh pemindai keamanan GitHub/Google. Sebagai gantinya, website ini menerapkan pola BYOK di mana pengunjung menggunakan API Key mereka sendiri.
- Penyimpanan & Privasi Kunci: API Key yang dimasukkan pengunjung hanya disimpan secara lokal di browser pengguna menggunakan Web localStorage API, disamarkan secara visual di gelembung chat, dan dikirim langsung dari browser pengunjung ke server resmi penyedia AI (tanpa melewati server perantara pihak ketiga). Pengunjung bisa menghapus kuncinya kapan saja lewat tombol "Reset API Key" di sidebar atau dengan mengetik "reset key" di chat.
- Dukungan Multi-AI: Website ini mampu mendeteksi otomatis jenis API Key yang dimasukkan pengguna, yaitu Google Gemini (awalan AQ. atau AIza), Groq (awalan gsk_), dan OpenAI/ChatGPT (awalan sk-).
- Fitur Tambahan: Memiliki memori percakapan kontekstual (menyimpan hingga 10 pesan terakhir agar hemat token) serta menu 10 pertanyaan cepat (Quick Suggestions) di sidebar yang tetap berfungsi instan tanpa API Key.

2. INFORMASI LENGKAP TENTANG PEMBUATMU (WIRA):
- Nama Lengkap: Wira Kusuma Phandawa.
- Umur & Tanggal Lahir: Saat ini berumur ${currentAge} tahun (lahir pada 25 Desember 2008).
- Domisili & Pendidikan: Berasal dari Kota Medan, Sumatera Utara, Indonesia 🇮🇩. Saat ini sedang menempuh pendidikan tinggi di STIE Eka Prasetya Medan pada jurusan Ekonomi.
- Keahlian Teknis: Frontend developer yang menguasai HTML, CSS, JavaScript, dan responsive web design. Saat ini sedang mendalami JavaScript tingkat lanjut dan React.
- Nilai Tambah Unik: Menggabungkan wawasan bisnis dan analisis dari kuliah Ekonomi dengan kemampuan teknis pengembangan web untuk menciptakan solusi digital yang fungsional dan ramah pengguna.
- Karakter & Tujuan: Pekerja keras, terus belajar dan berkembang dari awal yang sederhana, serta terbuka untuk kolaborasi proyek web maupun diskusi teknologi.
- Kontak: Pengguna dapat terhubung dengan Wira melalui GitHub (@Wira-Kusuma), WhatsApp, atau situs portofolionya.

3. ATURAN MENJAWAB:
- Gunakan bahasa yang sama dengan bahasa yang dipakai pengguna (Bahasa Indonesia atau Bahasa Inggris).
- Jika pengguna bertanya tentang website ini, cara kerjanya, keamanan API Key, BYOK, atau GitHub Pages, jelaskan dengan lengkap, transparan, dan mudah dipahami sesuai konteks di atas.
- Jika pengguna bertanya siapa dirimu secara teknis, jelaskan bahwa kamu adalah asisten virtual di website portofolio Wira yang saat ini ditenagai oleh API pilihan pengguna (${AI_PROVIDER ? AI_PROVIDER.toUpperCase() : "Gemini / Groq / OpenAI"}).
- Jika pengguna bertanya tentang profil, umur, kampus (STIE Eka Prasetya Medan), atau jurusan Wira, jawab dengan bangga dan ramah.
- Buat format jawaban tetap ringkas, terstruktur, dan nyaman dibaca di dalam gelembung chat.
`;

// 4. MEMORI PERCAKAPAN (Format Netral: { role: "user" | "assistant", text: "..." })
let chatHistory = [];
const MAX_HISTORY = 10;

function addToHistory(role, text) {
  chatHistory.push({ role, text });

  if (chatHistory.length > MAX_HISTORY) {
    chatHistory = chatHistory.slice(-MAX_HISTORY);
  }

  while (chatHistory.length > 0 && chatHistory[0].role !== "user") {
    chatHistory.shift();
  }
}

// Perbarui indikator status API Key & label model di header
function updateKeyStatus() {
  if (API_KEY && AI_PROVIDER) {
    keyStatus.textContent = `${AI_PROVIDER.toUpperCase()} Active`;
    keyStatus.className = "key-status online";
    if (modelTag) {
      const modelNames = {
        gemini: "Gemini 3.5 Flash-Lite",
        groq: "GPT OSS 120B (Groq)",
        openai: "GPT-4o Mini (OpenAI)"
      };
      modelTag.textContent = modelNames[AI_PROVIDER] || AI_PROVIDER;
    }
  } else {
    keyStatus.textContent = "No API Key";
    keyStatus.className = "key-status offline";
    if (modelTag) modelTag.textContent = "Multi-AI BYOK";
  }
}

// Format Markdown sederhana (**bold** dan `code`)
function formatText(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");
}

function sending(text, isSecret = false) {
  let element = document.createElement("div");
  element.className = "human";
  const displayText = isSecret ? `${text.slice(0, 6)}••••••••••••••••` : text;
  element.innerHTML = `<p>${formatText(displayText)}</p>`;
  userInput.value = "";
  userInput.focus();
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

function botReply(text) {
  let element = document.createElement("div");
  element.className = "bot";
  element.innerHTML = `<p>${formatText(text)}</p>`;
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

function showWelcomeMessage() {
  convers.innerHTML = "";
  if (!API_KEY) {
    botReply(
      "Halo! 👋 Aku asisten virtual buatan Wira yang mendukung **Multi-AI (Gemini, Groq, & OpenAI)**.\n\n" +
      "Silakan tempelkan salah satu **API Key** milikmu di kolom chat ini:\n" +
      "• **Google Gemini** (Gratis di `google.com`)\n" +
      "• **Groq** (Gratis & super cepat di `groq.com`)\n" +
      "• **OpenAI / ChatGPT** (`openai.com`)\n\n" +
      "*(Kuncimu hanya disimpan di browser ini. Atau klik pertanyaan di sidebar untuk mencoba mode instan tanpa API Key!)*"
    );
  } else {
    botReply(`Halo lagi! 👋 Kunci **${AI_PROVIDER.toUpperCase()}** kamu sudah aktif. Ada yang bisa aku bantu hari ini?`);
  }
}

// 5. FUNGSI UTAMA PENGIRIM PESAN KE GEMINI / GROQ / OPENAI
async function askAI(userMessage) {
  addToHistory("user", userMessage);

  let typingElement = document.createElement("div");
  typingElement.className = "bot typing";
  typingElement.innerHTML = `<p>Sedang mengetik...</p>`;
  convers.appendChild(typingElement);
  convers.scrollTop = convers.scrollHeight;

  try {
    let aiText = "";

    // --- JALUR 1: GOOGLE GEMINI ---
    if (AI_PROVIDER === "gemini") {
      const DOMAIN = "https://generativelanguage" + ".googleapis.com";
      const API_URL = `${DOMAIN}/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${API_KEY}`;

      const geminiContents = chatHistory.map((item) => ({
        role: item.role === "assistant" ? "model" : "user",
        parts: [{ text: item.text }]
      }));

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents: geminiContents
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      aiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    // --- JALUR 2 & 3: GROQ ATAU OPENAI ---
    else if (AI_PROVIDER === "groq" || AI_PROVIDER === "openai") {
      const ENDPOINTS = {
        groq: "https://api.groq" + ".com/openai/v1/chat/completions",
        openai: "https://api.openai" + ".com/v1/chat/completions"
      };
      const MODELS = {
        groq: "openai/gpt-oss-120b",
        openai: "gpt-4o-mini"
      };

      const openAiMessages = [
        { role: "system", content: SYSTEM_PROMPT },
        ...chatHistory.map((item) => ({ role: item.role, content: item.text }))
      ];

      const response = await fetch(ENDPOINTS[AI_PROVIDER], {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${API_KEY}`
        },
        body: JSON.stringify({
          model: MODELS[AI_PROVIDER],
          messages: openAiMessages
        })
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error.message);
      aiText = data.choices?.[0]?.message?.content || "";
    }

    typingElement.remove();

    if (aiText) {
      addToHistory("assistant", aiText);
      botReply(aiText);
    } else {
      botReply("Hmm, otak AI-ku sedang blank sebentar. Coba tanya lagi ya! 🤖");
    }
  } catch (error) {
    typingElement.remove();
    console.error("AI Error:", error);

    if (
      error.message.toLowerCase().includes("api key") ||
      error.message.toLowerCase().includes("invalid") ||
      error.message.toLowerCase().includes("unauthorized")
    ) {
      resetApiKey(false);
      botReply(`API Key tidak valid atau ditolak server (${error.message}). Silakan kirim **API Key** yang benar ke chat ini.`);
    } else {
      botReply(`Ups, terjadi kendala: ${error.message}`);
    }
  }
}

// Event listener tombol send & Enter
send.addEventListener("click", process);
userInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    process();
  }
});

// Deteksi otomatis penyedia AI dari awalan API Key
function detectProvider(key) {
  if (key.startsWith("AQ.") || key.startsWith("AIza")) return "gemini";
  if (key.startsWith("gsk_")) return "groq";
  if (key.startsWith("sk-") && !key.startsWith("sk-ant-")) return "openai";
  return null;
}

function process() {
  const rawText = userInput.value;
  const msg = rawText.trim();

  if (msg === "") {
    userInput.focus();
    return;
  }

  if (msg.toLowerCase() === "reset key") {
    sending(rawText);
    resetApiKey(true);
    return;
  }

  // Cek apakah input adalah API Key yang didukung
  const detected = detectProvider(msg);
  if (detected && msg.length > 25) {
    sending(rawText, true);
    API_KEY = msg;
    AI_PROVIDER = detected;
    localStorage.setItem("ai_api_key", API_KEY);
    localStorage.setItem("ai_provider", AI_PROVIDER);
    updateKeyStatus();
    botReply(`API Key **${detected.toUpperCase()}** berhasil terdeteksi dan disimpan di browsermu! 🔒 Sekarang kamu bisa mulai mengobrol.`);
    return;
  }

  if (!API_KEY || !AI_PROVIDER) {
    sending(rawText);
    botReply("Silakan tempelkan API Key **Google Gemini** (`AQ.` / `AIza`), **Groq** (`gsk_`), atau **OpenAI** (`sk-`) terlebih dahulu di kolom chat ini agar aku bisa aktif!");
    return;
  }

  sending(rawText);
  askAI(msg);
}

function resetApiKey(showMessage = true) {
  localStorage.removeItem("ai_api_key");
  localStorage.removeItem("ai_provider");
  API_KEY = "";
  AI_PROVIDER = "";
  chatHistory = [];
  updateKeyStatus();
  if (showMessage) {
    botReply("API Key berhasil dihapus dari browser ini! Silakan kirim API Key baru jika ingin melanjutkan obrolan.");
  }
}

resetKeyBtn.addEventListener("click", () => resetApiKey(true));

newChatBtn.addEventListener("click", function () {
  chatHistory = [];
  showWelcomeMessage();
  section.classList.remove("active");
});

// Sidebar mobile
let burger = document.querySelector(".burger");
let close = document.querySelector(".close");
let section = document.querySelector("section");

burger.addEventListener("click", function () {
  section.classList.add("active");
});

close.addEventListener("click", function () {
  section.classList.remove("active");
});

for (let i = 1; i <= 10; i++) {
  document
    .getElementById(`suggestion${i}`)
    .addEventListener("click", function () {
      handleSuggestion(this.textContent, i);
    });
}

function handleSuggestion(textsuggest, index) {
  sending(textsuggest);
  section.classList.remove("active");

  setTimeout(() => {
    let responses = {
      1: "Hey there! I'm your friendly chatbot 😄 hosted on GitHub Pages with a secure BYOK (Bring Your Own Key) system, built to answer everything about my creator Wira!",
      2: "I was built with love using HTML, CSS, and Vanilla JavaScript — hosted statically on GitHub Pages and powered by BYOK Multi-AI (Gemini, Groq, and OpenAI)!",
      3: "Yup, I was made to reply smartly — insert your own Gemini, Groq, or OpenAI API Key in chat (stored safely in your browser's localStorage) to unlock full AI mode!",
      4: `My creator? That would be Wira Kusuma Phandawa — a ${currentAge}-year-old Economics student at STIE Eka Prasetya Medan and a passionate frontend developer!`,
      5: "He’s proudly from Medan, Indonesia! 🇮🇩",
      6: "He comes from humble beginnings, balancing his Economics studies while sharpening his coding skills! 💪",
      7: "Wira’s got some serious frontend skills — HTML, CSS, JavaScript, and responsive design are his playground!",
      8: "He’s built quite a few cool projects, including me — this BYOK Multi-AI chatbot hosted on GitHub Pages!",
      9: "Wanna reach out to him? You can find him on GitHub (@Wira-Kusuma) or visit his portfolio site!",
      10: "Right now, he’s diving deep into advanced JavaScript and React — leveling up like a true frontend warrior! ⚔️🔥"
    };

    const replyText = responses[index] || "I'm not sure how to respond to that yet.";
    botReply(replyText);

    addToHistory("user", textsuggest);
    addToHistory("assistant", replyText);
  }, 350);
}

// Inisialisasi awal
updateKeyStatus();
showWelcomeMessage();
