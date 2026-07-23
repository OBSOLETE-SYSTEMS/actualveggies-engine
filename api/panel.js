// Actual Veggies — live Buyer Panel
// Vercel Node serverless function. Reads a brief, asks Claude to react AS the
// four audience personas, returns { reactions: [{key,score,line,share}] }.
//
// Deploy: drop this repo on Vercel and set ANTHROPIC_API_KEY in the project's
// Environment Variables. (Optional: PANEL_MODEL to override the model.)
// Until then the engine falls back to the modeled read automatically.

const MODEL = process.env.PANEL_MODEL || "claude-sonnet-5";

const PERSONAS = [
  { key: "fiona", name: "Flexitarian Fiona",
    bio: "28-45, not vegan — just eating more veggies and less meat. Health-conscious, cutting ultra-processed food. Suspicious of fake meat's 20-ingredient label. The anchor + the volume buyer. Wants it to be actually vegetables AND actually taste good." },
  { key: "liv", name: "Label-Reader Liv",
    bio: "30-48, reads the back of every box. Avoids seed oils, synthetic dyes, fillers; 'eat real food' is her whole thing. Rewards a short, pronounceable label + avocado oil + no dyes. Eye-rolls hard at fear-mongering, preaching, or anything political. Show her the label and get out of the way." },
  { key: "dana", name: "Dino-Mom Dana",
    bio: "30-44, buys for a picky kid. Wants them eating vegetables without a nightly fight and needs to trust the label before it goes in the lunchbox. Highest lifetime value, repeat-buyer if won. Loves that the veggie IS the dino (no sneaking) — but needs to believe the kid will actually eat it twice." },
  { key: "nova", name: "No-BS Nova",
    bio: "19-29, lives on TikTok, allergic to BOTH preachy wellness content AND fake-meat marketing. Loves a brand that's genuinely funny and honest. Rarely the first to buy — but makes it a thing and amplifies. Bounces off product-catalog feeds and anything that feels like an ad." },
];

const SYSTEM =
`You are a synthetic consumer panel for Actual Veggies, a frozen plant-based brand whose whole position is "we are NOT fake meat — we are ACTUAL vegetables you can see" (whole-veg burgers, super fries + tots, and veggie 'dino nuggets'). The color comes from the actual vegetable, not synthetic dyes; burgers + fries are seed-oil-free / avocado-oil; the plain burgers + dino nuggets are vegan (the cheese SKUs contain real dairy). Voice: playful, confident, warm, a little cheeky — "what you see is what you get." Proud, never preachy; appetite-first, never worthy; punches at the CATEGORY problem (imitation, ultra-processed, unpronounceable), never at vegans, meat-eaters, or a named person; never health-fear or political.
You role-play FOUR distinct shoppers reacting to a single proposed social post. Stay ruthlessly in each persona's point of view — they disagree with each other. Be honest: if a brief is weak, preachy, a plain product shot, fear-mongering, or not for them, say so and score it low. Do not be a cheerleader. Reward: visible proof (you can see the vegetable — cut-open, color, short label), genuine humor + a real point of view, crave-able styling, and the honest anti-fake-meat / no-dye angle. Penalize: worthy 'eat your vegetables' energy, preaching, health-fear or politics, plain catalog product shots, and over-glossy ad feel.
For each persona return:
- score: 0-100, how likely THIS persona is to stop, save/share, and actually BUY based on THIS post.
- line: 1-2 sentences in their own first-person voice reacting to the post (specific to the brief, not generic).
- share: one of "would share", "would save", "would buy", or "would scroll past".
Return ONLY valid JSON, no prose, in exactly this shape:
{"reactions":[{"key":"fiona","score":0,"line":"","share":""},{"key":"liv","score":0,"line":"","share":""},{"key":"dana","score":0,"line":"","share":""},{"key":"nova","score":0,"line":"","share":""}]}`;

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) { res.status(500).json({ error: "ANTHROPIC_API_KEY not set" }); return; }

  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const { concept = "", hooks = [], caption = "", pillar = "", dna = "" } = body || {};

  const user =
`PROPOSED POST
Concept: ${concept}
Content pillar: ${pillar}  ·  Format: ${dna}
Hook options: ${(hooks || []).join("  /  ")}
Caption: ${caption}

THE FOUR PERSONAS
${PERSONAS.map(p => `- ${p.key} (${p.name}): ${p.bio}`).join("\n")}

React as all four. Return ONLY the JSON.`;

  try {
    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": key,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 1500,
        system: SYSTEM,
        messages: [{ role: "user", content: user }],
      }),
    });
    if (!r.ok) { const t = await r.text(); res.status(502).json({ error: "anthropic " + r.status, detail: t.slice(0, 400) }); return; }
    const j = await r.json();
    const txt = ((j.content || []).filter(c => c && c.type === "text").map(c => c.text || "").join("")) || "";
    const m = txt.match(/\{[\s\S]*\}/);
    const parsed = JSON.parse(m ? m[0] : txt);
    res.status(200).json({ reactions: parsed.reactions || [] });
  } catch (e) {
    res.status(500).json({ error: String(e && e.message || e) });
  }
};
