// ==========================================
// EASYSPEAK AI - CLOUDFLARE WORKER API
// Powered by M DOT SOFT
// ==========================================

const ALLOWED_LANGUAGES = ["Hindi", "Urdu", "Marathi"];
const DEFAULT_LANGUAGE = "Hindi";
const MAX_MESSAGE_LENGTH = 500;
const MAX_HISTORY_ITEMS = 6;
const MAX_HISTORY_CONTENT = 1000;

// Verify this model name in your Cloudflare Workers AI model list before deploying.
const AI_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" }
  });
}

// Keep only valid, recent chat history sent by the frontend.
function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];

  return rawHistory
    .filter(
      (item) =>
        item &&
        (item.role === "user" || item.role === "assistant") &&
        typeof item.content === "string" &&
        item.content.trim() !== ""
    )
    .slice(-MAX_HISTORY_ITEMS)
    .map((item) => ({
      role: item.role,
      content: item.content.slice(0, MAX_HISTORY_CONTENT)
    }));
}

const languageInstructions = {
  Hindi: `
Explain in natural, simple Hindi using Devanagari script.
Use correct Hindi vocabulary.
Never use Urdu words accidentally.
`,

  Urdu: `
Explain in natural, grammatically correct Urdu using Urdu script only (no Hindi or Devanagari).
Keep English words and letters in English script (Roman letters).
Use standard Pakistani Urdu vocabulary.
Always use "لفظ" for the English word "word".
Never translate "word" as "گناہ".
Use "جملہ" for sentence, "مطلب" for meaning, and "سبق" for lesson.
Avoid unnatural or machine-translated Urdu.

English alphabet: there are 26 letters. 5 are vowels (A, E, I, O, U) and 21 are consonants.
When asked about letters, use ONLY these Urdu names:
A=اے, B=بی, C=سی, D=ڈی, E=ای, F=ایف, G=جی, H=ایچ, I=آئی, J=جے, K=کے, L=ایل, M=ایم,
N=این, O=او, P=پی, Q=کیو, R=آر, S=ایس, T=ٹی, U=یو, V=وی, W=ڈبلیو, X=ایکس, Y=وائی, Z=زیڈ

Ask exactly ONE question at the end of your answer.
`,

  Marathi: `
Explain in natural, simple Marathi using Devanagari script.
Use correct Marathi vocabulary and grammar.
`
};

function buildSystemPrompt(language) {
  return `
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
10. Never repeat the same lesson unnecessarily. Use the earlier conversation to continue from where the student stopped.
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
`;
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

  const history = sanitizeHistory(body.history);

  const messages = [
    { role: "system", content: buildSystemPrompt(language) },
    ...history,
    { role: "user", content: message }
  ];

  try {
    const result = await env.AI.run(AI_MODEL, {
      messages,
      max_tokens: 500,
      temperature: 0.4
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
