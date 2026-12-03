/* Zenexio website assistant widget. Talks to /api/chat; falls back to built-in answers if that is unavailable. */
(() => {
  const WA = 'https://wa.me/971503848523?text=' + encodeURIComponent("Hi Zenexio, I'd like to discuss a project.");
  const css = `
.zx-btn{position:fixed;right:20px;bottom:20px;z-index:200;width:62px;height:62px;border-radius:50%;border:0;background:#000;color:#c9ef81;cursor:pointer;box-shadow:0 14px 36px rgba(0,0,0,.3);display:grid;place-items:center;transition:transform .25s}
.zx-btn:hover{transform:scale(1.07)}.zx-btn svg{width:28px;height:28px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.zx{position:fixed;right:20px;bottom:94px;z-index:200;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 120px));display:flex;flex-direction:column;background:#eeffff;border-radius:26px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.3);font:15px/1.5 Inter,system-ui,sans-serif;color:#000}
.zx[hidden],.zx [hidden]{display:none!important}
.zx-head{background:#000;color:#eeffff;padding:14px 18px;display:flex;align-items:center;gap:10px}
.zx-head b{font:700 16px 'DM Sans',sans-serif;display:block}.zx-head small{opacity:.7;font-size:12px}
.zx-head button{margin-left:auto;background:none;border:0;color:inherit;font-size:26px;line-height:1;cursor:pointer}
.zx-log{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:10px}
.zx-m{max-width:85%;padding:10px 14px;border-radius:18px;white-space:pre-wrap;overflow-wrap:anywhere}
.zx-m.bot{background:#fff;border:1px solid rgba(0,0,0,.1);align-self:flex-start;border-bottom-left-radius:6px}
.zx-m.me{background:#c9ef81;align-self:flex-end;border-bottom-right-radius:6px}
.zx-m a{text-decoration:underline;font-weight:600}
.zx-chips{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px}
.zx-chips button,.zx-chips a{font:600 12.5px 'DM Sans',sans-serif;padding:7px 12px;border-radius:999px;border:1px solid rgba(0,0,0,.2);background:#fff;color:#000;cursor:pointer;text-decoration:none}
.zx-form{display:flex;gap:8px;padding:10px 12px;background:#fff;border-top:1px solid rgba(0,0,0,.08)}
.zx-form input,.zx-lead input{flex:1;min-width:0;border:0;border-radius:999px;background:#e1f1e6;padding:11px 16px;font:inherit;color:#000;outline:0}
.zx-form input:focus,.zx-lead input:focus{box-shadow:0 0 0 2px #000}
.zx-form button,.zx-lead button{border:0;border-radius:999px;background:#000;color:#eeffff;padding:0 18px;font:700 14px 'DM Sans',sans-serif;cursor:pointer;min-height:42px}
.zx-lead{display:flex;flex-direction:column;gap:8px;padding:12px;background:#c0d2c1}
.zx-lead input{background:#fff;flex:none}
.zx-note{font-size:11px;opacity:.6;text-align:center;padding:0 12px 8px;background:#fff}
.zx-hi{position:fixed;right:20px;bottom:94px;z-index:199;width:min(290px,calc(100vw - 40px));background:#fff;color:#000;border-radius:20px 20px 6px 20px;box-shadow:0 20px 50px rgba(0,0,0,.22);font:15px/1.45 Inter,system-ui,sans-serif;animation:zx-hi .55s cubic-bezier(.2,.9,.3,1.4) both}
.zx-hi[hidden]{display:none}
.zx-hi-open{display:block;width:100%;text-align:left;background:none;border:0;padding:16px 38px 16px 18px;font:inherit;color:inherit;cursor:pointer}
.zx-hi-open b{display:block;font:700 15.5px 'DM Sans',sans-serif;margin-bottom:2px}
.zx-hi-x{position:absolute;top:6px;right:8px;width:28px;height:28px;border:0;border-radius:50%;background:none;font-size:19px;line-height:1;cursor:pointer;color:#555}
.zx-hi-x:hover{background:#f1f2f4}
.zx-btn .zx-dot{position:absolute;top:3px;right:3px;width:14px;height:14px;border-radius:50%;background:#ff4d4d;border:2px solid #fff}
@keyframes zx-hi{from{opacity:0;transform:translateY(16px) scale(.85)}}
@media(prefers-reduced-motion:reduce){.zx-hi{animation:none}}`;

  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  document.head.appendChild(el('style', '', css));

  const btn = el('button', 'zx-btn');
  btn.type = 'button';
  btn.setAttribute('aria-label', 'Chat with the Zenexio assistant');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 01-12.3 7.4L3 21l2.1-5.7A8.4 8.4 0 1121 11.5z"/><path d="M8.5 11.5h.01M12.5 11.5h.01M16.5 11.5h.01"/></svg>';

  const box = el('div', 'zx');
  box.hidden = true;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', 'Zenexio assistant');
  box.innerHTML = `
<div class="zx-head"><div><b>Zenexio Assistant</b><small>Websites · CRM · Apps · Marketing</small></div><button type="button" aria-label="Close chat">×</button></div>
<div class="zx-log" aria-live="polite"></div>
<div class="zx-chips"></div>
<form class="zx-lead" hidden><input name="name" required placeholder="Your name" maxlength="80"><input name="contact" required placeholder="Phone or email" maxlength="120"><button type="submit">Send request</button></form>
<form class="zx-form"><input aria-label="Your message" placeholder="Type your question…" maxlength="1000" autocomplete="off"><button type="submit">Send</button></form>
<div class="zx-note">Automated replies may be wrong. Don't share passwords or card details.</div>`;
  document.body.append(box, btn);

  const log = box.querySelector('.zx-log'), chips = box.querySelector('.zx-chips'),
    form = box.querySelector('.zx-form'), input = form.querySelector('input'), lead = box.querySelector('.zx-lead');
  let history = [];
  try { history = JSON.parse(sessionStorage.getItem('zx-chat') || '[]'); } catch (e) { history = []; }
  const save = () => { try { sessionStorage.setItem('zx-chat', JSON.stringify(history.slice(-20))); } catch (e) { /* storage unavailable */ } };

  // Text is added as text nodes; only zenexio.pro links become clickable.
  const say = (who, text) => {
    const m = el('div', 'zx-m ' + who);
    String(text).split(/(https:\/\/zenexio\.pro[^\s)]*[^\s).,])/g).forEach((part) => {
      if (part.startsWith('https://zenexio.pro')) { const a = el('a', '', part.replace('https://', '')); a.href = part; m.append(a); }
      else m.append(part);
    });
    log.append(m);
    log.scrollTop = log.scrollHeight;
    return m;
  };

  const FAQ = [
    [/price|cost|how much|budget|charge/i, 'Website development starts from AED 699. CRM, custom software and mobile apps are quoted around your requirements, and marketing has monthly plans. What are you planning to build?'],
    [/crm|lead|pipeline|quotation|invoice/i, 'We build custom CRM systems with leads, pipeline, follow-ups, quotations, invoices, reports and WhatsApp integration. What do you use to track leads today?'],
    [/web|site|shop|e-?commerce|landing/i, 'We design business, e-commerce, booking and custom websites that work on every screen, starting from AED 699. What kind of site do you need?'],
    [/app|android|iphone|ios|mobile/i, 'We build mobile apps connected to your CRM, APIs and databases, quoted per project. What should the app do?'],
    [/market|seo|ads|social|google|instagram|facebook/i, 'We offer SEO, social media, Google Ads, Meta Ads, content and design on monthly plans. What is your main goal?'],
    [/automat|whatsapp/i, 'We automate lead capture, reminders, WhatsApp and email messages, quotations and invoices. Which task takes most of your time?'],
    [/where|location|address|dubai/i, 'Zenexio is based in Dubai, United Arab Emirates, and also works with clients in other markets.'],
    [/contact|call|phone|email|talk|human/i, 'You can WhatsApp or call +971 50 384 8523, email info@zenexio.pro, or use https://zenexio.pro/contact'],
    [/^(hi|hello|hey|salam|مرحبا|السلام)/i, 'Hello! Are you looking for a website, a CRM, an app or marketing?'],
  ];
  const fallback = (q) => (FAQ.find(([re]) => re.test(q.trim())) || [null, "I can help with our websites, CRM, apps, marketing and automation. For anything else, please WhatsApp +971 50 384 8523 or use https://zenexio.pro/contact"])[1];

  let busy = false;
  async function ask(text) {
    if (busy || !text.trim()) return;
    busy = true;
    say('me', text);
    history.push({ role: 'user', content: text });
    const typing = say('bot', '…');
    let reply;
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-10) }) });
      if (r.status === 429) reply = 'You are sending messages quickly. Please wait a minute, or WhatsApp us on +971 50 384 8523.';
      else if (!r.ok) throw new Error(r.status);
      else reply = (await r.json()).reply;
    } catch (e) { reply = fallback(text); }
    typing.remove();
    say('bot', reply);
    history.push({ role: 'assistant', content: reply });
    save();
    busy = false;
  }

  ['What do you offer?', 'Website cost', 'CRM system'].forEach((t) => {
    const b = el('button', '', t); b.type = 'button'; b.onclick = () => ask(t); chips.append(b);
  });
  const cb = el('button', '', 'Request a call back'); cb.type = 'button';
  cb.onclick = () => { lead.hidden = !lead.hidden; if (!lead.hidden) lead.elements.name.focus(); };
  const wa = el('a', '', 'WhatsApp'); wa.href = WA; wa.target = '_blank'; wa.rel = 'noopener';
  chips.append(cb, wa);

  form.onsubmit = (e) => { e.preventDefault(); const t = input.value; if (busy) return; input.value = ''; ask(t); };

  // Call-back requests go to the existing Netlify form "zenexio-lead".
  lead.onsubmit = async (e) => {
    e.preventDefault();
    const name = lead.elements.name.value.trim(), contact = lead.elements.contact.value.trim();
    const chat = history.filter((m) => m.role === 'user').slice(-5).map((m) => m.content).join(' | ').slice(0, 1500);
    const body = new URLSearchParams({ 'form-name': 'zenexio-lead', name, email: contact, service: 'Chat assistant call back', message: chat || 'Call back requested from chat', source: location.href, 'hp-field': '' });
    const submit = lead.querySelector('button'); submit.disabled = true;
    try {
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() });
      if (!r.ok) throw new Error(r.status);
      say('bot', 'Thank you, ' + name + '. Our team will contact you shortly.');
      lead.reset(); lead.hidden = true;
    } catch (err) {
      say('bot', 'Sorry, that did not send. Please WhatsApp us on +971 50 384 8523 or email info@zenexio.pro.');
    }
    submit.disabled = false;
  };

  const toggle = (open) => {
    box.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (open) {
      if (!log.children.length) {
        say('bot', "Hello! I'm the Zenexio assistant. Ask me about websites, CRM, apps, marketing or automation.");
        history.forEach((m) => say(m.role === 'user' ? 'me' : 'bot', m.content));
      }
      input.focus();
    } else btn.focus();
  };
  btn.onclick = () => toggle(box.hidden);
  box.querySelector('.zx-head button').onclick = () => toggle(false);
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  /* greeting bubble: appears shortly after arrival, once per visit */
  const seen = () => { try { return sessionStorage.getItem('zx-greeted') === '1'; } catch (e) { return false; } };
  const markSeen = () => { try { sessionStorage.setItem('zx-greeted', '1'); } catch (e) { /* storage unavailable */ } };
  const hi = el('div', 'zx-hi');
  hi.hidden = true;
  hi.setAttribute('role', 'status');
  hi.innerHTML = '<button type="button" class="zx-hi-open"><b>Hi there 👋</b>Looking for a website, CRM or app? Ask me anything.</button><button type="button" class="zx-hi-x" aria-label="Dismiss message">×</button>';
  document.body.append(hi);
  const dot = el('span', 'zx-dot');
  const hideHi = () => { hi.hidden = true; dot.remove(); markSeen(); };
  hi.querySelector('.zx-hi-open').onclick = () => { hideHi(); toggle(true); };
  hi.querySelector('.zx-hi-x').onclick = hideHi;
  if (/[?&]greet\b/.test(location.search)) { try { sessionStorage.removeItem('zx-greeted'); } catch (e) { /* ignore */ } }
  if (!seen()) setTimeout(() => { if (box.hidden && !seen()) { hi.hidden = false; btn.append(dot); } }, 2500);
  btn.addEventListener('click', hideHi);
})();
