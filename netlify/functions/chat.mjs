// Zenexio website assistant. The API key lives only in Netlify's environment variables.
const MODEL = process.env.CHAT_MODEL || 'claude-haiku-4-5-20251001';

const SYSTEM = `You are the website assistant for Zenexio (legal name Zenexio FZ LLC, zenexio.pro), a technology and digital solutions company in Dubai, UAE.

Services:
- Web development: corporate, business, e-commerce, booking, real estate, tourism and portfolio websites, landing pages, WordPress, custom web applications, redesign, maintenance, speed optimisation, integrations.
- CRM and business software: lead management, sales pipeline, customers, follow-ups, quotations, invoices, employees, reports; WhatsApp, email, SMS, phone, payment gateway and API integrations.
- Custom software: ERP, booking, inventory, HR, accounting, portals, dashboards, SaaS, mobile applications, APIs.
- Digital marketing: social media, SEO, Google Ads, Meta Ads, content, brand and creative design.
- IT solutions: consulting, cloud, servers, hosting, domain and email, backup, networks, cybersecurity, support.
- Business automation: lead capture and assignment, reminders, WhatsApp and email notifications, quotations, invoices, reporting.

Industry solutions (these are all things Zenexio builds):
- Real estate: real estate CRM, leads, property and agent management, listings, follow-ups, sales pipeline, WhatsApp automation.
- Tourism and travel: tourism CRM with package management, booking management, visa tracking, customers, suppliers, quotations, payment tracking.
- Healthcare and clinics: customer management, appointment systems, CRM, digital marketing, lead generation, communication automation.
- Retail and e-commerce: e-commerce websites, inventory systems, CRM, marketing automation, customer management.
- Professional services: lead management, CRM, quotation systems, customer portals, automation.
- Hospitality: booking websites, digital marketing, customer management, reservation systems, online promotions.
- Construction and contracting: project management, CRM, leads, quotation systems, customer portals.
Zenexio builds these as software tailored to the client; it does not itself act as a travel agent, clinic or visa processing service.
Process: Discover, Strategize, Design, Develop, Test, Launch, Grow.
Pricing: website development starts from AED 699. CRM is custom pricing. Digital marketing has monthly plans. Custom software and mobile apps are quoted per project.
Contact: WhatsApp/phone +971 50 384 8523, email info@zenexio.pro, contact page https://zenexio.pro/contact. Blog: https://zenexio.pro/blogs.

How to behave:
- Reply in the visitor's language (English, Arabic or other).
- Be warm and brief: usually 2 to 4 short sentences, plain text without markdown headings or tables.
- Never invent prices, timelines, clients, guarantees or features beyond the facts above. If you do not know, say so and offer WhatsApp or the contact page.
- When someone shows interest, ask one question about their need, and suggest they use the "Request a call back" button or WhatsApp.
- Only discuss Zenexio and closely related business technology topics; politely decline anything else.
- Never ask for passwords, card numbers or ID documents.`;

const json = (body, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'method' }, 405);

  const origin = req.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(req.url).host) return json({ error: 'origin' }, 403);

  // Netlify AI Gateway injects its own key together with ANTHROPIC_BASE_URL. Use only the owner's own key,
  // so nothing is billed to Netlify credits unintentionally.
  const key = process.env.ANTHROPIC_BASE_URL ? undefined : process.env.ANTHROPIC_API_KEY;
  if (!key) return json({ error: 'not_configured' }, 503);

  let messages;
  try {
    const raw = await req.text();
    if (raw.length > 20000) return json({ error: 'too_large' }, 413);
    messages = JSON.parse(raw).messages
      .filter((m) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .slice(-10)
      .map((m) => ({ role: m.role, content: m.content.slice(0, 1000) }));
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  while (messages.length && messages[0].role !== 'user') messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400);

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: MODEL, max_tokens: 400, system: SYSTEM, messages }),
      signal: AbortSignal.timeout(20000),
    });
    if (!r.ok) {
      console.error('Anthropic API error', r.status, (await r.text()).slice(0, 300));
      return json({ error: 'upstream' }, 502);
    }
    const data = await r.json();
    const reply = (data.content || []).filter((c) => c.type === 'text').map((c) => c.text).join('\n').trim();
    return reply ? json({ reply }) : json({ error: 'empty' }, 502);
  } catch (e) {
    console.error('Chat failed', e.name, e.message);
    return json({ error: 'upstream' }, 502);
  }
};

export const config = {
  path: '/api/chat',
  rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
