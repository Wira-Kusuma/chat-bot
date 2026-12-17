let human = document.querySelector(".human");
let bot = document.querySelector(".bot");
let send = document.querySelector("#send");
let userInput = document.querySelector("#userInput");
let convers = document.querySelector(".convers");

// 1. KONFIGURASI API GEMINI (BYOK - Mengambil dari penyimpanan browser pengunjung)
let API_KEY = localStorage.getItem("gemini_api_key") || "";
const MODEL = "gemini-3.5-flash-lite";
const DOMAIN = "https://generativelanguage" + ".googleapis.com";

// 2. KEPRIBADIAN & PENGETAHUAN BOT (SYSTEM INSTRUCTION)
const SYSTEM_PROMPT = `
Kamu adalah chatbot asisten virtual yang ramah, santai, dan sedikit humoris buatan Wira Kusuma Phandawa.
Informasi tentang pembuatmu (Wira):
- Nama lengkap: Wira Kusuma Phandawa, seorang frontend developer berbakat asal Indonesia.
- Keahlian: HTML, CSS, JavaScript, dan responsive web design. Saat ini sedang mendalami JavaScript tingkat lanjut dan React.
- Sikap: Pekerja keras dan terus berkembang dari awal yang sederhana.
- Proyek: Sudah membuat beberapa proyek web keren, termasuk chatbot ini.
- Kontak: Pengguna bisa menghubungi Wira lewat WhatsApp, GitHub, atau situs portofolionya.

Aturan menjawab:
- Jawablah menggunakan bahasa yang sama dengan pengguna (Indonesia atau Inggris).
- Buat jawaban tetap ringkas, natural, dan enak dibaca di dalam gelembung chat (hindari paragraf yang terlalu panjang).
- Jika pengguna bertanya hal umum (matematika, coding, saran, dll), bantu jawab dengan cerdas dan ramah.
`;

// 3. MEMORI PERCAKAPAN & PEMBATAS RIWAYAT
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

// Fungsi menampilkan pesan user ke layar (dengan opsi menyamarkan API Key)
function sending(text, isSecret = false) {
  let element = document.createElement("div");
  element.className = "human";
  const displayText = isSecret ? `${text.slice(0, 6)}••••••••••••••••` : text;
  element.innerHTML = `<p>${displayText}</p>`;
  userInput.value = "";
  userInput.focus();
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

// Fungsi menampilkan pesan bot ke layar
function botReply(text) {
  let element = document.createElement("div");
  element.className = "bot";
  element.innerHTML = `<p>${text.replace(/\n/g, "<br>")}</p>`;
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

// Fungsi utama untuk mengirim pesan ke Gemini API
async function askGemini(userMessage) {
  addToHistory("user", userMessage);

  let typingElement = document.createElement("div");
  typingElement.className = "bot typing";
  typingElement.innerHTML = `<p>Typing...</p>`;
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
      // Jika key salah/tidak valid, hapus dari penyimpanan agar user bisa input ulang
      if (data.error.message.toLowerCase().includes("api key")) {
        localStorage.removeItem("gemini_api_key");
        API_KEY = "";
        botReply(`API Key tidak valid atau sudah kadaluarsa. Silakan kirim **API Key Gemini** yang baru ke chat ini.`);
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
document.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    process();
  }
});

// Proses input pengguna
function process() {
  const rawText = userInput.value;
  const msg = rawText.trim();

  if (msg === "") {
    const emptyResponses = [
      "Your message is empty! Check the suggestions on the top left for ideas.",
      "Oops, you didn’t type anything! Open the suggestion box if you're not sure what to ask.",
      "Pesanmu masih kosong nih! Coba ketik sesuatu atau pilih menu di pojok kiri atas."
    ];
    botReply(emptyResponses[Math.floor(Math.random() * emptyResponses.length)]);
    userInput.focus();
    return;
  }

  // Perintah untuk menghapus/mengganti API Key
  if (msg.toLowerCase() === "reset key") {
    sending(rawText);
    localStorage.removeItem("gemini_api_key");
    API_KEY = "";
    chatHistory = [];
    botReply("API Key berhasil dihapus dari browser ini! Silakan kirim API Key baru jika ingin melanjutkan obrolan.");
    return;
  }

  // Deteksi jika user mengirimkan API Key (berawalan AQ. atau AIza)
  if ((msg.startsWith("AQ.") || msg.startsWith("AIza")) && msg.length > 25) {
    sending(rawText, true); // Samarkan tampilan key di bubble chat
    API_KEY = msg;
    localStorage.setItem("gemini_api_key", API_KEY);
    botReply("API Key berhasil disimpan di browsermu! 🔒 Sekarang kamu sudah bisa mulai mengobrol denganku. (Ketik 'reset key' kapan saja untuk menghapusnya)");
    return;
  }

  // Jika API Key belum diisi, minta user mengirimkannya terlebih dahulu
  if (!API_KEY) {
    sending(rawText);
    botReply("Halo! Untuk menjaga keamanan di GitHub Pages, silakan tempelkan **Gemini API Key** milikmu terlebih dahulu di kolom chat ini agar aku bisa aktif.\n\nDapatkan gratis di: https://google.com");
    return;
  }

  sending(rawText);
  askGemini(msg);
}

// Buka dan tutup menu suggestion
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

// Suggestion tetap bisa jalan meski belum memasukkan API Key!
function handleSuggestion(textsuggest, index) {
  sending(textsuggest);
  document.querySelector("section").classList.remove("active");

  setTimeout(() => {
    let responses = {
      1: "Hey there! I'm your friendly chatbot 😄 here to answer everything about my awesome creator!",
      2: "I was built with love using HTML, CSS, and JavaScript — and powered by Gemini AI!",
      3: "Yup, I was made to reply smartly — insert your Gemini API Key in chat to unlock full AI mode!",
      4: "My creator? That would be Wira Kusuma Phandawa — a passionate frontend developer!",
      5: "He’s proudly from Indonesia! 🇮🇩",
      6: "He comes from humble beginnings, but that’s what fuels his drive to grow! 💪",
      7: "Wira’s got some serious frontend skills — HTML, CSS, JavaScript, and responsive design are his playground!",
      8: "He’s built quite a few cool projects, including me — this chatbot you're chatting with!",
      9: "Wanna reach out to him? You can find him on GitHub or visit his portfolio site!",
      10: "Right now, he’s diving deep into advanced JavaScript and React — leveling up like a true frontend warrior! ⚔️🔥"
    };

    const replyText = responses[index] || "I'm not sure how to respond to that yet.";
    botReply(replyText);

    addToHistory("user", textsuggest);
    addToHistory("model", replyText);
  }, 400);
}
