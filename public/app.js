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

document.getElementById("startBtn")?.addEventListener("click", () => {
document.getElementById("learning")?.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("practiceBtn")?.addEventListener("click", () => {
document.getElementById("practice")?.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("loginBtn")?.addEventListener("click", () => {
notify("Student login coming soon!");
});

const micBtn = document.getElementById("micBtn");

micBtn?.addEventListener("click", () => {
if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
notify("Voice recognition is not supported in this browser.");
return;
}

const SpeechRecognition =
window.SpeechRecognition || window.webkitSpeechRecognition;

const recognition = new SpeechRecognition();
recognition.lang = "en-IN";
recognition.interimResults = false;

recognition.onresult = (event) => {
const input = document.getElementById("chatInput");
if (input) {
input.value = event.results[0][0].transcript;
sendMessage();
}
};

recognition.onerror = () => notify("Microphone error. Please try again.");
recognition.start();
});

async function sendMessage() {
const input = document.getElementById("chatInput");
const chatBox = document.getElementById("chatMessages");
const sendBtn = document.getElementById("sendBtn");

if (!input || !chatBox) {
notify("Chat interface is not available yet.");
return;
}

const message = input.value.trim();
if (!message) return;

const userMessage = document.createElement("div");
userMessage.className = "user-message";
userMessage.textContent = message;
chatBox.appendChild(userMessage);

input.value = "";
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
language: "Hindi"
})
});

const data = await response.json();
loading.remove();

const reply = document.createElement("div");
reply.className = "ai-message";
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

document.getElementById("sendBtn")?.addEventListener("click", sendMessage);

document.getElementById("chatInput")?.addEventListener("keydown", (event) => {
if (event.key === "Enter") sendMessage();
});

fetch("/api/config")
.then(response => response.json())
.then(data => {
if (!data.success) notify("Configuration error.");
})
.catch(() => notify("Backend connection failed."));
