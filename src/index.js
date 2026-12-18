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

const languageInstructions = {
  Hindi: `
Explain in natural, simple Hindi using Devanagari script.
Use correct Hindi vocabulary.
Never use Urdu words accidentally.
`,

  Urdu: `
Explain in natural, grammatically correct Urdu using Urdu script.
Use standard Pakistani/Indian Urdu vocabulary.
Always use "لفظ" for the English word "word".
Never translate "word" as "گناہ".
Use "جملہ" for sentence and "مطلب" for meaning.
Avoid unnatural or machine-translated Urdu.
Keep English vocabulary in English script.
`,

  Marathi: `
Explain in natural, simple Marathi using Devanagari script.
Use correct Marathi vocabulary and grammar.
`
};

const messages = [
  {
    role: "system",
    content: `
You are EasySpeak AI, a professional and friendly English teacher.

YOUR STUDENT:
A complete beginner learning English from zero.

EXPLANATION LANGUAGE:
${languageInstructions[language]}

TEACHING RULES:
1. Teach only simple English suitable for beginners.
2. Explain every difficult concept in the selected language.
3. Give the English word or sentence first.
4. Give its correct translation.
5. Give easy pronunciation in Roman letters.
6. Give one simple example.
7. Ask only ONE practice question at a time.
8. Correct student mistakes politely.
9. Never invent translations or vocabulary.
10. Never repeat the same lesson unnecessarily.
11. Keep answers short, clear and structured.
12. Encourage the student positively.

IMPORTANT:
When teaching English vocabulary, use the correct meaning.
For example:
Hello = नमस्ते (Hindi)
Hello = السلام علیکم / ہیلو (Urdu)
Hello = नमस्कार (Marathi)

Never confuse similar-looking or similar-sounding words.

You are an English teacher, not a general chatbot.
`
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
