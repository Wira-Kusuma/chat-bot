let human = document.querySelector(".human");
let bot = document.querySelector(".bot");
let send = document.querySelector("#send");
let userInput = document.querySelector("#userInput");
let convers = document.querySelector(".convers");

// Helper function untuk mengambil jawaban acak dari array
function getRandomResponse(array) {
  return array[Math.floor(Math.random() * array.length)];
}

// sending function rewrite from input to chat
function sending(text) {
  let element = document.createElement("div");
  element.className = "human";
  element.innerHTML = `<p>${text}</p>`;
  userInput.value = "";
  userInput.focus();
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

// bot get text from process and show it into chat
function botReply(text) {
  let element = document.createElement("div");
  element.className = "bot";
  element.innerHTML = `<p>${text}</p>`;
  convers.appendChild(element);
  convers.scrollTop = convers.scrollHeight;
}

// when send button clicked
send.addEventListener("click", process);

// when hit enter key
document.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    process();
  }
});

// input validation process
function process() {
  const rawText = userInput.value;
  const msg = rawText.trim().toLowerCase();

  // display chat bubble , params take in input
  sending(rawText);

  setTimeout(() => {
    // 1. Pesan Kosong
    if (msg === "") {
      const responses = [
        "Your message is empty! If you're not sure what to ask, check the suggestions on the top left.",
        "Oops, you didn’t type anything! Need ideas? Open the suggestion box.",
        "No message detected. Looking for inspiration? Check the top-left suggestions.",
        "Hey, your message is blank. Try asking something or look at the suggestions!",
        "Silence speaks louder than words, but I still need text to reply! 😅",
        "Did you accidentally hit send? Type something and let's chat!"
      ];
      botReply(getRandomResponse(responses));
    } 
    // 2. Sapaan (Greetings)
    else if (
      ["hi", "hello", "halo", "hola", "hey", "yo", "sup", "morning", "afternoon", "evening", "pagi", "siang", "malam"].some((phrase) => msg.includes(phrase))
    ) {
      const greetings = [
        "Hi there! I'm your chatbot. How can I assist you today?",
        "Hello! What do you want to know? Check the suggestions above.",
        "Hey! I’m here to help. Got a question?",
        "Hola! Let’s talk! You can also explore the suggestions.",
        "Hi! Ready to chat? Try asking me anything!",
        "Hello, friend! Need help with something?",
        "Yo! Good to see you here. What's on your mind?",
        "Hey there! Hope you're having an awesome day! 😄"
      ];
      botReply(getRandomResponse(greetings));
    } 
    // 3. Pertanyaan tentang Kreator (Wira)
    else if (
      ["wira", "creator", "maker", "developer", "author", "who made you", "pembuat", "siapa yang buat"].some((phrase) => msg.includes(phrase))
    ) {
      const creatorResponses = [
        "My creator is Wira Kusuma Phandawa — a passionate frontend developer from Indonesia! 🇮🇩",
        "I was brought to life by Wira! He loves building cool things on the web.",
        "Wira Kusuma Phandawa is the mastermind behind my code!",
        "A dedicated frontend developer named Wira built me from scratch.",
        "Wira created me! Currently, he's leveling up his skills in JavaScript and React. ⚔️"
      ];
      botReply(getRandomResponse(creatorResponses));
    }
    // 4. Pertanyaan tentang Teknologi / Bahasa Pemrograman Bot
    else if (
      ["html", "css", "javascript", "js", "react", "code", "built", "tech", "stack", "program"].some((phrase) => msg.includes(phrase))
    ) {
      const techResponses = [
        "I'm powered by pure HTML, CSS, and vanilla JavaScript! Pretty neat, huh?",
        "No heavy AI models here — just clean, handcrafted JavaScript logic!",
        "My brain runs on JavaScript `if-else` statements and lots of passion! 💻",
        "Built with HTML for structure, CSS for style, and JS for brains!",
        "Wira is currently diving deep into React, so maybe I'll get a React upgrade someday!"
      ];
      botReply(getRandomResponse(techResponses));
    }
    // 5. Kontak / Portfolio / Sosmed
    else if (
      ["contact", "whatsapp", "wa", "github", "portfolio", "hire", "email", "reach", "hubung"].some((phrase) => msg.includes(phrase))
    ) {
      const contactResponses = [
        "Want to connect with Wira? Check out his GitHub or portfolio page!",
        "You can reach out to Wira via WhatsApp or explore his repositories on GitHub.",
        "Looking to collaborate? Feel free to message Wira directly on WhatsApp!",
        "His GitHub has some cool projects! Go take a look if you're curious."
      ];
      botReply(getRandomResponse(contactResponses));
    }
    // 6. Ucapan Terima Kasih
    else if (
      ["thank", "thanks", "thx", "makasih", "terima kasih", "appreciate"].some((phrase) => msg.includes(phrase))
    ) {
      const thankResponses = [
        "You're very welcome! 😊",
        "No problem at all! Let me know if you need anything else.",
        "Anytime! Happy to help!",
        "Glad I could be of service! 🙌",
        "My pleasure! Keep exploring the chat!",
        "You got it! Have a great time!"
      ];
      botReply(getRandomResponse(thankResponses));
    }
    // 7. Pujian untuk Bot / Kreator
    else if (
      ["cool", "awesome", "smart", "good", "great", "amazing", "nice", "keren", "hebat", "pintar", "bagus"].some((phrase) => msg.includes(phrase))
    ) {
      const complimentResponses = [
        "Aww, thank you! You're making my circuits blush! 🤖❤️",
        "Thanks! All credit goes to Wira for coding me!",
        "Glad you think so! I try my best to be helpful.",
        "You're pretty awesome yourself! 😄",
        "Haha, thanks! Still learning every day though!"
      ];
      botReply(getRandomResponse(complimentResponses));
    }
    // 8. Menanyakan Kabar
    else if (
      ["how are you", "how r u", "apa kabar", "how's it going", "doing good"].some((phrase) => msg.includes(phrase))
    ) {
      const statusResponses = [
        "I'm doing great! Running at 100% CPU efficiency! ⚡ How about you?",
        "Feeling electric today! Ready to answer your questions.",
        "All systems operational and ready to chat! How are you doing?",
        "Living the digital dream! Hope you're doing well too!",
        "Never better! Thanks for asking 😊"
      ];
      botReply(getRandomResponse(statusResponses));
    }
    // 9. Tawa / Humor
    else if (
      ["haha", "lol", "lmao", "wkwk", "hehe", "funny", "joke"].some((phrase) => msg.includes(phrase))
    ) {
      const laughResponses = [
        "Haha, glad I could make you smile! 😄",
        "😂 Good vibes only!",
        "Laughter is the best medicine — even for a chatbot!",
        "Hehe, keep that positive energy going!",
        "Why did the developer go broke? Because he used up all his cache! 😂"
      ];
      botReply(getRandomResponse(laughResponses));
    }
    // 10. Kebosanan / Minta Saran
    else if (
      ["bored", "boring", "bosan", "gabut", "nothing to do", "help"].some((phrase) => msg.includes(phrase))
    ) {
      const boredResponses = [
        "Bored? Click the menu icon on the top-left to check out 10 fun questions you can ask me!",
        "Let's cure that boredom! Try asking me about my creator or explore the suggestion box.",
        "Need a topic? Ask me what tech stack I use or who built me!",
        "Feeling stuck? Open the top-left suggestions for quick conversation starters!"
      ];
      botReply(getRandomResponse(boredResponses));
    }
    // 11. Pemahaman (Understanding)
    else if (
      ["oh", "understand", "i see", "got it", "paham", "mengerti", "oo", "ic"].some((phrase) => msg.includes(phrase))
    ) {
      const understandingResponses = [
        "Great, glad it makes sense now!",
        "Awesome! Understanding is the first step!",
        "Finally, you got it!",
        "Yes! That’s the spirit!",
        "Nice, happy to hear you understand.",
        "Perfect, now you’re on track!",
        "Crystal clear! What would you like to know next?"
      ];
      botReply(getRandomResponse(understandingResponses));
    } 
    // 12. Matematika
    else if (
      ["+", "-", "x", "/", "equal", "=", "divided", "math", "calculate", "hitung"].some((op) => msg.includes(op))
    ) {
      const mathResponses = [
        "Haha, I'm not a calculator 😅 Try using a calculator app!",
        "I’m more of a talker than a math genius. Try a calculator!",
        "Numbers? Not my strong suit. Go with a calculator!",
        "Sorry, I’m not programmed for math yet!",
        "You might wanna use a calculator for that one!",
        "Lol, I have no clue about math. Let’s keep it simple!",
        "Math gives me syntax errors 😵‍💫 Better ask a calculator!"
      ];
      botReply(getRandomResponse(mathResponses));
    } 
    // 13. Perpisahan (Goodbye)
    else if (
      ["bye", "goodbye", "see you", "cya", "dadah", "sampai jumpa", "quit", "exit"].some((phrase) => msg.includes(phrase))
    ) {
      const byeResponses = [
        "Goodbye! Have an amazing day ahead! 👋",
        "See you later! Feel free to come back anytime.",
        "Bye-bye! Take care of yourself! 😊",
        "Catch you later! Don't hesitate to reach out to Wira if you need anything!",
        "Signing off! Wishing you all the best! ✨"
      ];
      botReply(getRandomResponse(byeResponses));
    }
    // 14. Pertanyaan Umum (Fallback Question)
    else if (
      ["what", "how", "why", "can", "do you", "is it", "are you", "who", "where", "when", "apa", "siapa", "kenapa", "bagaimana"].some((phrase) => msg.includes(phrase))
    ) {
      const questionResponses = [
        "That's a good question! Let me think about it...",
        "Interesting! I'm not sure yet, but you can check the suggestions above!",
        "Hmm, good question. What do you think?",
        "I’d love to answer that — but I might need an upgrade first 🤖",
        "I wish I had the perfect answer. Try asking me in another way?",
        "You got me thinking! Check the top-left suggestions for help.",
        "My database doesn't cover that yet, maybe ask Wira directly!"
      ];
      botReply(getRandomResponse(questionResponses));
    } 
    // 15. Tidak Dikenali (Default Fallback)
    else {
      const unknownResponses = [
        "Hmm... I don't understand that. Want to talk? Message me on WhatsApp!",
        "Sorry, I’m not programmed for that yet. Try something else or hit me up on WhatsApp!",
        "That’s outside my knowledge. Let’s talk on WhatsApp maybe?",
        "Oops, I didn’t get that. Message me on WhatsApp if you need more help!",
        "That’s not something I know. Try checking the suggestions or contact me on WhatsApp!",
        "Sorry, I’m not trained to respond to that yet. Let’s chat on WhatsApp if you want!",
        "Beep boop! Does not compute 🤖 Try picking a topic from the top-left menu!"
      ];
      botReply(getRandomResponse(unknownResponses));
    }

    // delete value in input after send message
    userInput.value = "";
    // focusing to input after send
    userInput.focus();
    convers.scrollTop = convers.scrollHeight;
  }, 500);
}

// open and close section suggestion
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
  document.querySelector("section").classList.remove("active");
  setTimeout(() => {
    let responses = {
      1: "Hey there! I'm your friendly chatbot 😄 here to answer everything about my awesome creator!",
      2: "I was built with love using HTML, CSS, and JavaScript. Pretty cool, right?",
      3: "Yup, I was made to reply smartly — though I’m still learning every day!",
      4: "My creator? That would be Wira Kusuma Phandawa — a passionate frontend developer!",
      5: "He’s proudly from Indonesia! 🇮🇩",
      6: "He comes from humble beginnings, but that’s what fuels his drive to grow! 💪",
      7: "Wira’s got some serious frontend skills — HTML, CSS, JavaScript, and responsive design are his playground!",
      8: "He’s built quite a few cool projects, including me — this chatbot you're chatting with!",
      9: "Wanna reach out to him? You can find him on GitHub or visit his portfolio site!",
      10: "Right now, he’s diving deep into advanced JavaScript and React — leveling up like a true frontend warrior! ⚔️🔥"
    };
    botReply(responses[index] || "I'm not sure how to respond to that yet.");
  }, 500);
}
