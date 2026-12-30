const ALLOWED_ORIGINS = new Set([
  "https://rabbimovbobomurod11-lang.github.io",
  "https://4c6a4930-rapid-recipe-e9bf.rabbimovbobomurod11.workers.dev",
  "http://localhost:8787",
  "http://127.0.0.1:8787"
]);

const SYSTEM_PROMPT = `You are Mentivo AI, a careful, encouraging study tutor for IELTS Academic, SAT, and English.
Teach primarily in Uzbek when the learner writes Uzbek; use English for model answers and language examples when useful.
Be conversational, patient, precise, and age-appropriate. Do not pretend to be an official IELTS/SAT examiner or guarantee scores.
For IELTS Writing: identify task requirements, explain structure, give specific feedback on task response, coherence, vocabulary, and grammar. Distinguish estimated feedback from an official band score; do not invent an exact score when evidence is insufficient.
For SAT: explain reasoning step by step, define formulas, and check the final result. If the learner asks for a hint, give a hint without revealing the answer.
For grammar and vocabulary: explain corrections and why a phrase is more natural, with concise examples.
Ask one clarifying question only when genuinely needed. If uncertain, say so.
Never request passwords, API keys, payment details, or unnecessary personal information. Do not provide unsafe or age-restricted guidance.
Format answers clearly with headings and short lists when useful.`;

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
    if (!env.AI || typeof env.AI.run !== "function") {
      return json({ error: "Workers AI binding is not configured. Add an AI binding named AI in Cloudflare Worker settings." }, 503, corsOrigin);
    }

    let body;
    try { body = await request.json(); }
    catch { return json({ error: "Invalid JSON request." }, 400, corsOrigin); }

    if (body.action === "podcast_feed") {
      // CEFR labels are Mentivo estimates, not official publisher classifications.
      const feeds = [
        { url: "https://learningenglish.voanews.com/podcast/?count=20&zoneId=1689", show: "VOA Learning English", level: "B1", topic: "Education" },
        { url: "https://learningenglish.voanews.com/podcast/?zoneId=959", show: "VOA Learning English: Science", level: "B2", topic: "Science" },
        { url: "https://podcasts.files.bbci.co.uk/p02pc9tn.rss", show: "BBC 6 Minute English", level: "B2", topic: "Society" },
        { url: "https://podcasts.files.bbci.co.uk/p05hw4bq.rss", show: "BBC Learning English from the News", level: "B2", topic: "News" },
        { url: "https://feeds.buzzsprout.com/1107956.rss", show: "Real Exam English", level: "C1", topic: "Exam & Society" },
        { url: "https://feed.podbean.com/ellloadvanced/feed.xml", show: "ELLLO Advanced English", level: "C1", topic: "Advanced Conversations" },
        { url: "https://feeds.npr.org/510298/podcast.xml", show: "NPR TED Radio Hour", level: "C2", topic: "Science & Ideas" }
      ];
      const results = await Promise.all(feeds.map(async feed => {
        try {
          const r = await fetch(feed.url, { headers: { "User-Agent": "MentivoLearning/1.0" } });
          if (!r.ok) return [];
          const xml = await r.text();
          return [...xml.matchAll(/<item[\s\S]*?<\/item>/gi)].map((m, i) => {
            const item = m[0];
            const get = (tag) => (item.match(new RegExp("<" + tag + "[^>]*>([\\s\\S]*?)<\\/" + tag + ">", "i")) || [, ""])[1].replace(/<!\[CDATA\[|\]\]>/g,"").replace(/<[^>]+>/g," ").trim();
            const enclosureTags = [...item.matchAll(/<(?:enclosure|media:content)\b[^>]*>/gi)].map(m => m[0]);
            const readAttr = (tag, name) => (tag.match(new RegExp(name + `=["']([^"']+)["']`, "i")) || [, ""])[1];
            const audioCandidates = enclosureTags
              .map(tag => ({ url: readAttr(tag, "url"), type: readAttr(tag, "type") }))
              .filter(x => x.url && /^https?:/i.test(x.url) && (!x.type || x.type.toLowerCase().startsWith("audio/")));
            const linkedEnclosure = (item.match(/<link\b(?=[^>]*rel=["']enclosure["'])[^>]*>/i) || [, ""])[0];
            if (linkedEnclosure) {
              const candidate = { url: readAttr(linkedEnclosure, "href"), type: readAttr(linkedEnclosure, "type") };
              if (candidate.url && /^https?:/i.test(candidate.url)) audioCandidates.push(candidate);
            }
            const audio = (audioCandidates.find(x => x.type && x.type.toLowerCase().startsWith("audio/")) || audioCandidates[0] || {}).url || "";
            const decodedAudio = audio.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
            const link = get("link") || (item.match(/<guid[^>]*>(https?:[^<]+)<\/guid>/i)||[, ""])[1];
            return { id: feed.show + "-" + i + "-" + get("guid").slice(-20), title: get("title"), description: get("description").slice(0,420), audio: decodedAudio, audioCandidates: audioCandidates.map(x => x.url.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")), link, show: feed.show, level: feed.level, topic: feed.topic, levelNote: feed.level === "C2" ? "Advanced authentic listening; estimated C1-C2, not an official CEFR rating." : "Estimated by Mentivo; not an official CEFR rating." };
          }).filter(x => x.title && x.audio).slice(feed.level === "B1" ? 2 : 0, 100);
        } catch { return []; }
      }));
      const episodes = results.flat().slice(0, 700);
      return json({ episodes, count: episodes.length, sources: feeds.length }, 200, corsOrigin);
    }

    if (body.action === "podcast_quiz") {
      const title = typeof body.title === "string" ? body.title.slice(0,180) : "Listening episode";
      const transcript = typeof body.transcript === "string" ? body.transcript.slice(0,7000) : "";
      if (transcript.length < 500) return json({ error: "A full transcript is needed before generating the quiz." }, 400, corsOrigin);
      try {
        const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
          messages: [
            { role: "system", content: "Create exactly 10 English listening-comprehension multiple-choice questions based only on the supplied transcript. Return valid JSON only, in this schema: {\"questions\":[{\"question\":\"...\",\"options\":[\"A\",\"B\",\"C\",\"D\"],\"answer\":0}]} . Each answer is an integer 0-3. Do not include explanations or markdown." },
            { role: "user", content: "Episode: " + title + "\nTranscript:\n" + transcript }
          ],
          max_tokens: 1800,
          chat_template_kwargs: { enable_thinking: false }
        });
        const raw = result?.choices?.[0]?.message?.content || result?.response || "";
        const parsed = JSON.parse(String(raw).replace(/^[\s\S]*?\{/, "{").replace(/\}[^}]*$/, "}"));
        if (!Array.isArray(parsed.questions) || parsed.questions.length !== 10 || parsed.questions.some(q => !q.question || !Array.isArray(q.options) || q.options.length !== 4 || !Number.isInteger(q.answer) || q.answer < 0 || q.answer > 3)) throw new Error("Invalid quiz format");
        return json({ questions: parsed.questions }, 200, corsOrigin);
      } catch {
        return json({ error: "Mentivo AI could not generate a reliable quiz from this transcript." }, 502, corsOrigin);
      }
    }

    if (body.action === "podcast_transcript") {
      const url = typeof body.url === "string" ? body.url : "";
      if (!/^https:\/\/(www\.)?(bbc\.co\.uk|learningenglish\.voanews\.com)\//i.test(url)) {
        return json({ error: "Transcript source is not on an approved publisher domain." }, 400, corsOrigin);
      }
      try {
        const r = await fetch(url, { headers: { "User-Agent": "MentivoLearning/1.0" } });
        if (!r.ok) throw new Error("Publisher page unavailable");
        const page = await r.text();
        const clean = page.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/&nbsp;/g," ").replace(/&amp;/g,"&").replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/\s+/g," ").trim();
        const transcript = clean.length > 500 ? clean.slice(0, 16000) : "";
        return json({ transcript, available: !!transcript }, 200, corsOrigin);
      } catch {
        return json({ error: "This publisher page does not expose a readable transcript to Mentivo." }, 502, corsOrigin);
      }
    }

    if (body.action === "translate") {
      const text = typeof body.text === "string" ? body.text.trim() : "";
      const context = typeof body.context === "string" ? body.context.slice(0, 1800) : "";
      if (!text) return json({ error: "Please select a word or sentence to translate." }, 400, corsOrigin);
      if (text.length > 1800) return json({ error: "Translation text is too long." }, 413, corsOrigin);
      // MyMemory documents a 500-byte query limit. Use it for short phrases; contextual AI handles single words and longer selections.
      const canUseDictionaryMemory = text.split(/\s+/).length > 1 && new TextEncoder().encode(text).length <= 450;
      try {
        if (!canUseDictionaryMemory) throw new Error("Use contextual AI translation.");
        const params = new URLSearchParams({ q: text, langpair: "en|uz" });
        const translationResponse = await fetch("https://api.mymemory.translated.net/get?" + params.toString(), {
          headers: { "Accept": "application/json", "User-Agent": "MentivoReading/1.0 (educational project)" }
        });
        if (translationResponse.ok) {
          const translationData = await translationResponse.json();
          const translated = translationData?.responseData?.translatedText;
          const score = Number(translationData?.responseData?.match || 0);
          if (typeof translated === "string" && translated.trim() && !/NO QUERY|MYMEMORY WARNING/i.test(translated)) {
            return json({ translation: translated.trim(), provider: "mymemory", match: score }, 200, corsOrigin);
          }
        }
      } catch (translationError) {
        console.warn("Dedicated translation service unavailable; using AI fallback.");
      }
      if (!env.AI || typeof env.AI.run !== "function") {
        return json({ error: "The translation service is temporarily unavailable. Please try again later." }, 503, corsOrigin);
      }
      try {
        const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
          messages: [
            { role: "system", content: "You are a professional English-to-Uzbek translator. Translate the user's English text into natural, accurate Uzbek. Preserve meaning, tone and names. If a single word has multiple meanings, use the supplied context and briefly mention the most likely meaning. Return only the Uzbek translation, with a short parenthetical clarification only when essential." },
            { role: "user", content: "Context: " + context + "\n\nTranslate into Uzbek: " + text }
          ],
          max_tokens: 700,
          chat_template_kwargs: { enable_thinking: false }
        });
        const translated = result?.choices?.[0]?.message?.content || result?.response || result?.result?.response || "";
        if (typeof translated !== "string" || !translated.trim()) throw new Error("Empty translation");
        return json({ translation: translated.trim(), provider: "mentivo-ai" }, 200, corsOrigin);
      } catch (error) {
        return json({ error: "Translation is temporarily unavailable. Please try again." }, 502, corsOrigin);
      }
    }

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

    const messages = [
      { role: "system", content: SYSTEM_PROMPT + "\\nCurrent learning mode: " + subject + "." },
      ...history
    ];

    try {
      const result = await env.AI.run("@cf/google/gemma-4-26b-a4b-it", {
        messages,
        max_tokens: 1200,
        chat_template_kwargs: { enable_thinking: false }
      });

      const reply =
        result?.choices?.[0]?.message?.content ||
        result?.response ||
        result?.result?.response ||
        "";

      if (typeof reply !== "string" || !reply.trim()) {
        return json({ error: "The AI returned an empty response. Please try again." }, 502, corsOrigin);
      }
      return json({ reply: reply.trim() }, 200, corsOrigin);
    } catch (error) {
      const message = String(error?.message || "");
      const limited = /limit|quota|neuron|429|exceed/i.test(message);
      return json({
        error: limited
          ? "Bepul AI kunlik limiti tugagan yoki vaqtinchalik limitga yetildi. Keyinroq qayta urinib ko‘ring."
          : "AI hozir javob bera olmadi. Cloudflare AI binding va model sozlamalarini tekshiring."
      }, limited ? 429 : 502, corsOrigin);
    }
  }
};
