document.addEventListener("DOMContentLoaded", function () {
  const send = document.querySelector("#send");
  const userInput = document.querySelector("#userInput");
  const convers = document.querySelector(".convers");
  const keyStatus = document.querySelector("#keyStatus");
  const keyStatusText = document.querySelector("#keyStatusText");
  const newChatBtn = document.querySelector("#newChatBtn");
  const modelTag = document.querySelector(".model-tag");
  const scrollBottomBtn = document.querySelector("#scrollBottomBtn");

  // Canvas Elements
  const canvasPanel = document.querySelector("#canvasPanel");
  const canvasIframe = document.querySelector("#canvasIframe");
  const closeCanvasBtn = document.querySelector("#closeCanvasBtn");
  const canvasDownloadBtn = document.querySelector("#canvasDownloadBtn");
  const canvasNewTabBtn = document.querySelector("#canvasNewTabBtn");
  let currentCanvasCode = "";

  // Modal Elements
  const keyModal = document.querySelector("#keyModal");
  const openKeyModalBtn = document.querySelector("#openKeyModalBtn");
  const closeModalBtn = document.querySelector("#closeModalBtn");
  const modalKeyInput = document.querySelector("#modalKeyInput");
  const toggleKeyVisBtn = document.querySelector("#toggleKeyVisBtn");
  const modalSaveKeyBtn = document.querySelector("#modalSaveKeyBtn");
  const modalDeleteKeyBtn = document.querySelector("#modalDeleteKeyBtn");

  // Sidebar Elements
  const burger = document.querySelector(".burger");
  const closeBtn = document.querySelector(".close");
  const sidebarSection = document.querySelector(".sidebar");
  const sidebarOverlay = document.querySelector("#sidebarOverlay");
  const tabHistoryBtn = document.querySelector("#tabHistoryBtn");
  const tabPromptsBtn = document.querySelector("#tabPromptsBtn");
  const sidebarHistoryPanel = document.querySelector("#sidebarHistoryPanel");
  const sidebarPromptsPanel = document.querySelector("#sidebarPromptsPanel");
  const savedChatsList = document.querySelector("#savedChatsList");
  const clearAllHistoryBtn = document.querySelector("#clearAllHistoryBtn");
  const sidebarMemoryText = document.querySelector("#sidebarMemoryText");
  const sidebarClearMemBtn = document.querySelector("#sidebarClearMemBtn");
  const sidebarKeyLabel = document.querySelector("#sidebarKeyLabel");

  // 1. KONFIGURASI BYOK & MEMORI PENGGUNA
  let API_KEY = localStorage.getItem("ai_api_key") || "";
  let AI_PROVIDER = localStorage.getItem("ai_provider") || "";
  let userMemories = new Array();
  try {
    const savedMem = JSON.parse(localStorage.getItem("wira_ai_user_memory"));
    if (Array.isArray(savedMem)) userMemories = savedMem;
  } catch (e) {
    userMemories = new Array();
  }

  let savedSessions = new Array();
  try {
    const rawSessions = JSON.parse(localStorage.getItem("wira_ai_sessions"));
    if (Array.isArray(rawSessions)) savedSessions = rawSessions;
  } catch (e) {
    savedSessions = new Array();
  }
  let currentSessionId = null;

  // 2. HITUNG UMUR OTOMATIS (25 Desember 2008)
  function getWiraAge() {
    const today = new Date();
    const birthDate = new Date(2008, 11, 25);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  }
  const currentAge = getWiraAge();

  // 3. SYSTEM PROMPT
  function getSystemPrompt() {
    const memoryContext =
      userMemories.length > 0
        ? "\n4. DATA PENGGUNA YANG TERSIMPAN DI BROWSER INI:\n- " + userMemories.join("\n- ")
        : "\n4. DATA PENGGUNA: Belum ada data pengguna.";

    const tick = String.fromCharCode(96);
    const fence = tick + tick + tick;

    return (
      "Kamu adalah Wira AI, asisten virtual cerdas yang berjalan di dalam website chatbot bergaya Google Gemini buatan Wira Kusuma Phandawa.\n\n" +
      "1. KONTEKS PLATFORM:\n" +
      "- Website ini dibuat dengan HTML5, CSS3, dan Vanilla JavaScript (ES6+), di-hosting secara statis di GitHub Pages (@Wira-Kusuma).\n" +
      "- Menggunakan sistem keamanan BYOK (Bring Your Own Key): API Key pengunjung disimpan lokal di localStorage browser, disensor di gelembung chat, dan mendukung Gemini, Groq, serta OpenAI.\n\n" +
      "2. PROFIL PEMBUATMU (WIRA):\n" +
      "- Nama: Wira Kusuma Phandawa, umur " + currentAge + " tahun (lahir 25 Desember 2008), berasal dari Medan, Sumatera Utara, Indonesia.\n" +
      "- Pendidikan: Mahasiswa jurusan Ekonomi di STIE Eka Prasetya Medan.\n" +
      "- Keahlian: Frontend Developer (HTML, CSS, JavaScript, Responsive Design, dan sedang mendalami React).\n\n" +
      "3. KEMAMPUAN KHUSUS (WAJIB DIPATUHI):\n" +
      "- MEMBUAT TABEL: Gunakan tabel Markdown standar (| Kolom 1 | Kolom 2 |) jika diminta perbandingan atau jadwal.\n" +
      "- MEMBUAT WEBSITE: Jika diminta membuat website, landing page, atau aplikasi mini, berikan kode lengkap dalam SATU file HTML (CSS di dalam <style> dan JS di dalam <script>) di dalam blok kode " + fence + "html ... " + fence + " agar otomatis terbuka di panel Wira Canvas.\n" +
      "- MEMBUAT GAMBAR: Jika diminta membuat gambar atau ilustrasi, tuliskan tag persis seperti ini:\n" +
      "  [IMAGE: deskripsi gambar detail dalam bahasa Inggris]\n" +
      "- MENYIMPAN DATA PENGGUNA: Jika pengguna memperkenalkan diri (nama, asal, kampus/kerja, hobi), sertakan tag tersembunyi di akhir jawaban:\n" +
      "  [MEMORY: ringkasan singkat fakta pengguna]\n" +
      "- SARAN LANJUTAN: Di baris paling akhir jawabanmu, berikan 2 pertanyaan lanjutan singkat yang relevan dengan format:\n" +
      "  [FOLLOWUP: Pertanyaan 1? | Pertanyaan 2?]\n" +
      memoryContext
    );
  }

  function saveUserMemory(fact) {
    const cleanFact = fact.trim();
    if (!cleanFact) return;
    if (!userMemories.includes(cleanFact)) {
      userMemories.push(cleanFact);
      if (userMemories.length > 15) userMemories = userMemories.slice(-15);
      localStorage.setItem("wira_ai_user_memory", JSON.stringify(userMemories));
      updateSidebarMemoryUI();
    }
  }

  function getUserDisplayName() {
    for (let i = 0; i < userMemories.length; i++) {
      const match = userMemories.at(i).match(/(?:nama(?:nya| pengguna)?(?: adalah)?|saya|aku)\s+([A-Z][a-zA-Z]+)/i);
      if (match && match.at(1)) return match.at(1);
    }
    return "Teman";
  }

  // 4. SIDEBAR TABS, RIWAYAT SESI, & MEMORI UI
  function switchSidebarTab(tabName) {
    if (tabName === "history") {
      tabHistoryBtn.classList.add("active");
      tabPromptsBtn.classList.remove("active");
      sidebarHistoryPanel.classList.add("active");
      sidebarPromptsPanel.classList.remove("active");
    } else {
      tabPromptsBtn.classList.add("active");
      tabHistoryBtn.classList.remove("active");
      sidebarPromptsPanel.classList.add("active");
      sidebarHistoryPanel.classList.remove("active");
    }
  }

  tabHistoryBtn.addEventListener("click", function () {
    switchSidebarTab("history");
  });
  tabPromptsBtn.addEventListener("click", function () {
    switchSidebarTab("prompts");
  });

  function updateSidebarMemoryUI() {
    if (userMemories.length > 0) {
      sidebarMemoryText.textContent = userMemories.at(-1);
    } else {
      sidebarMemoryText.textContent = "Belum ada profil tersimpan. Perkenalkan dirimu di chat!";
    }
    if (sidebarKeyLabel) {
      sidebarKeyLabel.textContent = API_KEY ? "Key: " + AI_PROVIDER.toUpperCase() + " (Ganti)" : "Atur API Key (BYOK)";
    }
  }

  sidebarClearMemBtn.addEventListener("click", function () {
    userMemories = new Array();
    localStorage.removeItem("wira_ai_user_memory");
    updateSidebarMemoryUI();
    showWelcomeScreen();
  });

  let chatHistory = new Array();
  const MAX_HISTORY = 10;

  function syncCurrentSession() {
    if (chatHistory.length === 0) return;
    if (!currentSessionId) {
      currentSessionId = "chat_" + Date.now();
    }
    const firstUserMsg = chatHistory.find(function (m) {
      return m.role === "user";
    });
    const title = firstUserMsg ? firstUserMsg.text.slice(0, 36) : "Percakapan Baru";

    const existingIdx = savedSessions.findIndex(function (s) {
      return s.id === currentSessionId;
    });
    const sessionData = {
      id: currentSessionId,
      title: title,
      messages: chatHistory.slice()
    };

    if (existingIdx !== -1) {
      savedSessions.splice(existingIdx, 1, sessionData);
    } else {
      savedSessions.unshift(sessionData);
      if (savedSessions.length > 15) savedSessions = savedSessions.slice(0, 15);
    }
    localStorage.setItem("wira_ai_sessions", JSON.stringify(savedSessions));
    renderSavedChats();
  }

  function renderSavedChats() {
    if (savedSessions.length === 0) {
      savedChatsList.innerHTML = '<div class="empty-history-msg">Belum ada riwayat chat.<br>Mulai obrolan atau klik tab <b>Eksplorasi</b>!</div>';
      return;
    }

    savedChatsList.innerHTML = "";
    savedSessions.forEach(function (session) {
      const item = document.createElement("div");
      item.className = "saved-chat-item" + (session.id === currentSessionId ? " active" : "");

      const titleDiv = document.createElement("div");
      titleDiv.className = "saved-chat-title";
      titleDiv.innerHTML = '<span style="color:#8ab4f8;">💬</span><span>' + escapeHtml(session.title) + "</span>";
      titleDiv.addEventListener("click", function () {
        loadSavedSession(session.id);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "delete-chat-btn";
      delBtn.title = "Hapus chat ini";
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        savedSessions = savedSessions.filter(function (s) {
          return s.id !== session.id;
        });
        localStorage.setItem("wira_ai_sessions", JSON.stringify(savedSessions));
        if (currentSessionId === session.id) {
          currentSessionId = null;
          chatHistory = new Array();
          showWelcomeScreen();
        }
        renderSavedChats();
      });

      item.appendChild(titleDiv);
      item.appendChild(delBtn);
      savedChatsList.appendChild(item);
    });
  }

  function loadSavedSession(sessionId) {
    const found = savedSessions.find(function (s) {
      return s.id === sessionId;
    });
    if (!found) return;
    currentSessionId = found.id;
    chatHistory = found.messages.slice();
    convers.innerHTML = "";
    chatHistory.forEach(function (msg) {
      if (msg.role === "user") {
        sending(msg.text, false);
      } else {
        botReply(msg.text, false);
      }
    });
    renderSavedChats();
    sidebarSection.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  }

  clearAllHistoryBtn.addEventListener("click", function () {
    savedSessions = new Array();
    currentSessionId = null;
    chatHistory = new Array();
    localStorage.removeItem("wira_ai_sessions");
    renderSavedChats();
    showWelcomeScreen();
  });

  function addToHistory(role, text) {
    chatHistory.push({ role: role, text: text });
    if (chatHistory.length > MAX_HISTORY) chatHistory = chatHistory.slice(-MAX_HISTORY);
    while (chatHistory.length > 0 && chatHistory.at(0).role !== "user") {
      chatHistory.shift();
    }
    syncCurrentSession();
  }

  function updateKeyStatus() {
    if (API_KEY && AI_PROVIDER) {
      keyStatusText.textContent = AI_PROVIDER.toUpperCase() + " Active";
      keyStatus.className = "key-status online";
      const modelNames = {
        gemini: "Gemini 3.5 Flash-Lite",
        groq: "GPT OSS 120B (Groq)",
        openai: "GPT-4o Mini (OpenAI)"
      };
      modelTag.textContent = modelNames[AI_PROVIDER] || AI_PROVIDER;
    } else {
      keyStatusText.textContent = "Set API Key";
      keyStatus.className = "key-status offline";
      modelTag.textContent = "Multi-AI BYOK";
    }
    updateSidebarMemoryUI();
  }

  // Canvas Panel Controls
  function openCanvas(htmlCode) {
    currentCanvasCode = htmlCode;
    canvasIframe.srcdoc = htmlCode;
    canvasPanel.classList.add("open");
  }

  closeCanvasBtn.addEventListener("click", function () {
    canvasPanel.classList.remove("open");
  });

  canvasDownloadBtn.addEventListener("click", function () {
    if (!currentCanvasCode) return;
    const blob = new Blob([currentCanvasCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "wira-canvas-app.html";
    a.click();
    URL.revokeObjectURL(url);
  });

  canvasNewTabBtn.addEventListener("click", function () {
    if (!currentCanvasCode) return;
    const blob = new Blob([currentCanvasCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    window.open(url, "_blank");
  });

  // Auto-resize textarea
  userInput.addEventListener("input", function () {
    this.style.height = "auto";
    this.style.height = Math.min(this.scrollHeight, 150) + "px";
  });

  convers.addEventListener("scroll", function () {
    const isNearBottom = convers.scrollHeight - convers.scrollTop - convers.clientHeight < 120;
    scrollBottomBtn.classList.toggle("show", !isNearBottom);
  });

  scrollBottomBtn.addEventListener("click", function () {
    convers.scrollTop = convers.scrollHeight;
  });

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  // PARSER MARKDOWN MANDIRI
  function parseMarkdown(rawText) {
    const codeBlocks = new Array();
    const tick = String.fromCharCode(96);
    const fence = tick + tick + tick;
    const parts = rawText.split(fence);
    let text = "";

    for (let i = 0; i < parts.length; i++) {
      if (i % 2 === 1) {
        const blockContent = parts.at(i);
        const firstNewline = blockContent.indexOf("\n");
        let lang = "code";
        let code = blockContent;

        if (firstNewline !== -1) {
          const possibleLang = blockContent.slice(0, firstNewline).trim();
          if (/^[a-zA-Z0-9_-]+$/.test(possibleLang)) lang = possibleLang;
          code = blockContent.slice(firstNewline + 1);
        }

        const placeholder = "___CODEBLOCK_" + codeBlocks.length + "___";
        codeBlocks.push({ lang: lang, code: code });
        text += placeholder;
      } else {
        text += parts.at(i);
      }
    }

    const imageCards = new Array();
    const imgDomain = "https://image.pollinations" + ".ai/prompt/";
    text = text.replace(/\[IMAGE:\s*(.*?)\]/gi, function (match, prompt) {
      const cleanPrompt = prompt.trim();
      const encodedPrompt = encodeURIComponent(cleanPrompt);
      const seed = Math.floor(Math.random() * 100000);
      const imgUrl = imgDomain + encodedPrompt + "?width=768&height=512&nologo=true&seed=" + seed;
      const placeholder = "___IMAGECARD_" + imageCards.length + "___";
      imageCards.push(
        '<div class="ai-image-card">' +
          '<img src="' + imgUrl + '" alt="' + escapeHtml(cleanPrompt) + '" loading="lazy" />' +
          '<div class="ai-image-caption">' +
            '<span>🎨 ' + escapeHtml(cleanPrompt) + '</span>' +
            '<a href="' + imgUrl + '" target="_blank" rel="noopener">Full Size ↗</a>' +
          '</div>' +
        '</div>'
      );
      return placeholder;
    });

    text = escapeHtml(text);

    text = text.replace(/^###\s+(.*)$/gm, "<h4>$1</h4>");
    text = text.replace(/^##\s+(.*)$/gm, "<h3>$1</h3>");
    text = text.replace(/^#\s+(.*)$/gm, "<h2>$1</h2>");

    text = text.replace(/((?:\|.*\|\r?\n?)+)/g, function (tableBlock) {
      const rows = tableBlock.trim().split(/\r?\n/).filter(function (r) {
        return r.trim() !== "";
      });
      if (rows.length < 2 || !rows.at(1).includes("---")) return tableBlock;

      let html = '<div class="table-wrapper"><table><thead><tr>';
      const headers = rows.at(0).split("|").filter(function (c, i, arr) {
        return i > 0 && i < arr.length - 1;
      });
      headers.forEach(function (h) {
        html += "<th>" + h.trim() + "</th>";
      });
      html += "</tr></thead><tbody>";

      for (let i = 2; i < rows.length; i++) {
        const cols = rows.at(i).split("|").filter(function (c, idx, arr) {
          return idx > 0 && idx < arr.length - 1;
        });
        if (cols.length > 0) {
          html += "<tr>";
          cols.forEach(function (c) {
            html += "<td>" + c.trim() + "</td>";
          });
          html += "</tr>";
        }
      }
      html += "</tbody></table></div>";
      return html;
    });

    const inlineCodeRegex = new RegExp(tick + "([^" + tick + "]+)" + tick, "g");
    text = text
      .replace(inlineCodeRegex, "<code>$1</code>")
      .replace(/\*\*([\s\S]+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^\*])\*([^\*\n]+)\*(?!\*)/g, "$1<em>$2</em>");

    text = text.replace(/^\s*[-*]\s+(.*)$/gm, "<li>$1</li>");
    text = text.replace(/(<li>.*<\/li>\r?\n?)+/g, function (listBlock) {
      return "<ul>" + listBlock + "</ul>";
    });

    text = text.replace(/\r?\n/g, "<br>");
    text = text.replace(/(<\/h[2-4]>|<\/ul>|<\/div>)<br>/g, "$1");

    imageCards.forEach(function (cardHtml, idx) {
      text = text.replace("___IMAGECARD_" + idx + "___", cardHtml);
    });

    codeBlocks.forEach(function (block, idx) {
      const escapedCode = escapeHtml(block.code);
      const preHtml = '<pre><code class="language-' + block.lang + '">' + escapedCode + '</code></pre>';
      text = text.replace("___CODEBLOCK_" + idx + "___", preHtml);
    });

    return text;
  }

  function removeHeroIfPresent() {
    const hero = convers.querySelector(".welcome-hero");
    if (hero) hero.remove();
  }

  function sending(text, isSecret) {
    removeHeroIfPresent();
    const element = document.createElement("div");
    element.className = "human";
    const displayText = isSecret ? text.slice(0, 6) + "••••••••••••••••" : text;
    element.innerHTML = "<p>" + escapeHtml(displayText).replace(/\r?\n/g, "<br>") + "</p>";
    userInput.value = "";
    userInput.style.height = "auto";
    userInput.focus();
    convers.appendChild(element);
    convers.scrollTop = convers.scrollHeight;
  }

  function botReply(rawText, animate) {
    removeHeroIfPresent();

    let memorySaved = false;
    let followupQuestions = new Array();

    const cleanedText = rawText
      .replace(/\[MEMORY:\s*(.*?)\]/gi, function (match, fact) {
        saveUserMemory(fact);
        memorySaved = true;
        return "";
      })
      .replace(/\[FOLLOWUP:\s*(.*?)\]/gi, function (match, qs) {
        followupQuestions = qs.split("|").map(function (q) {
          return q.trim();
        }).filter(Boolean);
        return "";
      })
      .trim();

    const element = document.createElement("div");
    element.className = "bot";

    const avatarDiv = document.createElement("div");
    avatarDiv.className = "bot-avatar";
    avatarDiv.innerHTML = '<span style="color:#ffffff;font-size:17px;line-height:1;">✦</span>';

    const bodyDiv = document.createElement("div");
    bodyDiv.className = "bot-body";

    const contentDiv = document.createElement("div");
    contentDiv.className = "bot-content";

    bodyDiv.appendChild(contentDiv);
    element.appendChild(avatarDiv);
    element.appendChild(bodyDiv);
    convers.appendChild(element);

    function finalizeBotMessage() {
      contentDiv.innerHTML = parseMarkdown(cleanedText);

      contentDiv.querySelectorAll("pre").forEach(function (preBlock) {
        const codeEl = preBlock.querySelector("code");
        const codeText = codeEl ? codeEl.textContent : preBlock.textContent;
        const langClass = codeEl ? codeEl.className : "";
        const langName = langClass.replace("language-", "") || "code";

        const container = document.createElement("div");
        container.className = "code-container";

        const header = document.createElement("div");
        header.className = "code-header";
        header.innerHTML = "<span>" + langName.toUpperCase() + "</span>";

        const actions = document.createElement("div");
        actions.className = "code-actions";

        const copyBtn = document.createElement("button");
        copyBtn.type = "button";
        copyBtn.className = "code-btn";
        copyBtn.textContent = "📋 Copy";
        copyBtn.addEventListener("click", function () {
          navigator.clipboard.writeText(codeText);
          copyBtn.textContent = "✓ Copied";
          setTimeout(function () {
            copyBtn.textContent = "📋 Copy";
          }, 2000);
        });
        actions.appendChild(copyBtn);

        const trimmedLower = codeText.trim().toLowerCase();
        const isHtmlCode =
          langName.toLowerCase() === "html" ||
          trimmedLower.startsWith("<!doctype") ||
          trimmedLower.startsWith("<html") ||
          (trimmedLower.includes("<style") && trimmedLower.includes("<body")) ||
          (trimmedLower.includes("<div") && trimmedLower.includes("</"));

        let previewBox = null;
        if (isHtmlCode) {
          if (window.innerWidth > 900) {
            openCanvas(codeText);
          }

          const canvasBtn = document.createElement("button");
          canvasBtn.type = "button";
          canvasBtn.className = "code-btn preview-btn";
          canvasBtn.textContent = "🌐 Buka Canvas";
          canvasBtn.addEventListener("click", function () {
            openCanvas(codeText);
          });
          actions.appendChild(canvasBtn);

          const downloadBtn = document.createElement("button");
          downloadBtn.type = "button";
          downloadBtn.className = "code-btn download-btn";
          downloadBtn.textContent = "⬇ Download";
          downloadBtn.addEventListener("click", function () {
            const blob = new Blob([codeText], { type: "text/html" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "wira-ai-website.html";
            a.click();
            URL.revokeObjectURL(url);
          });
          actions.appendChild(downloadBtn);

          previewBox = document.createElement("div");
          previewBox.className = "web-preview-box";
          const iframe = document.createElement("iframe");
          iframe.setAttribute("sandbox", "allow-scripts allow-forms allow-modals allow-popups");
          iframe.srcdoc = codeText;
          previewBox.appendChild(iframe);
        }

        header.appendChild(actions);
        preBlock.parentNode.insertBefore(container, preBlock);
        container.appendChild(header);
        container.appendChild(preBlock);
        if (previewBox) container.appendChild(previewBox);
      });

      const footerActions = document.createElement("div");
      footerActions.className = "bot-footer-actions";

      const copyReplyBtn = document.createElement("button");
      copyReplyBtn.type = "button";
      copyReplyBtn.className = "msg-action-btn";
      copyReplyBtn.textContent = "📋 Salin";
      copyReplyBtn.addEventListener("click", function () {
        navigator.clipboard.writeText(cleanedText);
        copyReplyBtn.textContent = "✓ Tersalin";
        setTimeout(function () {
          copyReplyBtn.textContent = "📋 Salin";
        }, 2000);
      });
      footerActions.appendChild(copyReplyBtn);

      if (memorySaved) {
        const memBadge = document.createElement("span");
        memBadge.className = "msg-action-btn";
        memBadge.style.color = "#81c995";
        memBadge.textContent = "🧠 Memori diperbarui";
        footerActions.appendChild(memBadge);
      }

      bodyDiv.appendChild(footerActions);

      if (followupQuestions.length > 0) {
        const chipsDiv = document.createElement("div");
        chipsDiv.className = "followup-chips";
        followupQuestions.forEach(function (q) {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "followup-chip";
          chip.textContent = q;
          chip.addEventListener("click", function () {
            if (API_KEY && AI_PROVIDER) {
              sending(q, false);
              askAI(q);
            } else {
              openModal();
            }
          });
          chipsDiv.appendChild(chip);
        });
        bodyDiv.appendChild(chipsDiv);
      }

      convers.scrollTop = convers.scrollHeight;
    }

    const tick = String.fromCharCode(96);
    const fenceCheck = tick + tick + tick;
    if (animate && !cleanedText.includes(fenceCheck) && cleanedText.length < 700) {
      const words = cleanedText.split(" ");
      let idx = 0;
      const interval = setInterval(function () {
        idx += 3;
        if (idx >= words.length) {
          clearInterval(interval);
          finalizeBotMessage();
        } else {
          contentDiv.innerHTML = parseMarkdown(words.slice(0, idx).join(" ") + " ▍");
          convers.scrollTop = convers.scrollHeight;
        }
      }, 25);
    } else {
      finalizeBotMessage();
    }
  }

  function showWelcomeScreen() {
    canvasPanel.classList.remove("open");
    const userName = getUserDisplayName();
    const memTag =
      userMemories.length > 0
        ? '<div style="margin-bottom:18px;font-size:12.5px;color:#81c995;">🧠 Memori aktif (' + userMemories.length + ' fakta tersimpan)</div>'
        : "";

    convers.innerHTML =
      '<div class="welcome-hero">' +
        '<div class="gemini-greeting-title">Halo, ' + escapeHtml(userName) + '</div>' +
        '<div class="gemini-greeting-sub">Ada yang bisa saya bantu hari ini?</div>' +
        memTag +
        '<div class="hero-cards">' +
          '<div class="hero-card" data-prompt="Buatkan website kalkulator modern dalam 1 file HTML">' +
            '<div class="hero-card-desc">Buatkan website kalkulator modern dengan Live Canvas</div>' +
            '<div class="hero-card-icon" style="color:#8ab4f8"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg></div>' +
          '</div>' +
          '<div class="hero-card" data-prompt="Buatkan gambar pemandangan Danau Toba futuristik saat matahari terbenam">' +
            '<div class="hero-card-desc">Buat ilustrasi gambar pemandangan Danau Toba futuristik</div>' +
            '<div class="hero-card-icon" style="color:#c58af9"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg></div>' +
          '</div>' +
          '<div class="hero-card" data-prompt="Buatkan tabel perbandingan HTML, CSS, dan JavaScript untuk pemula">' +
            '<div class="hero-card-desc">Susun tabel perbandingan HTML, CSS, dan JavaScript</div>' +
            '<div class="hero-card-icon" style="color:#fdd663"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/></svg></div>' +
          '</div>' +
          '<div class="hero-card" data-prompt="Kenalan dengan Wira">' +
            '<div class="hero-card-desc">Kenali profil Wira, kuliah Ekonomi di Medan & skill Frontend</div>' +
            '<div class="hero-card-icon" style="color:#81c995"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg></div>' +
          '</div>' +
        '</div>' +
      '</div>';

    convers.querySelectorAll(".hero-card").forEach(function (card) {
      card.addEventListener("click", function () {
        const prompt = card.getAttribute("data-prompt");
        if (prompt === "Kenalan dengan Wira") {
          handleSuggestion(prompt, 2);
        } else if (API_KEY && AI_PROVIDER) {
          sending(prompt, false);
          askAI(prompt);
        } else {
          openModal();
        }
      });
    });
  }

  // 5. PENGIRIM PESAN KE GEMINI / GROQ / OPENAI
  async function askAI(userMessage) {
    addToHistory("user", userMessage);

    const typingElement = document.createElement("div");
    typingElement.className = "bot typing";
    typingElement.innerHTML =
      '<div class="bot-avatar"><span style="color:#ffffff;font-size:17px;line-height:1;">✦</span></div>' +
      '<div class="bot-body"><span style="color:var(--text-secondary);font-size:14px;">Sedang berpikir...</span></div>';
    convers.appendChild(typingElement);
    convers.scrollTop = convers.scrollHeight;

    const activeSystemPrompt = getSystemPrompt();

    try {
      let aiText = "";

      if (AI_PROVIDER === "gemini") {
        const DOMAIN = "https://generativelanguage" + ".googleapis.com";
        const API_URL = DOMAIN + "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + API_KEY;

        const geminiContents = chatHistory.map(function (item) {
          return {
            role: item.role === "assistant" ? "model" : "user",
            parts: new Array({ text: item.text })
          };
        });

        const response = await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            system_instruction: { parts: new Array({ text: activeSystemPrompt }) },
            contents: geminiContents
          })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        const firstCandidate = data.candidates ? data.candidates.at(0) : null;
        const firstPart = firstCandidate && firstCandidate.content && firstCandidate.content.parts ? firstCandidate.content.parts.at(0) : null;
        aiText = firstPart ? firstPart.text || "" : "";
      } else if (AI_PROVIDER === "groq" || AI_PROVIDER === "openai") {
        const ENDPOINTS = {
          groq: "https://api.groq" + ".com/openai/v1/chat/completions",
          openai: "https://api.openai" + ".com/v1/chat/completions"
        };
        const MODELS = {
          groq: "openai/gpt-oss-120b",
          openai: "gpt-4o-mini"
        };

        const openAiMessages = new Array({ role: "system", content: activeSystemPrompt });
        chatHistory.forEach(function (item) {
          openAiMessages.push({ role: item.role, content: item.text });
        });

        const response = await fetch(ENDPOINTS[AI_PROVIDER], {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": "Bearer " + API_KEY
          },
          body: JSON.stringify({
            model: MODELS[AI_PROVIDER],
            messages: openAiMessages
          })
        });

        const data = await response.json();
        if (data.error) throw new Error(data.error.message);
        const firstChoice = data.choices ? data.choices.at(0) : null;
        aiText = firstChoice && firstChoice.message ? firstChoice.message.content || "" : "";
      }

      typingElement.remove();

      if (aiText) {
        const cleanForHistory = aiText
          .replace(/\[MEMORY:\s*.*?\]/gi, "")
          .replace(/\[FOLLOWUP:\s*.*?\]/gi, "")
          .trim();
        addToHistory("assistant", cleanForHistory);
        botReply(aiText, true);
      } else {
        botReply("Hmm, otak AI-ku sedang blank sebentar. Coba tanya lagi ya! 🤖", false);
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
        botReply("API Key tidak valid (" + error.message + "). Klik tombol **Set API Key** di pojok kanan atas untuk memasukkan kunci yang benar.", false);
      } else {
        botReply("Ups, terjadi kendala: " + error.message, false);
      }
    }
  }

  send.addEventListener("click", process);
  userInput.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      process();
    }
  });

  function detectProvider(key) {
    if (key.startsWith("AQ.") || key.startsWith("AIza")) return "gemini";
    if (key.startsWith("gsk_")) return "groq";
    if (key.startsWith("sk-") && !key.startsWith("sk-ant-")) return "openai";
    return null;
  }

  function saveApiKey(rawKey, viaChat) {
    const cleanKey = rawKey.trim();
    const detected = detectProvider(cleanKey);
    if (!detected || cleanKey.length <= 25) return false;
    API_KEY = cleanKey;
    AI_PROVIDER = detected;
    localStorage.setItem("ai_api_key", API_KEY);
    localStorage.setItem("ai_provider", AI_PROVIDER);
    updateKeyStatus();
    if (viaChat) {
      botReply("API Key **" + detected.toUpperCase() + "** berhasil aktif! 🔒 Sekarang kamu bisa meminta tabel, gambar AI, atau membuka Wira Canvas.", false);
    }
    return true;
  }

  function process() {
    const rawText = userInput.value;
    const msg = rawText.trim();

    if (msg === "") {
      userInput.focus();
      return;
    }

    if (msg.toLowerCase() === "reset key") {
      sending(rawText, false);
      resetApiKey(true);
      return;
    }

    if (msg.toLowerCase() === "reset memory" || msg.toLowerCase() === "hapus memori") {
      sending(rawText, false);
      userMemories = new Array();
      localStorage.removeItem("wira_ai_user_memory");
      updateSidebarMemoryUI();
      botReply("🧠 Semua memori profilmu sudah dihapus dari browser ini!", false);
      return;
    }

    if (msg.toLowerCase() === "cek memori" || msg.toLowerCase() === "show memory") {
      sending(rawText, false);
      if (userMemories.length === 0) {
        botReply("Belum ada data profil yang tersimpan. Coba perkenalkan dirimu di chat!", false);
      } else {
        botReply("**Data profilmu yang tersimpan di memori:**\n- " + userMemories.join("\n- "), false);
      }
      return;
    }

    if (detectProvider(msg) && msg.length > 25) {
      sending(rawText, true);
      saveApiKey(msg, true);
      return;
    }

    if (!API_KEY || !AI_PROVIDER) {
      sending(rawText, false);
      botReply("Silakan klik tombol **Set API Key** di pojok kanan atas atau tempelkan API Key **Gemini**, **Groq**, atau **OpenAI** milikmu di kolom chat ini agar aku bisa aktif!", false);
      return;
    }

    sending(rawText, false);
    askAI(msg);
  }

  function resetApiKey(showMessage) {
    localStorage.removeItem("ai_api_key");
    localStorage.removeItem("ai_provider");
    API_KEY = "";
    AI_PROVIDER = "";
    chatHistory = new Array();
    updateKeyStatus();
    if (showMessage) {
      botReply("API Key berhasil dihapus dari browser ini! Silakan masukkan API Key baru jika ingin melanjutkan obrolan.", false);
    }
  }

  // --- MODAL LOGIC ---
  function openModal() {
    modalKeyInput.value = API_KEY;
    keyModal.classList.add("open");
  }

  function closeModal() {
    keyModal.classList.remove("open");
  }

  keyStatus.addEventListener("click", openModal);
  openKeyModalBtn.addEventListener("click", function () {
    sidebarSection.classList.remove("active");
    sidebarOverlay.classList.remove("active");
    openModal();
  });
  closeModalBtn.addEventListener("click", closeModal);
  keyModal.addEventListener("click", function (e) {
    if (e.target === keyModal) closeModal();
  });

  toggleKeyVisBtn.addEventListener("click", function () {
    const isPass = modalKeyInput.type === "password";
    modalKeyInput.type = isPass ? "text" : "password";
    toggleKeyVisBtn.textContent = isPass ? "🙈" : "👁";
  });

  modalSaveKeyBtn.addEventListener("click", function () {
    if (saveApiKey(modalKeyInput.value, false)) {
      closeModal();
      showWelcomeScreen();
    } else {
      alert("Format API Key tidak dikenali. Pastikan kunci berawalan AQ., AIza, gsk_, atau sk-");
    }
  });

  modalDeleteKeyBtn.addEventListener("click", function () {
    modalKeyInput.value = "";
    resetApiKey(false);
    closeModal();
    showWelcomeScreen();
  });

  // --- NEW CHAT & SIDEBAR ---
  newChatBtn.addEventListener("click", function () {
    currentSessionId = null;
    chatHistory = new Array();
    renderSavedChats();
    showWelcomeScreen();
    sidebarSection.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  });

  burger.addEventListener("click", function () {
    sidebarSection.classList.add("active");
    sidebarOverlay.classList.add("active");
  });

  closeBtn.addEventListener("click", function () {
    sidebarSection.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  });

  sidebarOverlay.addEventListener("click", function () {
    sidebarSection.classList.remove("active");
    sidebarOverlay.classList.remove("active");
  });

  for (let i = 1; i <= 8; i++) {
    const sugBtn = document.getElementById("suggestion" + i);
    if (sugBtn) {
      sugBtn.addEventListener("click", function () {
        handleSuggestion(this.textContent.trim(), i);
      });
    }
  }

  function handleSuggestion(textsuggest, index) {
    sending(textsuggest, false);
    sidebarSection.classList.remove("active");
    sidebarOverlay.classList.remove("active");

    if (index === 4 || index === 5 || index === 6) {
      if (API_KEY && AI_PROVIDER) {
        askAI(textsuggest);
      } else {
        setTimeout(function () {
          botReply("Fitur demo **Tabel, Wira Canvas Website Preview, dan Gambar AI** membutuhkan API Key aktif. Klik **Set API Key** di pojok kanan atas untuk mencobanya! 🔑", false);
        }, 250);
      }
      return;
    }

    setTimeout(function () {
      const tick = String.fromCharCode(96);
      const responses = {
        1: "Halo! Saya **Wira AI** ✨ — asisten virtual bergaya Google Gemini yang di-hosting di GitHub Pages dengan sistem keamanan **BYOK (Bring Your Own Key)**.\n[FOLLOWUP: Bagaimana cara kerja BYOK? | Siapa pembuatmu?]",
        2: "Saya dibuat oleh **Wira Kusuma Phandawa** — mahasiswa jurusan Ekonomi di **STIE Eka Prasetya Medan** yang saat ini berusia **" + currentAge + " tahun** dan sedang mendalami pengembangan web Frontend!\n[FOLLOWUP: Apa saja skill teknis Wira? | Bagaimana cara menghubungi Wira?]",
        3: "Wira menguasai **HTML5, CSS3, JavaScript (ES6+)**, dan *Responsive Design*, serta sedang mendalami **React** untuk membangun antarmuka web modern sambil menempuh kuliah Ekonomi di Medan.\n[FOLLOWUP: Proyek apa saja yang sudah dibuat Wira? | Buat website kalkulator modern]",
        7: "Sistem **BYOK (Bring Your Own Key)** artinya website ini tidak menyimpan API Key milik Wira di kode sumber GitHub. Pengunjung memasukkan API Key mereka sendiri yang tersimpan aman di " + tick + "localStorage" + tick + " browser masing-masing.\n[FOLLOWUP: AI apa saja yang didukung? | Siapa pembuat website ini?]",
        8: "Kamu bisa terhubung dengan Wira melalui repositori GitHub di **@Wira-Kusuma** atau kunjungi halaman portofolio resminya!\n[FOLLOWUP: Apa kesibukan Wira saat ini? | Kenalan dengan Wira]"
      };

      const replyText = responses[index] || "Ada yang bisa saya bantu?";
      botReply(replyText, true);

      const cleanForHistory = replyText.replace(/\[FOLLOWUP:\s*.*?\]/gi, "").trim();
      addToHistory("user", textsuggest);
      addToHistory("assistant", cleanForHistory);
    }, 250);
  }

  // Inisialisasi
  updateKeyStatus();
  renderSavedChats();
  showWelcomeScreen();
});
