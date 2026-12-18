// ==========================================
// EASYSPEAK AI - MAIN JAVASCRIPT
// Powered by M DOT SOFT
// ==========================================

const STORAGE_KEY = "easyspeak-progress-v1";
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

// ---------- Basic navigation ----------

document.getElementById("startBtn")?.addEventListener("click", () => {
  document.getElementById("learning")?.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("practiceBtn")?.addEventListener("click", () => {
  document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("loginBtn")?.addEventListener("click", () => {
  notify("Student login coming soon!");
});

// ---------- AI chat ----------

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

  const userMessage = document.createElement("div");
  userMessage.className = "user-message";
  userMessage.textContent = message;
  chatBox.appendChild(userMessage);

  chatInput.value = "";
  chatBox.scrollTop = chatBox.scrollHeight;

  if (sendBtn) sendBtn.disabled = true;

  const loading = document.createElement("div");
  loading.className = "ai-message";
  loading.textContent = "EasySpeak AI is thinking...";
  chatBox.appendChild(loading);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
  message,
  language: document.getElementById("explanationLanguage")?.value || "Hindi"
})

    const data = await response.json();
    loading.remove();
const reply = document.createElement("div");
reply.className = "ai-message";

const selectedLanguage =
  document.getElementById("explanationLanguage")?.value || "Hindi";

reply.dir = selectedLanguage === "Urdu" ? "rtl" : "ltr";

reply.textContent = data.success
  ? data.reply
  : data.error || "Please try again.";
    chatBox.appendChild(reply);
  } catch (error) {
    loading.remove();
    notify("AI connection failed. Please try again.");
  } finally {
    if (sendBtn) sendBtn.disabled = false;
    chatBox.scrollTop = chatBox.scrollHeight;
  }
}

sendBtn?.addEventListener("click", sendMessage);

chatInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") sendMessage();
});

// ---------- Voice input ----------

const micBtn = document.getElementById("micBtn");

micBtn?.addEventListener("click", () => {
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SpeechRecognition) {
    notify("Voice recognition is not supported in this browser.");
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = "en-IN";
  recognition.interimResults = false;

  recognition.onresult = (event) => {
    if (!chatInput) return;
    chatInput.value = event.results[0][0].transcript;
    sendMessage();
  };

  recognition.onerror = () => notify("Microphone error. Please try again.");

  recognition.start();
  notify("Listening... Speak in English.");
});

// ==========================================
// LESSON DATA - LEVEL 1: ENGLISH BASICS
// Each item is [English, Hindi/Urdu meaning]
// ==========================================

const lessons = [
  {
    title: "Lesson 1: Greetings",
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
  {
    title: "Lesson 2: Self Introduction",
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
  {
    title: "Lesson 3: Basic Sentences",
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
  {
    title: "Lesson 4: Everyday English",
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
// Progress is saved in the browser (localStorage)
// so checkboxes stay ticked after a page refresh.
// ==========================================

const courseLesson = document.getElementById("courseLesson");
const lessonTitle = document.getElementById("lessonTitle");
const lessonDescription = document.getElementById("lessonDescription");
const lessonContent = document.getElementById("lessonContent");
const lessonProgress = document.getElementById("lessonProgress");
const lessonProgressBar = document.getElementById("lessonProgressBar");
const previousLessonBtn = document.getElementById("previousLessonBtn");
const nextLessonBtn = document.getElementById("nextLessonBtn");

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
    // Storage may be blocked (private mode). Progress still works for this visit.
  }
}

function getLessonDone(index) {
  const tasks = lessons[index].tasks;
  const saved = Array.isArray(progress[index]) ? progress[index] : [];
  return tasks.map((_, i) => saved[i] === true);
}

function allTasksDone() {
  return lessons.every((_, index) => getLessonDone(index).every(Boolean));
}

function updateOverallProgress() {
  const total = lessons.reduce((sum, lesson) => sum + lesson.tasks.length, 0);
  const done = lessons.reduce(
    (sum, _, index) => sum + getLessonDone(index).filter(Boolean).length,
    0
  );
  const percentage = total ? Math.round((done / total) * 100) : 0;

  if (lessonProgress) lessonProgress.textContent = percentage + "%";
  if (lessonProgressBar) lessonProgressBar.style.width = percentage + "%";
}

function renderLesson(index) {
  const lesson = lessons[index];
  const done = getLessonDone(index);

  const sectionsHtml = lesson.sections
    .map((section) => {
      const items = section.items
        .map(
          ([en, meaning]) =>
            `<p><strong>${escapeHtml(en)}</strong> — ${escapeHtml(meaning)}</p>`
        )
        .join("");
      return `<h3>${escapeHtml(section.heading)}</h3>${items}`;
    })
    .join("<hr>");

  const tasksHtml = lesson.tasks
    .map(
      (task, i) => `
        <label class="lesson-task-item">
          <input type="checkbox" class="lesson-task" data-task="${i}" ${done[i] ? "checked" : ""}>
          ${escapeHtml(task)}
        </label>
        <br><br>`
    )
    .join("");

  if (lessonTitle) lessonTitle.textContent = lesson.title;
  if (lessonDescription) lessonDescription.textContent = lesson.description;
  if (lessonContent) {
    lessonContent.innerHTML = `
      <div class="lesson-card">
        ${sectionsHtml}
        <hr>
        <h3>📝 Practice Task</h3>
        ${tasksHtml}
      </div>`;
  }
}

function loadLesson(index) {
  if (!courseLesson || !lessons[index]) return;

  currentLesson = index;
  renderLesson(index);

  courseLesson.hidden = false;
  updateOverallProgress();

  if (previousLessonBtn) previousLessonBtn.disabled = currentLesson === 0;
  if (nextLessonBtn) {
    nextLessonBtn.disabled = false;
    nextLessonBtn.textContent =
      currentLesson === lessons.length - 1 ? "Complete Course" : "Next Lesson";
  }

  courseLesson.scrollIntoView({ behavior: "smooth", block: "start" });
}

// Save checkbox changes (event delegation, since lesson HTML is re-rendered)
lessonContent?.addEventListener("change", (event) => {
  const box = event.target;
  if (!box.classList.contains("lesson-task")) return;

  const taskIndex = Number(box.dataset.task);
  const saved = Array.isArray(progress[currentLesson]) ? progress[currentLesson] : [];
  saved[taskIndex] = box.checked;
  progress[currentLesson] = saved;

  saveProgress();
  updateOverallProgress();
});

// Course buttons
document.querySelectorAll(".course-btn").forEach((button) => {
  button.addEventListener("click", () => {
    const level = Number(button.dataset.level);
    if (level === 1) {
      loadLesson(0);
    } else {
      notify("This course level is coming soon!");
    }
  });
});

previousLessonBtn?.addEventListener("click", () => {
  if (currentLesson > 0) loadLesson(currentLesson - 1);
});

nextLessonBtn?.addEventListener("click", () => {
  if (currentLesson < lessons.length - 1) {
    loadLesson(currentLesson + 1);
    return;
  }

  if (!allTasksDone()) {
    notify("Please tick all practice tasks to complete the course.");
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
  .then((response) => response.json())
  .then((data) => {
    if (!data.success) notify("Configuration error.");
  })
  .catch(() => notify("Backend connection failed."));

// ==========================================
// EASYSPEAK AI READY
// ==========================================
