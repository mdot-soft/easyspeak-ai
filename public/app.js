// ==========================================
// EASYSPEAK AI - MAIN JAVASCRIPT
// Powered by M DOT SOFT
// ==========================================

const STORAGE_KEY = "easyspeak-progress-v2";
const MAX_MESSAGE_LENGTH = 500;

// ---------- Helpers ----------

const toast = document.getElementById("toast");

function notify(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(window.toastTimer);

  window.toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 3200);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getLanguage() {
  const selector = document.getElementById("explanationLanguage");

  return selector?.value || "Hindi";
}

// ---------- Basic Navigation ----------

document.getElementById("startBtn")?.addEventListener("click", () => {
  document.getElementById("learning")?.scrollIntoView({
    behavior: "smooth"
  });
});

document.getElementById("practiceBtn")?.addEventListener("click", () => {
  document.getElementById("practice")?.scrollIntoView({
    behavior: "smooth"
  });
});

document.getElementById("loginBtn")?.addEventListener("click", () => {
  notify("Student login coming soon!");
});

// ==========================================
// AI CHAT SYSTEM
// ==========================================

const chatInput = document.getElementById("chatInput");
const chatBox = document.getElementById("chatMessages");
const sendBtn = document.getElementById("sendBtn");

async function sendMessage() {
  if (!chatInput || !chatBox) {
    notify("Chat interface is not available yet.");
    return;
  }

  const message = chatInput.value.trim();

  if (!message) return;

  if (message.length > MAX_MESSAGE_LENGTH) {
    notify(`Please keep your message under ${MAX_MESSAGE_LENGTH} characters.`);
    return;
  }

  const selectedLanguage = getLanguage();
  const isUrdu = selectedLanguage === "Urdu";

  // Student message

  const userMessage = document.createElement("div");

  userMessage.className = "user-message";
  userMessage.textContent = message;
  userMessage.dir = isUrdu ? "rtl" : "ltr";

  chatBox.appendChild(userMessage);

  chatInput.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;

  if (sendBtn) sendBtn.disabled = true;

  // Loading message

  const loading = document.createElement("div");

  loading.className = "ai-message";
  loading.textContent = "EasySpeak AI is thinking...";
  loading.dir = isUrdu ? "rtl" : "ltr";

  chatBox.appendChild(loading);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify({
        message: message,
        language: selectedLanguage
      })
    });

    const data = await response.json();

    loading.remove();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "AI service error.");
    }

    const reply = document.createElement("div");

    reply.className = "ai-message";
    reply.textContent = data.reply;
    reply.dir = isUrdu ? "rtl" : "ltr";

    chatBox.appendChild(reply);

  } catch (error) {
    loading.remove();

    const errorMessage = document.createElement("div");

    errorMessage.className = "ai-message";
    errorMessage.textContent =
      error.message || "AI connection failed. Please try again.";

    chatBox.appendChild(errorMessage);

  } finally {
    if (sendBtn) sendBtn.disabled = false;

    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

sendBtn?.addEventListener("click", sendMessage);

chatInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    sendMessage();
  }
});

// ==========================================
// VOICE INPUT
// ==========================================

const micBtn = document.getElementById("micBtn");

micBtn?.addEventListener("click", () => {
  const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    notify("Voice recognition is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();

  const language = getLanguage();

  const voiceLanguages = {
    Hindi: "hi-IN",
    Urdu: "ur-PK",
    Marathi: "mr-IN"
  };

  recognition.lang = voiceLanguages[language] || "en-IN";
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    if (!chatInput) return;

    chatInput.value = event.results[0][0].transcript;

    sendMessage();
  };

  recognition.onerror = () => {
    notify("Microphone error. Please try again.");
  };

  recognition.onend = () => {
    if (micBtn) micBtn.disabled = false;
  };

  try {
    recognition.start();

    if (micBtn) micBtn.disabled = true;

    notify("Listening... Speak now.");

  } catch (error) {
    if (micBtn) micBtn.disabled = false;

    notify("Microphone could not start.");
  }
});

// ==========================================
// VERIFIED ALPHABET DATA
// ==========================================

const alphabet = [
  ["A", "اے", "ए", "ए"],
  ["B", "بی", "बी", "बी"],
  ["C", "سی", "सी", "सी"],
  ["D", "ڈی", "डी", "डी"],
  ["E", "ای", "ई", "ई"],
  ["F", "ایف", "एफ", "एफ"],
  ["G", "جی", "जी", "जी"],
  ["H", "ایچ", "एच", "एच"],
  ["I", "آئی", "आई", "आय"],
  ["J", "جے", "जे", "जे"],
  ["K", "کے", "के", "के"],
  ["L", "ایل", "एल", "एल"],
  ["M", "ایم", "एम", "एम"],
  ["N", "این", "एन", "एन"],
  ["O", "او", "ओ", "ओ"],
  ["P", "پی", "पी", "पी"],
  ["Q", "کیو", "क्यू", "क्यू"],
  ["R", "آر", "आर", "आर"],
  ["S", "ایس", "एस", "एस"],
  ["T", "ٹی", "टी", "टी"],
  ["U", "یو", "यू", "यू"],
  ["V", "وی", "वी", "वी"],
  ["W", "ڈبلیو", "डब्ल्यू", "डब्ल्यू"],
  ["X", "ایکس", "एक्स", "एक्स"],
  ["Y", "وائی", "वाई", "वाय"],
  ["Z", "زیڈ", "ज़ेड", "झेड"]
];

function alphabetPronunciation(letter) {
  const language = getLanguage();

  const index = {
    Urdu: 1,
    Hindi: 2,
    Marathi: 3
  }[language] ?? 2;

  return letter[index];
}

// ==========================================
// LESSON DATA - LEVEL 1
// ==========================================

const lessons = [

  // LESSON 1 - ALPHABET

  {
    title: "Lesson 1: English Alphabet",

    description: "Learn all 26 English letters and their pronunciation.",

    sections: [

      {
        heading: "🔤 The 26 English Letters",

        note: "English alphabet has 26 letters.",

        items: alphabet.map(letter => [
          letter[0],
          {
            Urdu: letter[1],
            Hindi: letter[2],
            Marathi: letter[3]
          }
        ])
      },

      {
        heading: "🅰️ Five Vowels",

        note: "There are five vowels in English: A, E, I, O, U.",

        items: [
          ["A", "Vowel"],
          ["E", "Vowel"],
          ["I", "Vowel"],
          ["O", "Vowel"],
          ["U", "Vowel"]
        ]
      },

      {
        heading: "🔠 Twenty-One Consonants",

        note: "The remaining 21 letters are consonants.",

        items: [
          ["B C D F G H J K L M N", "Consonants"],
          ["P Q R S T V W X Y Z", "Consonants"]
        ]
      }
    ],

    tasks: [
      "I learned all 26 English letters.",
      "I practised the pronunciation of A to Z.",
      "I memorised the five vowels.",
      "I understood the 21 consonants."
    ]
  },

  // LESSON 2 - GREETINGS

  {
    title: "Lesson 2: Greetings",

    description: "Learn how to greet people in English.",

    sections: [
      {
        heading: "👋 Common Greetings",

        items: [
          ["Hello", "Namaste / Salaam"],
          ["Good Morning", "Subah bakhair"],
          ["Good Afternoon", "Dopahar bakhair"],
          ["Good Evening", "Shaam bakhair"],
          ["Good Night", "Shab bakhair"]
        ]
      },

      {
        heading: "💬 Practice Sentences",

        items: [
          ["Hello! How are you?", "Namaste! Aap kaise hain?"],
          ["I am fine, thank you.", "Main theek hoon, shukriya."],
          ["Nice to meet you.", "Aapse milkar achha laga."]
        ]
      }
    ],

    tasks: [
      "I practised Hello and Good Morning.",
      "I practised How are you?",
      "I practised I am fine, thank you."
    ]
  },

  // LESSON 3 - SELF INTRODUCTION

  {
    title: "Lesson 3: Self Introduction",

    description: "Learn how to introduce yourself in English.",

    sections: [
      {
        heading: "🙋 Introduce Yourself",

        items: [
          ["My name is Ali.", "Mera naam Ali hai."],
          ["I am from India.", "Main India se hoon."],
          ["I live in Maharashtra.", "Main Maharashtra mein rehta hoon."],
          ["I am learning English.", "Main English seekh raha hoon."],
          ["Nice to meet you.", "Aapse milkar achha laga."]
        ]
      },

      {
        heading: "💬 Example Conversation",

        items: [
          ["A: What is your name?", "Aapka naam kya hai?"],
          ["B: My name is Ali.", "Mera naam Ali hai."],
          ["A: Where are you from?", "Aap kahan se hain?"],
          ["B: I am from India.", "Main India se hoon."]
        ]
      }
    ],

    tasks: [
      "I practised introducing myself.",
      "I practised asking someone's name.",
      "I practised saying where I am from."
    ]
  },

  // LESSON 4 - BASIC SENTENCES

  {
    title: "Lesson 4: Basic Sentences",

    description: "Learn simple English sentences for daily life.",

    sections: [
      {
        heading: "📘 Daily English Sentences",

        items: [
          ["I am happy.", "Main khush hoon."],
          ["I am busy.", "Main busy hoon."],
          ["I am ready.", "Main taiyaar hoon."],
          ["I understand.", "Main samajhta hoon."],
          ["I don't know.", "Mujhe nahi pata."],
          ["Please help me.", "Meri madad kijiye."],
          ["Thank you.", "Shukriya."],
          ["Come here.", "Yahan aaiye."],
          ["Wait a moment.", "Ek minute rukiye."],
          ["See you later.", "Baad mein milte hain."]
        ]
      }
    ],

    tasks: [
      "I read all ten sentences.",
      "I understood their meanings.",
      "I spoke five sentences aloud."
    ]
  },

  // LESSON 5 - EVERYDAY ENGLISH

  {
    title: "Lesson 5: Everyday English",

    description: "Use English in everyday situations.",

    sections: [
      {
        heading: "🏠 Everyday Conversations",

        items: [
          ["Where are you going?", "Aap kahan ja rahe hain?"],
          ["What are you doing?", "Aap kya kar rahe hain?"],
          ["Can you help me?", "Kya aap meri madad kar sakte hain?"],
          ["What time is it?", "Kitne baje hain?"],
          ["I will call you later.", "Main aapko baad mein call karunga."]
        ]
      },

      {
        heading: "💬 At a Shop",

        items: [
          ["Customer: How much is this?", "Ye kitne ka hai?"],
          ["Shopkeeper: It is 500 rupees.", "Ye 500 rupaye ka hai."],
          ["Customer: Can you give me a discount?", "Kya aap discount de sakte hain?"]
        ]
      }
    ],

    tasks: [
      "I practised everyday questions.",
      "I practised shop conversation.",
      "I spoke the sentences aloud."
    ]
  }
];

// ==========================================
// LESSON ENGINE
// ==========================================

const courseLesson = document.getElementById("courseLesson");
const lessonTitle = document.getElementById("lessonTitle");
const lessonDescription = document.getElementById("lessonDescription");
const lessonContent = document.getElementById("lessonContent");
const lessonProgress = document.getElementById("lessonProgress");
const lessonProgressBar = document.getElementById("lessonProgressBar");

const previousLessonBtn =
  document.getElementById("previousLessonBtn");

const nextLessonBtn =
  document.getElementById("nextLessonBtn");

let currentLesson = 0;

let progress = loadProgress();

function loadProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    return saved && typeof saved === "object" ? saved : {};

  } catch {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    notify("Progress could not be saved on this device.");
  }
}

function getLessonDone(index) {
  const tasks = lessons[index].tasks;

  const saved = Array.isArray(progress[index])
    ? progress[index]
    : [];

  return tasks.map((_, i) => saved[i] === true);
}

function allTasksDone() {
  return lessons.every((lesson, index) =>
    getLessonDone(index).every(Boolean)
  );
}

// ---------- Translation Helper ----------

function getMeaning(meaning) {
  if (typeof meaning === "string") {
    return meaning;
  }

  const language = getLanguage();

  return meaning?.[language] || meaning?.Hindi || "";
}

// ---------- Progress ----------

function updateOverallProgress() {
  const total = lessons.reduce(
    (sum, lesson) => sum + lesson.tasks.length,
    0
  );

  const done = lessons.reduce(
    (sum, _, index) =>
      sum + getLessonDone(index).filter(Boolean).length,
    0
  );

  const percentage = total
    ? Math.round((done / total) * 100)
    : 0;

  if (lessonProgress) {
    lessonProgress.textContent = percentage + "%";
  }

  if (lessonProgressBar) {
    lessonProgressBar.style.width = percentage + "%";
  }
}

// ---------- Render Lesson ----------

function renderLesson(index) {
  const lesson = lessons[index];

  if (!lesson) return;

  const done = getLessonDone(index);

  const language = getLanguage();

  const isUrdu = language === "Urdu";

  const sectionsHtml = lesson.sections
    .map(section => {

      const items = section.items
        .map(([english, meaning]) => {

          const translatedMeaning = getMeaning(meaning);

          return `
            <div class="lesson-word">
              <strong>${escapeHtml(english)}</strong>
              <span>${escapeHtml(translatedMeaning)}</span>
            </div>
          `;

        })
        .join("");

      const note = section.note
        ? `<p class="lesson-note">${escapeHtml(section.note)}</p>`
        : "";

      return `
        <div class="lesson-section-content">
          <h3>${escapeHtml(section.heading)}</h3>
          ${note}
          ${items}
        </div>
      `;

    })
    .join("<hr>");

  const tasksHtml = lesson.tasks
    .map((task, i) => `
      <label class="lesson-task-item">
        <input
          type="checkbox"
          class="lesson-task"
          data-task="${i}"
          ${done[i] ? "checked" : ""}
        >
        ${escapeHtml(task)}
      </label>
      <br><br>
    `)
    .join("");

  if (lessonTitle) {
    lessonTitle.textContent = lesson.title;
  }

  if (lessonDescription) {
    lessonDescription.textContent = lesson.description;
  }

  if (lessonContent) {

    lessonContent.dir = isUrdu ? "rtl" : "ltr";

    lessonContent.innerHTML = `
      <div class="lesson-card">

        ${sectionsHtml}

        <hr>

        <h3>📝 Practice Tasks</h3>

        ${tasksHtml}

      </div>
    `;
  }
}

// ---------- Load Lesson ----------

function loadLesson(index) {
  if (!courseLesson || !lessons[index]) return;

  currentLesson = index;

  renderLesson(index);

  courseLesson.hidden = false;

  updateOverallProgress();

  if (previousLessonBtn) {
    previousLessonBtn.disabled = currentLesson === 0;
  }

  if (nextLessonBtn) {
    nextLessonBtn.disabled = false;

    nextLessonBtn.textContent =
      currentLesson === lessons.length - 1
        ? "Complete Course"
        : "Next Lesson";
  }

  courseLesson.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

// ---------- Save Task Completion ----------

lessonContent?.addEventListener("change", event => {

  const box = event.target;

  if (!box || !box.classList.contains("lesson-task")) {
    return;
  }

  const taskIndex = Number(box.dataset.task);

  const saved = Array.isArray(progress[currentLesson])
    ? progress[currentLesson]
    : [];

  saved[taskIndex] = box.checked;

  progress[currentLesson] = saved;

  saveProgress();

  updateOverallProgress();
});

// ---------- Course Buttons ----------

document.querySelectorAll(".course-btn").forEach(button => {

  button.addEventListener("click", () => {

    const level = Number(button.dataset.level);

    if (level === 1) {
      loadLesson(0);
    } else {
      notify("This course level is coming soon!");
    }

  });

});

// ---------- Language Change ----------

document.getElementById("explanationLanguage")
  ?.addEventListener("change", () => {

    if (courseLesson && !courseLesson.hidden) {
      renderLesson(currentLesson);
    }

    notify("Learning language updated!");
  });

// ---------- Previous Lesson ----------

previousLessonBtn?.addEventListener("click", () => {

  if (currentLesson > 0) {
    loadLesson(currentLesson - 1);
  }

});

// ---------- Next Lesson ----------

nextLessonBtn?.addEventListener("click", () => {

  if (currentLesson < lessons.length - 1) {

    loadLesson(currentLesson + 1);

    return;
  }

  if (!allTasksDone()) {

    notify("Please complete all practice tasks first.");

    return;
  }

  notify("🎉 Congratulations! You completed English Basics!");

  nextLessonBtn.textContent = "Course Completed";

  nextLessonBtn.disabled = true;

});

// ==========================================
// BACKEND CONFIGURATION CHECK
// ==========================================

fetch("/api/config")
  .then(response => {

    if (!response.ok) {
      throw new Error("Configuration error");
    }

    return response.json();

  })
  .then(data => {

    if (!data.success) {
      notify("Configuration error.");
    }

  })
  .catch(() => {

    notify("Backend connection failed.");

  });

// ==========================================
// EASYSPEAK AI READY
// POWERED BY M DOT SOFT
// ==========================================
// EasySpeak AI PWA Registration
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/sw.js")
      .then((registration) => {
        console.log("EasySpeak AI PWA Ready:", registration.scope);
      })
      .catch((error) => {
        console.error("PWA Registration Failed:", error);
      });
  });
}
