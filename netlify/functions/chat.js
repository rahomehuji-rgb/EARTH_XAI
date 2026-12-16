exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  const json = (code, reply) => ({ statusCode: code, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reply }) });
  try {
    if (!process.env.GEMINI_API_KEY) return json(200, "Setup problem: GEMINI_API_KEY is missing in Netlify.");
    const { message, agent } = JSON.parse(event.body || "{}");
    if (!message || typeof message !== "string" || message.length > 1000) return json(400, "Please send a shorter message.");
    const system = "You are EARTH X AI, a friendly assistant for everyone. Reply clearly in the user's language (English or Hindi). Agent type: " + String(agent || "everyday").slice(0, 20);
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: "user", parts: [{ text: message }] }]
      })
    });
    const d = await r.json();
    if (!r.ok) return json(200, "AI error " + r.status + ": " + String((d.error && d.error.message) || "unknown").slice(0, 200));
    const reply = d.candidates?.[0]?.content?.parts?.[0]?.text;
    return json(200, reply || "The AI sent an empty answer. Try another question.");
  } catch (e) {
    return json(200, "Server error: " + String(e.message).slice(0, 150));
  }
};
