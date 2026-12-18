// ==========================================
// EASYSPEAK AI - CLOUDFLARE WORKER API
// ==========================================

const ALLOWED_LANGUAGES = ["Hindi", "Urdu", "Marathi"];
const DEFAULT_LANGUAGE = "Hindi";
const MAX_MESSAGE_LENGTH = 500;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

async function handleChat(request, env) {
  if (!env.AI) {
    return json({ success: false, error: "AI service is not configured." }, 500);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ success: false, error: "Invalid request." }, 400);
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return json({ success: false, error: "Please enter a message." }, 400);
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return json(
      {
        success: false,
        error: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`
      },
      400
    );
  }

  const language = ALLOWED_LANGUAGES.includes(body.language)
    ? body.language
    : DEFAULT_LANGUAGE;

  const messages = [
    {
      role: "system",
      content: `You are EasySpeak AI, a friendly English teacher.

Teach beginners in simple English.
Explain difficult things in ${language}.
Correct grammar mistakes politely.
Give the correct English sentence.
Explain vocabulary with examples.
Encourage the student to speak English.
Keep answers easy and practical.`
    },
    { role: "user", content: message }
  ];

  try {
    const result = await env.AI.run("@cf/meta/llama-3.1-8b-instruct-fast", {
      messages,
      max_tokens: 500,
      temperature: 0.6
    });

    const reply =
      typeof result?.response === "string" ? result.response.trim() : "";

    return json({ success: true, reply: reply || "Please try again." });
  } catch (error) {
    console.error("AI chat error:", error);
    return json(
      { success: false, error: "AI service error. Please try again." },
      500
    );
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path === "/api/health") {
      return json({
        success: true,
        app: "EASYSPEAK AI",
        database: env.DB ? "configured" : "missing",
        ai: env.AI ? "configured" : "missing"
      });
    }

    if (path === "/api/chat") {
      if (request.method !== "POST") {
        return json({ success: false, error: "Method not allowed." }, 405);
      }
      return handleChat(request, env);
    }

    if (path === "/api/config") {
      return json({
        success: true,
        appName: "EasySpeak AI",
        tagline: "Learn English. Speak Confidently.",
        aiConfigured: Boolean(env.AI)
      });
    }

    if (path.startsWith("/api/")) {
      return json({ success: false, error: "API route not found." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
