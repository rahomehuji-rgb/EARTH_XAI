exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method not allowed" };
  try {
    const { message, agent } = JSON.parse(event.body || "{}");
    if (!message || typeof message !== "string" || message.length > 1000)
      return { statusCode: 400, body: JSON.stringify({ reply: "Please send a shorter message." }) };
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
    const reply = d.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I could not answer now. Please try again later.";
    return { statusCode: 200, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reply }) };
  } catch (e) {
    return { statusCode: 500, body: JSON.stringify({ reply: "Something went wrong. Please try again." }) };
  }
};
