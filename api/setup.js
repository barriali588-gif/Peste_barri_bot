const TOKEN = process.env.BALE_BOT_TOKEN;
const API_URL = `https://tapi.bale.ai/bot${TOKEN}`;

async function baleApi(method, payload = {}) {
  const res = await fetch(`${API_URL}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export default async function handler(req, res) {
  try {
    const host = req.headers["x-forwarded-host"] || req.headers.host;
    const webhookUrl = `https://${host}/api/webhook`;

    const setWebhook = await baleApi("setWebhook", { url: webhookUrl });

    const setMyCommands = await baleApi("setMyCommands", {
      commands: [
        { command: "start", description: "شروع و منوی اصلی" },
        { command: "faq", description: "سوالات متداول" },
        { command: "shop", description: "خرید از باسلام" },
      ],
    });

    return res.status(200).json({
      ok: true,
      webhookUrl,
      setWebhook,
      setMyCommands,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
