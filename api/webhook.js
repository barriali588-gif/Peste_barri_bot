const TOKEN = process.env.BALE_BOT_TOKEN;
const API_URL = `https://tapi.bale.ai/bot${TOKEN}`;
const CHANNEL_ID = "@Peste_barri";
const ADMIN_ID = process.env.ADMIN_ID;

const BASALAM_URL = "https://basalam.com/shopp-barri";
const CHANNEL_URL = "https://ble.ir/Peste_barri";
const INSTA_URL = "https://instagram.com/peste.barri";
const SUPPORT_URL = "https://ble.ir/barri_1388";

async function baleApi(method, payload = {}) {
  const res = await fetch(`${API_URL}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

const memberCache = globalThis.__memberCache || (globalThis.__memberCache = new Map());

async function isMember(userId) {
  const now = Date.now();
  const cached = memberCache.get(userId);
  if (cached && cached.exp > now) return cached.val;

  try {
    const res = await baleApi("getChatMember", {
      chat_id: CHANNEL_ID,
      user_id: userId,
    });
    const status = res?.result?.status;
    const ok =
      ["creator", "administrator", "member"].includes(status) ||
      (status === "restricted" && res?.result?.is_member);

    memberCache.set(userId, { val: ok, exp: now + (ok ? 60000 : 5000) });
    return ok;
  } catch (e) {
    return false;
  }
}

const gateKeyboard = {
  inline_keyboard: [
    [{ text: "📢 عضویت در کانال", url: CHANNEL_URL }],
    [{ text: "✅ عضو شدم", callback_data: "check_member" }],
  ],
};

const mainMenuKeyboard = {
  inline_keyboard: [
    [{ text: "🛒 خرید و مشاهده قیمت", url: BASALAM_URL }],
    [
      { text: "❓ سوالات متداول", callback_data: "menu_faq" },
      { text: "📢 کانال اطلاع‌رسانی", url: CHANNEL_URL },
    ],
    [
      { text: "📸 پیج اینستاگرام", url: INSTA_URL },
      { text: "☎️ پشتیبانی", url: SUPPORT_URL },
    ],
  ],
};

const faqMenuKeyboard = {
  inline_keyboard: [
    [{ text: "۱. چه محصولاتی دارید؟", callback_data: "faq_1" }],
    [{ text: "۲. قیمت و نحوه خرید", callback_data: "faq_2" }],
    [{ text: "۳. نحوه ارسال", callback_data: "faq_3" }],
    [{ text: "۴. زمان تحویل به پست", callback_data: "faq_4" }],
    [{ text: "۵. زمان رسیدن بسته", callback_data: "faq_5" }],
    [{ text: "۶. فروش حضوری دارید؟", callback_data: "faq_6" }],
    [{ text: "🏠 بازگشت به منوی اصلی", callback_data: "menu_main" }],
  ],
};

const backToFaqKeyboard = {
  inline_keyboard: [
    [{ text: "🔙 بازگشت به سوالات متداول", callback_data: "menu_faq" }],
    [{ text: "🏠 منوی اصلی", callback_data: "menu_main" }],
  ],
};

const FAQ_ANSWERS = {
  faq_1: "🌰 ما فقط پسته احمدآقایی می‌فروشیم.",
  faq_2: `برای مشاهده قیمت‌ها و ثبت خرید، لطفاً به غرفه باسلام ما مراجعه کنید:\n${BASALAM_URL}`,
  faq_3: "📦 ارسال تمامی سفارش‌ها با پست پیشتاز به سراسر کشور انجام می‌شود.",
  faq_4: "⏱ سفارش شما ۱ تا ۲ روز بعد از ثبت، به دفاتر پستی یا دفتر پیشخوان تحویل داده می‌شود.",
  faq_5: "🚚 زمان رسیدن بسته به دست شما از زمان تحویل به مراکز پستی، ۳ تا ۷ روز است (بسته به حجم سفارش‌ها و تعطیلات ممکن است کمی تغییر کند).",
  faq_6: "🏪 خیر، فعلاً فروش حضوری نداریم و خرید فقط از طریق غرفه باسلام انجام می‌شود.",
};

const WELCOME_MEMBER =
  "سلام 👋\nبه ربات پسته فروشی بری خوش اومدی 🌰\n\nاز منوی زیر می‌تونی قیمت‌ها رو ببینی، سوالاتت رو بپرسی و با ما در ارتباط باشی:";

const GATE_MSG =
  "سلام 👋\nبه ربات پسته فروشی بری خوش اومدی 🌰\n\nبرای استفاده از امکانات ربات، اول عضو کانال اطلاع‌رسانی ما شو:";

async function sendMessage(chat_id, text, reply_markup) {
  return baleApi("sendMessage", {
    chat_id,
    text,
    reply_markup,
  });
}

export default async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({ status: "ok", bot: "PesteBarri" });
  }

  try {
    const update = req.body || {};
    const message = update.message;
    const cb = update.callback_query;

    if (message) {
      const chat_id = message.chat.id;
      const user_id = message.from.id;
      const text = (message.text || "").trim();

      if (text === "/id" || text.startsWith("/id@")) {
        await sendMessage(
          chat_id,
          `🆔 آیدی عددی شما:\n${user_id}\n\nآیدی چت:\n${chat_id}`
        );
        return res.status(200).json({ ok: true });
      }

      if (text === "/admin" || text.startsWith("/admin@")) {
        if (!ADMIN_ID) {
          await sendMessage(
            chat_id,
            "⚙️ آیدی ادمین هنوز تنظیم نشده.\nلطفاً دستور /id رو بزن، عدد رو کپی کن و در Vercel با نام ADMIN_ID ذخیره کن."
          );
        } else if (String(user_id) !== String(ADMIN_ID)) {
          await sendMessage(chat_id, "⛔️ دسترسی فقط برای ادمین مجازه.");
        } else {
          await sendMessage(chat_id, "🛠 پنل ادمین:\nربات فعال و سالم است ✅", {
            inline_keyboard: [[{ text: "🧪 ارسال پیام تست", callback_data: "admin_test" }]],
          });
        }
        return res.status(200).json({ ok: true });
      }

      const member = await isMember(user_id);
      if (!member) {
        await sendMessage(chat_id, GATE_MSG, gateKeyboard);
        return res.status(200).json({ ok: true });
      }

      if (text === "/start" || text === "/faq") {
        if (text === "/faq") {
          await sendMessage(chat_id, "یکی از سوالات زیر رو انتخاب کن:", faqMenuKeyboard);
        } else {
          await sendMessage(chat_id, WELCOME_MEMBER, mainMenuKeyboard);
        }
        return res.status(200).json({ ok: true });
      }

      if (text === "/shop") {
        await sendMessage(chat_id, `🛒 برای مشاهده قیمت و خرید به غرفه باسلام برو:\n${BASALAM_URL}`, {
          inline_keyboard: [[{ text: "🛒 ورود به غرفه باسلام", url: BASALAM_URL }]],
        });
        return res.status(200).json({ ok: true });
      }

      await sendMessage(chat_id, WELCOME_MEMBER, mainMenuKeyboard);
      return res.status(200).json({ ok: true });
    }

    if (cb) {
      const cbId = cb.id;
      const data = cb.data || "";
      const user_id = cb.from.id;
      const chat_id = cb.message.chat.id;

      await baleApi("answerCallbackQuery", { callback_query_id: cbId });

      if (data === "admin_test") {
        if (ADMIN_ID && String(user_id) === String(ADMIN_ID)) {
          await sendMessage(chat_id, "✅ پیام تست ادمین: ربات سالم و فعاله!");
        }
        return res.status(200).json({ ok: true });
      }

      const member = await isMember(user_id);
      if (!member) {
        if (data === "check_member") {
          await sendMessage(chat_id, "هنوز عضو کانال نشدی ❌\nاول از دکمه بالا عضو کانال شو، بعد دوباره «عضو شدم» رو بزن.", gateKeyboard);
        } else {
          await sendMessage(chat_id, GATE_MSG, gateKeyboard);
        }
        return res.status(200).json({ ok: true });
      }

      if (data === "check_member") {
        await sendMessage(chat_id, "عضویت تأیید شد ✅\n\n" + WELCOME_MEMBER, mainMenuKeyboard);
      } else if (data === "menu_main") {
        await sendMessage(chat_id, WELCOME_MEMBER, mainMenuKeyboard);
      } else if (data === "menu_faq") {
        await sendMessage(chat_id, "❓ یکی از سوالات متداول رو انتخاب کن:", faqMenuKeyboard);
      } else if (FAQ_ANSWERS[data]) {
        await sendMessage(chat_id, FAQ_ANSWERS[data], backToFaqKeyboard);
      }
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(200).json({ ok: true });
  }
}
