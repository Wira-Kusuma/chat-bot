# 🤖 Personal AI Chatbot — Wira Kusuma Phandawa

An interactive, lightweight, and responsive web-based virtual assistant. Built with **HTML, CSS, and Vanilla JavaScript**, and powered by the **Google Gemini API** (`gemini-3.5-flash-lite`) using a **BYOK (*Bring Your Own Key*)** architecture so it can be safely hosted statically on **GitHub Pages**.

🔗 **Live Demo:** [wira-kusuma.github.io/chat-bot](https://github.io)

---

## ✨ Key Features

* **Real AI Integration (Google Gemini):** Capable of answering general questions, assisting with coding, solving math problems, and having casual real-time conversations.
* **Secure BYOK (*Bring Your Own Key*) Architecture:** No API keys are stored inside the repository's source code. Visitors simply paste their own Gemini API key directly into the chat input.
* **Local Storage & Auto-Masking:** Visitor API keys are stored locally in their browser (`localStorage`), visually masked inside the chat bubble (`AQ.Ab8••••••`), and can be cleared anytime by typing `reset key`.
* **Custom Persona & Context:** Configured with a *System Instruction* so the assistant knows its creator's background, skills, and projects.
* **Context-Aware Conversation Memory:** Retains the last 10 messages using an automatic history limiter (`MAX_HISTORY = 10`) to keep conversations coherent while saving token usage.
* **10 Quick Suggestions:** An interactive suggestion menu that works instantly even before entering an API key.

---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **AI Engine:** Google Gemini API (`gemini-3.5-flash-lite`)
* **Storage & Security:** Browser `localStorage` + BYOK Pattern
* **Hosting:** GitHub Pages

---

## 🔑 How to Get a Free Gemini API Key

Before using the full AI mode, you will need a free API key from Google AI Studio (no credit card required):

1. Go to **[Google AI Studio API Keys](https://google.com)** and sign in with your Google account.
2. Click the **Create API key** button in the top-right corner.
3. Select an existing project (or create a new one if prompted), then click **Create API key in existing project**.
4. Click **Copy** to copy your generated key (typically starts with `AQ.` or `AIza`).

> **⚠️ Important:** Keep your API key private and never commit it to public repositories to protect your free usage quota.

---

## 🚀 How to Use (Live Demo)

1. Open the **[Live Demo](https://github.io)**.
2. **Instant Mode (No API Key Required):** Click the menu icon in the top-left corner to try 10 built-in quick questions about the creator.
3. **Full AI Mode:**
   * Paste your copied **Gemini API Key** directly into the chat box and press **Send / Enter**.
   * Your API key will automatically be masked on screen and saved locally in your browser.
   * Start chatting about anything!
   * Type `reset key` at any time to remove or replace your saved API key.

---

## 💻 Running Locally

1. **Clone this repository:**
   ```bash
   git clone https://github.com
   cd chat-bot
