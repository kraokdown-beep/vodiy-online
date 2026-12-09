# Vodiy Qo'mondoni — online

Telefon uchun 3D strategiya o'yini (Telegram Mini App). Bu repo o'yinni ham beradi, o'yinchilarni ham bir-biriga ulaydi.

- `public/index.html` — o'yinning o'zi
- `server.js` — xonalar (4 xonali kod) va o'yinchilar o'rtasida xabar almashish
- `render.yaml` — Render.com uchun sozlama

## Render.com'ga joylash

1. render.com'ga **GitHub orqali** kiring.
2. **New → Blueprint** (yoki **New → Web Service**) → `vodiy-online` repo'sini tanlang.
3. Web Service bo'lsa: Build `npm install`, Start `node server.js`, Plan **Free**.
4. **Deploy**. Tugagach manzil chiqadi: `https://vodiy-online.onrender.com` (yoki shunga o'xshash).

## Telegram botga ulash

@BotFather → botingiz → **Mini Apps → Main App** → yuqoridagi Render manzilini kiriting → Launch Mode: **Fullsize** → **Save**.

## Qanday o'ynaladi

- Bir kishi menyuda **Xona ochish** ni bosadi va 4 xonali kodni do'stlariga yuboradi.
- Qolganlar kodni kiritib **Kirish** ni bosadi (2–6 kishi).
- Xona egasi **Jangni boshlash** ni bosadi.
- Jangni xona egasining telefoni hisoblaydi — u o'yindan chiqmasligi kerak.

Bepul Render serveri 15 daqiqa ishlatilmasa uxlab qoladi; keyingi ochilishda ~1 daqiqa uyg'onadi.
