# ✦ Wira AI — Gemini-Style Interactive Multi-AI Studio

An interactive, Gemini-inspired personal AI web application built with pure **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. Designed for static hosting (such as **GitHub Pages**), it features a secure **BYOK (Bring Your Own Key)** architecture, a live split-screen HTML previewer (**Wira Canvas**), persistent browser-based user memory, AI image generation, and multi-provider AI support.

---

## ✨ Key Features

### 🎨 Modern Gemini-Style Interface
- **Animated Gradient Avatars & Greeting:** Smoothly shifting multi-color gradient avatars and personalized hero greeting cards with embedded zero-dependency SVG icons.
- **Streaming Typewriter Effect:** AI responses appear progressively word-by-word for a natural, conversational feel.
- **Smart Follow-Up Chips:** Interactive follow-up suggestion pills automatically generated beneath AI responses.
- **Interactive Dual-Tab Sidebar:** Switch seamlessly between **Saved Chat History** (stored locally in `localStorage`) and **Exploration Prompts**, complete with a live **Profile Memory** status card.

### 🛠️ Rich Visual & Productivity Tools
- **Wira Canvas (Split-Screen Live Website Preview):** When asked to build a webpage, calculator, or mini-app, the AI generates a single-file HTML/CSS/JS solution and automatically opens it in a sandboxed side-by-side preview panel—complete with **Download `.html`** and **Open in New Tab** buttons.
- **AI Image Generation:** Automatically transforms `[IMAGE: ...]` prompts into rendered visual cards with full-size download links.
- **Custom Zero-Dependency Markdown Parser:** Safely renders bold/italic text, headings, lists, structured comparison tables, and syntax-styled code blocks with one-click copy buttons—without relying on external CDN scripts.

### 🧠 Persistent User Memory & Dynamic Context
- **Automatic Profile Memory:** When users introduce themselves (name, city, university/profession, or hobbies), the assistant extracts and saves those facts to `localStorage` so it remembers the user across sessions and page reloads.
- **Built-in Memory Commands:** Type `cek memori` (`show memory`) to inspect saved profile facts, or `reset memory` (`hapus memori`) to clear them anytime.
- **Real-Time Creator Age Calculation:** Dynamically computes the creator's current age from birth date metadata.

### 🔐 Secure Multi-AI BYOK (Bring Your Own Key)
- **Zero Hardcoded Secrets:** Safe to deploy publicly on GitHub Pages—no API keys are stored in the source code.
- **Automatic Provider Detection:** Paste an API key directly into the chat input or use the interactive **BYOK Configuration Modal** to automatically detect and connect:
  - **Google Gemini** (`AQ...` or `AIza...` → `gemini-3.5-flash-lite`)
  - **Groq** (`gsk_...` → `openai/gpt-oss-120b`)
  - **OpenAI** (`sk-...` → `gpt-4o-mini`)
- **Key Masking & Reset:** Keys are masked in chat bubbles (`AIzaSy••••••••••••`) and can be cleared anytime via the modal or by typing `reset key`.

---

## 🗂️ Project Structure

- `index.html` — Main app layout, dual-tab sidebar, Wira Canvas panel, and BYOK modal
- `style.css` — Gemini dark theme, gradient animations, split-view layout, and responsive rules
- `script.js` — Multi-AI API router, custom Markdown parser, Canvas sandbox, and `localStorage` memory
- `README.md` — Project documentation

---

## 🚀 Getting Started

1. **Clone or Download the Repository** from `https://github.com`
2. **Run Locally or Deploy:** Open `index.html` directly in any modern browser, or deploy the repository statically using **GitHub Pages**.
3. **Connect Your API Key:** Click the **Set API Key** badge in the top-right corner (or **Atur API Key (BYOK)** in the sidebar), paste your **Google Gemini**, **Groq**, or **OpenAI** API key, and click **Simpan & Aktifkan**.

---

## 💬 Built-in Chat Commands

| Command | Action |
| :--- | :--- |
| `cek memori` / `show memory` | Displays all user profile facts currently saved in `localStorage`. |
| `reset memory` / `hapus memori` | Deletes all saved user profile memories from the browser. |
| `reset key` | Removes the active API key and provider configuration from `localStorage`. |

---

## 👨‍💻 About the Creator

Built by **Wira Kusuma Phandawa** — an Economics student at **STIE Eka Prasetya Medan** and Frontend Web Developer passionate about building modern, interactive web applications with HTML, CSS, JavaScript, and React.

- **GitHub:** [@Wira-Kusuma](https://github.com/Wira-Kusuma)
