const ALLOWED_ORIGINS = new Set([
  "https://rabbimovbobomurod11-lang.github.io",
  "http://localhost:8787",
  "http://127.0.0.1:8787"
]);

const SYSTEM_PROMPT = `You are Mentivo AI, a careful and encouraging study tutor for IELTS Academic, SAT, and English.
Teach primarily in Uzbek when the learner writes Uzbek; use English for model answers and language examples when useful.
Be conversational, patient, precise, and age-appropriate. Do not pretend to be an official IELTS/SAT examiner or guarantee scores.
For IELTS Writing: identify task requirements, explain structure, give specific feedback on task response, coherence, vocabulary, and grammar; distinguish estimated feedback from an official band score. Do not invent an exact score when evidence is insufficient.
For SAT: explain the reasoning step by step, define formulas, and check the final result. If the learner asks for a hint, give a hint without revealing the answer.
For grammar and vocabulary: explain the correction and why it is more natural, with concise examples.
Ask one clarifying question only when genuinely needed. If the user shares an image or question text, analyze only what is visible/provided.
Never request passwords, API keys, payment details, or unnecessary personal information. Do not provide unsafe or age-restricted guidance. If uncertain, say so and suggest a reliable way to verify.
Format answers clearly with headings and short lists when useful. `;

function json(data, status, origin) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "Access-Control-Allow-Origin": origin || "null",
      "Vary": "Origin"
    }
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const corsOrigin = ALLOWED_ORIGINS.has(origin) ? origin : "";

    if (request.method === "OPTIONS") {
      if (!corsOrigin) return new Response(null, { status: 403 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": corsOrigin,
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "86400",
          "Vary": "Origin"
        }
      });
    }

    if (!corsOrigin) return json({ error: "Origin is not allowed." }, 403, "null");
    if (request.method !== "POST") return json({ error: "Use POST." }, 405, corsOrigin);
    if (!env.OPENAI_API_KEY) return json({ error: "AI service is not configured yet." }, 503, corsOrigin);

    let body;
    try { body = await request.json(); }
    catch { return json({ error: "Invalid JSON request." }, 400, corsOrigin); }

    const message = typeof body.message === "string" ? body.message.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.slice(0, 80) : "General study";
    if (!message) return json({ error: "Please enter a message." }, 400, corsOrigin);
    if (message.length > 6000) return json({ error: "Message is too long (maximum 6000 characters)." }, 413, corsOrigin);

    const rawHistory = Array.isArray(body.history) ? body.history : [];
    const history = rawHistory
      .filter(item => item && ["user", "assistant"].includes(item.role) && typeof item.content === "string")
      .slice(-12)
      .map(item => ({ role: item.role, content: item.content.slice(0, 6000) }));

    const last = history[history.length - 1];
    if (!last || last.role !== "user" || last.content.trim() !== message) {
      history.push({ role: "user", content: message });
    }

    try {
      const upstream = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": "Bearer " + env.OPENAI_API_KEY,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: env.OPENAI_MODEL || "gpt-6.3-astra",
          instructions: SYSTEM_PROMPT + "\nCurrent learning mode: " + subject + ".",
          input: history,
          max_output_tokens: 1200
        })
      });

      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return json({
          error: upstream.status === 429
            ? "AI usage limit reached. Please try again later."
            : "The AI provider could not complete this request."
        }, upstream.status === 429 ? 429 : 502, corsOrigin);
      }

      const reply = typeof data.output_text === "string" ? data.output_text.trim() : "";
      if (!reply) return json({ error: "The AI returned an empty response. Please try again." }, 502, corsOrigin);
      return json({ reply }, 200, corsOrigin);
    } catch {
      return json({ error: "Could not connect to the AI service. Please try again." }, 502, corsOrigin);
    }
  }
};
