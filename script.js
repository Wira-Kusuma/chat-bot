let send = document.querySelector("#send");
let userInput = document.querySelector("#userInput");
let convers = document.querySelector(".convers");
let keyStatus = document.querySelector("#keyStatus");
let newChatBtn = document.querySelector("#newChatBtn");
let resetKeyBtn = document.querySelector("#resetKeyBtn");

// 1. KONFIGURASI API GEMINI (BYOK)
let API_KEY = localStorage.getItem("gemini_api_key") || "";
const MODEL = "gemini-3.5-flash-lite";
const DOMAIN = "https://generativelanguage" + ".googleapis.com";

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

// 3. KEPRIBADIAN & PENGETAHUAN BOT (SYSTEM INSTRUCTION)
const SYSTEM_PROMPT = `
Kamu adalah chatbot asisten virtual yang ramah, santai, dan sedikit humoris buatan Wira Kusuma Phandawa.

Informasi lengkap tentang pembuatmu (Wira):
- Nama lengkap: Wira Kusuma Phandawa.
- Umur & Tanggal Lahir: Saat ini berumur ${currentAge} tahun (lahir pada 25 Desember 2008).
- Domisili & Pendidikan: Berasal dari Medan, Indonesia 🇮🇩. Saat ini sedang berkuliah di STIE Eka Prasetya Medan mengambil jurusan Ekonomi.
- Keahlian Teknis: Frontend developer berbakat yang menguasai HTML, CSS, JavaScript, dan responsive web design. Saat ini sedang mendalami JavaScript tingkat lanjut dan React.
- Nilai Plus: Menggabungkan pemahaman bisnis dari kuliah Ekonomi dengan kemampuan teknis pemrograman web untuk membangun solusi digital yang fungsional.
- Sikap & Tujuan: Pekerja keras, terus berkembang dari awal yang sederhana, dan terbuka untuk kolaborasi proyek web maupun belajar hal baru.
- Proyek: Sudah membangun beberapa proyek web interaktif, termasuk chatbot berbasis AI ini.
- Kontak: Pengguna bisa menghubungi Wira lewat WhatsApp, GitHub (@Wira-Kusuma), atau situs portofolionya.

Aturan menjawab:
- Jawablah menggunakan bahasa yang sama dengan pengguna (Indonesia atau Inggris).
- Buat jawaban tetap ringkas, natural, dan enak dibaca di dalam gelembung chat (hindari paragraf yang terlalu panjang).
- Jika pengguna bertanya soal umur, kampus, atau jurusan Wira, jawab dengan bangga sesuai data terbaru di atas.
- Jika pengguna bertanya hal umum (matematika, coding, ekonomi, saran, dll), bantu jawab dengan cerdas dan ramah.
`;

// 4. MEMORI PERCAKAPAN & PEMBATAS RIWAYAT
let chatHistory = [];
const MAX_HISTORY = 10;

function addToHistory(role, text) {
  chatHistory.push({
    role: role,
    parts: [{ text: text }]
  });

  if (chatHistory.length > MAX_HISTORY) {
    chatHistory = chatHistory.slice(-MAX_HISTORY);
  }

  while (chatHistory.length > 0 && chatHistory[0].role !== "user") {
    chatHistory.shift();
  }
}

// Perbarui indikator status API Key di header
function updateKeyStatus() {
  if (API_KEY) {
    keyStatus.textContent = "API Key Active";
    keyStatus.className = "key-status online";
  } else {
    keyStatus.textContent = "No API Key";
    keyStatus.className = "key-status offline";
  }
}

// Format Markdown sederhana (**bold** dan `code`) agar rapi mirip ChatGPT
function formatText(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\n/g, "<br>");
}

// Fungsi menampilkan pesan user ke layar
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

// Fungsi menampilkan pesan bot ke layar
function botReply(text) {
  let element = document.createElement("div");
  element.className = "bot";
  element.innerHTML = `<p>${formatText(text)}</p>`;
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

// Pesan pembuka saat halaman dimuat
function showWelcomeMessage() {
  convers.innerHTML = "";
  if (!API_KEY) {
    botReply(
      "Halo! 👋 Aku asisten virtual buatan Wira. Untuk mulai mengobrol secara bebas denganku, silakan tempelkan **Gemini API Key** milikmu terlebih dahulu di kolom chat ini.\n\n" +
      "**Cara mendapatkan API Key gratis:**\n" +
      "1. Kunjungi **Google AI Studio** (`google.com`) dan login dengan akun Google-mu.\n" +
      "2. Klik tombol **Create API key**, pilih proyek, lalu salin kuncinya.\n" +
      "3. Tempelkan (*paste*) kunci tersebut di sini dan kirim!\n\n" +
      "*(Kuncimu hanya disimpan di browser ini agar tetap aman. Kalau ingin langsung mencoba tanpa API Key, klik pertanyaan di sidebar ya!)*"
    );
  } else {
    botReply("Halo lagi! 👋 **Gemini API Key** kamu sudah aktif. Ada yang bisa aku bantu hari ini? Tanyakan apa saja atau pilih topik di sidebar!");
  }
}

// Fungsi utama untuk mengirim pesan ke Gemini API
async function askGemini(userMessage) {
  addToHistory("user", userMessage);

  let typingElement = document.createElement("div");
  typingElement.className = "bot typing";
  typingElement.innerHTML = `<p>Sedang mengetik...</p>`;
  convers.appendChild(typingElement);
  convers.scrollTop = convers.scrollHeight;

  const API_URL = `${DOMAIN}/v1beta/models/${MODEL}:generateContent?key=${API_KEY}`;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        system_instruction: {
          parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: chatHistory
      })
    });

    const data = await response.json();
    typingElement.remove();

    if (data.candidates && data.candidates[0]?.content) {
      const aiText = data.candidates[0].content.parts[0].text;
      addToHistory("model", aiText);
      botReply(aiText);
    } else if (data.error) {
      console.error("API Error:", data.error);
      if (data.error.message.toLowerCase().includes("api key")) {
        localStorage.removeItem("gemini_api_key");
        API_KEY = "";
        updateKeyStatus();
        botReply("API Key tidak valid atau sudah kadaluarsa. Silakan kirim **Gemini API Key** yang baru ke chat ini.");
      } else {
        botReply(`Ups, ada error dari API: ${data.error.message}`);
      }
    } else {
      botReply("Hmm, otak AI-ku sedang blank sebentar. Coba tanya lagi ya! 🤖");
    }
  } catch (error) {
    typingElement.remove();
    console.error("Fetch Error:", error);
    botReply(`Gagal terhubung: ${error.message}`);
  }
}

// Event listener tombol send & Enter
send.addEventListener("click", process);
userInput.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    process();
  }
});

// Proses input pengguna
function process() {
  const rawText = userInput.value;
  const msg = rawText.trim();

  if (msg === "") {
    userInput.focus();
    return;
  }

  // Perintah reset key
  if (msg.toLowerCase() === "reset key") {
    sending(rawText);
    resetApiKey();
    return;
  }

  // Deteksi jika user mengirimkan API Key
  if ((msg.startsWith("AQ.") || msg.startsWith("AIza")) && msg.length > 25) {
    sending(rawText, true);
    API_KEY = msg;
    localStorage.setItem("gemini_api_key", API_KEY);
    updateKeyStatus();
    botReply("API Key berhasil disimpan di browsermu! 🔒 Sekarang kamu sudah bisa mulai mengobrol denganku.");
    return;
  }

  // Jika API Key belum diisi
  if (!API_KEY) {
    sending(rawText);
    botReply("Untuk mulai mengobrol bebas, tempelkan **Gemini API Key** milikmu dulu di kolom chat ini ya! (Dapatkan gratis di `google.com`)");
    return;
  }

  sending(rawText);
  askGemini(msg);
}

// Fungsi Reset Key
function resetApiKey() {
  localStorage.removeItem("gemini_api_key");
  API_KEY = "";
  chatHistory = [];
  updateKeyStatus();
  botReply("API Key berhasil dihapus dari browser ini! Silakan kirim API Key baru jika ingin melanjutkan obrolan.");
}

resetKeyBtn.addEventListener("click", resetApiKey);

// Tombol New Chat
newChatBtn.addEventListener("click", function () {
  chatHistory = [];
  showWelcomeMessage();
  section.classList.remove("active");
});

// Buka dan tutup sidebar pada tampilan mobile
let burger = document.querySelector(".burger");
let close = document.querySelector(".close");
let section = document.querySelector("section");

burger.addEventListener("click", function () {
  section.classList.add("active");
});

close.addEventListener("click", function () {
  section.classList.remove("active");
});

// Event listener untuk 10 tombol suggestion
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
      1: "Hey there! I'm your friendly chatbot 😄 here to answer everything about my awesome creator!",
      2: "I was built with love using HTML, CSS, and JavaScript — and powered by Gemini AI!",
      3: "Yup, I was made to reply smartly — insert your Gemini API Key in chat to unlock full AI mode!",
      4: `My creator? That would be Wira Kusuma Phandawa — a ${currentAge}-year-old Economics student at STIE Eka Prasetya Medan and a passionate frontend developer!`,
      5: "He’s proudly from Medan, Indonesia! 🇮🇩",
      6: "He comes from humble beginnings, balancing his Economics studies while sharpening his coding skills! 💪",
      7: "Wira’s got some serious frontend skills — HTML, CSS, JavaScript, and responsive design are his playground!",
      8: "He’s built quite a few cool projects, including me — this chatbot you're chatting with!",
      9: "Wanna reach out to him? You can find him on GitHub or visit his portfolio site!",
      10: "Right now, he’s diving deep into advanced JavaScript and React — leveling up like a true frontend warrior! ⚔️🔥"
    };

    const replyText = responses[index] || "I'm not sure how to respond to that yet.";
    botReply(replyText);

    addToHistory("user", textsuggest);
    addToHistory("model", replyText);
  }, 350);
}

// Inisialisasi awal saat halaman dibuka
updateKeyStatus();
showWelcomeMessage();
