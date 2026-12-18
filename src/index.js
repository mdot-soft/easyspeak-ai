const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json",
      ...corsHeaders
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: corsHeaders });
    }

    if (path === "/api/health") {
      return json({
        success: true,
        app: "EASYSPEAK AI",
        database: env.DB ? "configured" : "missing",
        ai: env.AI ? "configured" : "missing"
      });
    }

    if (path === "/api/chat" && request.method === "POST") {
      try {
        if (!env.AI) {
          return json({
            success: false,
            error: "AI binding missing"
          }, 500);
        }

        const body = await request.json();
        const message = String(body.message || "").trim();
        const language = body.language || "Hindi";

        if (!message) {
          return json({
            success: false,
            error: "Please enter a message."
          }, 400);
        }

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
          {
            role: "user",
            content: message
          }
        ];

        const result = await env.AI.run(
          "@cf/meta/llama-3.1-8b-instruct-fast",
          {
            messages,
            max_tokens: 500,
            temperature: 0.6
          }
        );

        return json({
          success: true,
          reply: result.response || "Please try again."
        });

      } catch (error) {
        return json({
          success: false,
          error: "AI service error. Please try again."
        }, 500);
      }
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
      return json({
        success: false,
        error: "API route not found"
      }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
