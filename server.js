'use strict';

require('dotenv').config();
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const CATS = require('./public/catalog-data.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Простое ограничение частоты отправки заказов с одного IP.
const recentRequests = new Map();
app.use('/api/orders', (req, res, next) => {
  const now = Date.now();
  const key = req.ip;
  const last = recentRequests.get(key) || 0;
  if (now - last < 8000) return res.status(429).json({ ok: false, error: 'Подождите несколько секунд перед повторной отправкой.' });
  recentRequests.set(key, now);
  next();
});

function clean(value, max) {
  return String(value || '').trim().slice(0, max);
}

app.post('/api/orders', async (req, res) => {
  try {
    const botToken = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!botToken || !chatId) {
      return res.status(503).json({ ok: false, error: 'Приём заказов пока не настроен. Попробуйте позже.' });
    }

    const body = req.body || {};
    const name = clean(body.name, 70);
    const phone = clean(body.phone, 30);
    const fulfillment = body.fulfillment === 'Самовывоз' ? 'Самовывоз' : 'Доставка';
    const address = clean(body.address, 180);
    const date = clean(body.date, 20);
    const time = clean(body.time, 10);
    const comment = clean(body.comment, 500);

    if (name.length < 2) return res.status(400).json({ ok: false, error: 'Укажите имя.' });
    if (phone.replace(/\D/g, '').length < 7) return res.status(400).json({ ok: false, error: 'Проверьте номер телефона.' });
    if (fulfillment === 'Доставка' && address.length < 5) return res.status(400).json({ ok: false, error: 'Укажите адрес доставки.' });
    if (!date || !time) return res.status(400).json({ ok: false, error: 'Выберите дату и время.' });
    if (body.consent !== true) return res.status(400).json({ ok: false, error: 'Необходимо согласие на обработку данных.' });
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) {
      return res.status(400).json({ ok: false, error: 'Корзина пуста или содержит слишком много позиций.' });
    }

    // Цены и названия берём только из каталога на сервере, а не из браузера покупателя.
    const items = [];
    for (const row of body.items) {
      const cat = CATS[row.category];
      const index = Number(row.index);
      const quantity = Number(row.quantity);
      if (!cat || !Number.isInteger(index) || !cat.items[index] ||
          !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
        return res.status(400).json({ ok: false, error: 'В корзине обнаружена некорректная позиция. Обновите страницу и попробуйте снова.' });
      }
      const product = cat.items[index];
      items.push({ name: product[0], price: Number(product[1]), quantity });
    }

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const orderId = 'GW-' + Date.now().toString(36).toUpperCase();
    const discountCode = 'GW-' + crypto.randomBytes(3).toString('hex').toUpperCase();

    const itemLines = items.map(item =>
      `• ${item.name} — ${item.quantity} × ${item.price} BYN = ${item.quantity * item.price} BYN`
    ).join('\n');

    const message = [
      '🌿 НОВЫЙ ЗАКАЗ — GARDEN WONDERS',
      `Номер: ${orderId}`,
      '',
      'ПОЗИЦИИ:',
      itemLines,
      '',
      `ИТОГО: ${total} BYN`,
      '',
      'КЛИЕНТ:',
      `Имя: ${name}`,
      `Телефон: ${phone}`,
      `Получение: ${fulfillment}`,
      ...(fulfillment === 'Доставка' ? [`Адрес: ${address}`] : []),
      `Дата: ${date}`,
      `Время: ${time}`,
      `Комментарий: ${comment || '—'}`,
      '',
      `КОД ДЛЯ КЛИЕНТА: ${discountCode}`
    ].join('\n');

    const telegramResponse = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: message })
    });
    const telegramResult = await telegramResponse.json().catch(() => ({}));
    if (!telegramResponse.ok || !telegramResult.ok) {
      console.error('Telegram sendMessage failed:', telegramResult.description || telegramResponse.status);
      return res.status(502).json({ ok: false, error: 'Не удалось передать заказ в Telegram. Заказ не оформлен — попробуйте ещё раз позже.' });
    }

    return res.json({ ok: true, orderId, discountCode });
  } catch (error) {
    console.error('Order error:', error);
    return res.status(500).json({ ok: false, error: 'Внутренняя ошибка. Попробуйте ещё раз позже.' });
  }
});

app.get('/api/health', (req, res) => res.json({ ok: true, service: 'Garden Wonders orders' }));

app.listen(PORT, () => {
  console.log(`Garden Wonders is running on port ${PORT}`);
});
