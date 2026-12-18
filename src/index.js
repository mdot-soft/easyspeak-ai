const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders }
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
        database: env.DB ? "configured" : "missing"
      });
    }

    if (path === "/api/config") {
      return json({
        success: true,
        appName: "EasySpeak",
        tagline: "Learn English. Speak Confidently.",
        supportedLanguages: ["Hindi", "Urdu", "Marathi", "English"],
        aiConfigured: Boolean(env.AI_API_KEY)
      });
    }

    if (path === "/api/progress" && request.method === "GET") {
      // Authentication and user scoping will be added in the next setup phase.
      return json({ success: true, message: "Progress API scaffold is ready." });
    }

    if (path.startsWith("/api/")) {
      return json({ success: false, error: "API route not implemented yet." }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
