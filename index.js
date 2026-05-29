require('dotenv').config();
const { Telegraf, Markup } = require('telegraf');

const bot = new Telegraf(process.env.BOT_TOKEN);
const ADMIN_ID = process.env.ADMIN_CHAT_ID;

const stats = { users: new Set(), orders: [] };
const orderSessions = {};

function mainMenu() {
  return Markup.keyboard([
    ['🛍 Xizmatlarimiz', '💰 Narxlar'],
    ['📝 Buyurtma berish', '📞 Bog\'lanish'],
    ['❓ Savollar']
  ]).resize();
}

bot.start((ctx) => {
  stats.users.add(ctx.from.id);
  const ism = ctx.from.first_name || 'Do\'stim';
  ctx.replyWithHTML(
    `👋 Salom, <b>${ism}</b>!\n\n` +
    `🤖 <b>Bizning xizmatlar botiga xush kelibsiz!</b>\n\n` +
    `Pastdagi tugmalardan birini tanlang 👇`,
    mainMenu()
  );
});

bot.hears('🛍 Xizmatlarimiz', (ctx) => {
  ctx.replyWithHTML(
    `🛍 <b>Bizning xizmatlarimiz:</b>\n\nQaysi xizmat haqida ko'proq bilmoqchisiz?`,
    Markup.inlineKeyboard([
      [Markup.button.callback('🤖 Telegram bot yasash', 'service_bot')],
      [Markup.button.callback('🌐 Veb-sayt yasash', 'service_web')],
      [Markup.button.callback('📱 SMM xizmati', 'service_smm')],
    ])
  );
});

bot.action('service_bot', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    `🤖 <b>Telegram Bot Yasash</b>\n\n✅ Nima qila oladi:\n• Mijozlar bilan avtomatik muloqot\n• Buyurtma qabul qilish\n• 24/7 ishlaydi\n\n💰 Narxi: <b>200 dollardan</b>\n⏱ Muddati: 3-7 kun`,
    Markup.inlineKeyboard([[Markup.button.callback('📝 Buyurtma berish', 'start_order')]])
  );
});

bot.action('service_web', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    `🌐 <b>Veb-sayt Yasash</b>\n\n✅ Nima kiradi:\n• Dizayn va dasturlash\n• Mobil versiya\n• Admin panel\n\n💰 Narxi: <b>300 dollardan</b>\n⏱ Muddati: 7-14 kun`,
    Markup.inlineKeyboard([[Markup.button.callback('📝 Buyurtma berish', 'start_order')]])
  );
});

bot.action('service_smm', (ctx) => {
  ctx.answerCbQuery();
  ctx.replyWithHTML(
    `📱 <b>SMM Xizmati</b>\n\n✅ Nima kiradi:\n• Instagram, Telegram, Facebook\n• Kundalik post va story\n• Hisobot har hafta\n\n💰 Narxi: <b>Oyiga 150 dollar</b>`,
    Markup.inlineKeyboard([[Markup.button.callback('📝 Buyurtma berish', 'start_order')]])
  );
});

bot.hears('💰 Narxlar', (ctx) => {
  ctx.replyWithHTML(
    `💰 <b>Narxlar ro'yxati:</b>\n\n🤖 <b>Telegram Bot</b> — 200 dollardan\n🌐 <b>Veb-sayt</b> — 300 dollardan\n📱 <b>SMM Xizmati</b> — Oyiga 150 dollar\n\n📌 <i>Aniq narx loyiha hajmiga qarab belgilanadi</i>`,
    Markup.inlineKeyboard([
      [Markup.button.callback('🤖 Bot buyurtma', 'order_bot')],
      [Markup.button.callback('🌐 Sayt buyurtma', 'order_web')],
      [Markup.button.callback('📱 SMM buyurtma', 'order_smm')],
    ])
  );
});

bot.action('order_bot', (ctx) => { ctx.answerCbQuery(); startOrder(ctx, 'Telegram Bot'); });
bot.action('order_web', (ctx) => { ctx.answerCbQuery(); startOrder(ctx, 'Veb-sayt'); });
bot.action('order_smm', (ctx) => { ctx.answerCbQuery(); startOrder(ctx, 'SMM Xizmati'); });
bot.action('start_order', (ctx) => { ctx.answerCbQuery(); startOrder(ctx, null); });

bot.hears('📝 Buyurtma berish', (ctx) => { startOrder(ctx, null); });

function startOrder(ctx, xizmat) {
  const userId = ctx.from.id;
  orderSessions[userId] = { step: xizmat ? 'ism' : 'xizmat', xizmat, ism: null, telefon: null, izoh: null };
  if (xizmat) {
    ctx.replyWithHTML(`📝 <b>Buyurtma — ${xizmat}</b>\n\n1️⃣ Ismingizni yozing:`, Markup.removeKeyboard());
  } else {
    ctx.replyWithHTML(`📝 <b>Qaysi xizmatni xohlaysiz?</b>`,
      Markup.inlineKeyboard([
        [Markup.button.callback('🤖 Telegram Bot', 'sel_bot')],
        [Markup.button.callback('🌐 Veb-sayt', 'sel_web')],
        [Markup.button.callback('📱 SMM Xizmati', 'sel_smm')],
      ])
    );
  }
}

bot.action('sel_bot', (ctx) => { ctx.answerCbQuery(); selectService(ctx, 'Telegram Bot'); });
bot.action('sel_web', (ctx) => { ctx.answerCbQuery(); selectService(ctx, 'Veb-sayt'); });
bot.action('sel_smm', (ctx) => { ctx.answerCbQuery(); selectService(ctx, 'SMM Xizmati'); });

function selectService(ctx, xizmat) {
  const userId = ctx.from.id;
  if (orderSessions[userId]) {
    orderSessions[userId].xizmat = xizmat;
    orderSessions[userId].step = 'ism';
    ctx.replyWithHTML(`✅ <b>${xizmat}</b> tanlandi\n\n1️⃣ Ismingizni yozing:`);
  }
}

bot.hears('📞 Bog\'lanish', (ctx) => {
  ctx.replyWithHTML(`📞 <b>Biz bilan bog'laning:</b>\n\n💬 Telegram: @username\n📱 Telefon: +998901234567\n🕐 Ish vaqti: 09:00 — 18:00`);
});

bot.hears('❓ Savollar', (ctx) => {
  ctx.replyWithHTML(
    `❓ <b>Ko'p beriladigan savollar:</b>\n\n` +
    `🕐 <b>Qancha vaqtda tayyor bo'ladi?</b>\n   3 kundan 14 kungacha\n\n` +
    `💳 <b>To'lov qanday?</b>\n   Yarmi oldindan, yarmi keyin\n\n` +
    `🛡 <b>Kafolat bormi?</b>\n   Ha, 30 kun bepul tuzatamiz`
  );
});

bot.command('admin', (ctx) => {
  if (ctx.from.id.toString() !== ADMIN_ID) return ctx.reply('❌ Siz admin emassiz!');
  ctx.replyWithHTML(`📊 <b>ADMIN PANEL</b>\n\n👥 Foydalanuvchilar: <b>${stats.users.size}</b>\n📝 Buyurtmalar: <b>${stats.orders.length}</b>`);
});

bot.on('text', (ctx) => {
  const userId = ctx.from.id;
  const matn = ctx.message.text;
  if (!orderSessions[userId]) return;
  const s = orderSessions[userId];
  if (s.step === 'ism') {
    s.ism = matn; s.step = 'telefon';
    ctx.reply('2️⃣ Telefon raqamingizni yozing:\n(Masalan: +998901234567)');
  } else if (s.step === 'telefon') {
    s.telefon = matn; s.step = 'izoh';
    ctx.reply('3️⃣ Qo\'shimcha izoh bormi? (Yo\'q bo\'lsa "Yo\'q" deb yozing)');
  } else if (s.step === 'izoh') {
    s.izoh = matn;
    const buyurtma = { id: stats.orders.length + 1, userId, ...s, vaqt: new Date().toLocaleString('uz-UZ') };
    stats.orders.push(buyurtma);
    ctx.replyWithHTML(
      `✅ <b>Buyurtmangiz qabul qilindi!</b>\n\n👤 Ism: ${s.ism}\n📱 Telefon: ${s.telefon}\n🛍 Xizmat: ${s.xizmat}\n\n⏰ Tez orada siz bilan bog'lanamiz!`,
      mainMenu()
    );
    bot.telegram.sendMessage(ADMIN_ID,
      `🔔 <b>YANGI BUYURTMA #${buyurtma.id}</b>\n\n👤 ${s.ism}\n📱 ${s.telefon}\n🛍 ${s.xizmat}\n💬 ${s.izoh}\n🕐 ${buyurtma.vaqt}`,
      { parse_mode: 'HTML' }
    ).catch(() => {});
    delete orderSessions[userId];
  }
});

// Webhook o'rniga long polling - muammo bo'lganda qayta urinish
async function startBot() {
  try {
    // Avval webhook ni o'chirish
    await bot.telegram.deleteWebhook({ drop_pending_updates: true });
    console.log('Webhook o\'chirildi');
    
    // Bot ma'lumotlarini tekshirish
    const me = await bot.telegram.getMe();
    console.log('Bot:', me.username);
    
    // Long polling boshlash
    bot.launch();
    console.log('✅ Bot muvaffaqiyatli ishga tushdi!');
    console.log('🤖 @' + me.username + ' ishlayapti!');
  } catch (err) {
    console.error('❌ Xatolik:', err.message);
    console.log('5 soniyadan keyin qayta urinaman...');
    setTimeout(startBot, 5000);
  }
}

startBot();

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
