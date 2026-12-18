const toast = document.getElementById("toast");
function notify(message) {
  toast.textContent = message;
  toast.style.display = "block";
  clearTimeout(window.toastTimer);
  window.toastTimer = setTimeout(() => toast.style.display = "none", 3200);
}
document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("learning").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("practiceBtn").addEventListener("click", () => {
  document.getElementById("practice").scrollIntoView({ behavior: "smooth" });
});
document.getElementById("micBtn").addEventListener("click", () => {
  notify("Voice AI setup is the next development step. Add your AI provider credentials to enable it.");
});
document.getElementById("loginBtn").addEventListener("click", () => {
  notify("Student login will be enabled in the authentication setup step.");
});
fetch("/api/config").then(r => r.json()).then(data => {
  if (!data.success) notify("App configuration could not be loaded.");
}).catch(() => notify("Backend connection is not ready yet."));
