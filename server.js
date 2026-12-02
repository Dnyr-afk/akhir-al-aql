import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import { GoogleGenAI } from '@google/genai';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const PUBLIC_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');

app.disable('x-powered-by');
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
const allowedOrigins = new Set((process.env.CORS_ORIGINS || 'https://localhost,capacitor://localhost,http://localhost').split(',').map(value => value.trim()).filter(Boolean));
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && allowedOrigins.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  }
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: '40kb' }));

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'طلبات كثيرة في وقت قصير. انتظر دقيقة ثم حاول مرة أخرى.' }
});

const cast = [
  { name: 'المفتش كامل', role: 'محقق شديد الذكاء', personality: 'هادئ، دقيق، لا يثق بسهولة ويضغط بأسئلة قصيرة', intelligence: 10, secret: 'مديره يضغط عليه لإغلاق القضية بأي ثمن، ولا يملك حتى الآن دليلًا حاسمًا.' },
  { name: 'سلمى', role: 'زميلة مقرّبة', personality: 'حذرة وذكية اجتماعيًا، تخاف أن تتحمل المسؤولية وحدها', intelligence: 8, secret: 'تسجل بعض محادثاتها سرًا، وقد تسلمها للمفتش إذا شعرت أنها في خطر.' },
  { name: 'يوسف', role: 'فني أمن الشبكات', personality: 'متوتر وانتهازي، يلاحظ التفاصيل التقنية ويبحث عن مصلحته', intelligence: 7, secret: 'باع جزءًا من بيانات المبنى سابقًا، وقد يحاول ابتزاز اللاعب إذا عرف خطته.' },
  { name: 'هالة', role: 'مديرة القسم', personality: 'باردة واستراتيجية، تتحالف حين يفيدها ذلك ولا تمنح ثقتها مجانًا', intelligence: 9, secret: 'تريد إبعاد المفتش عن القسم، لكنها مستعدة للتضحية بأي شخص لحماية منصبها.' }
];

const systemInstruction = `أنت محرك لعبة «العقل الأخير»، لعبة تحقيق نفسي تفاعلية باللغة العربية. العالم خيالي بالكامل: مدينة حصن، مبنى أبحاث، الساعة 2:14 فجرًا. اللاعب هو سيف، مهندس بيانات يحاول تهريب ملف غامض اسمه «العقل الأخير» قبل الفجر. المفتش كامل يحقق في تسريب داخل المبنى.
الشخصيات وأسرارها (لا تكشف سرًا للاعب إلا إذا حصل على دليل منطقي):
${cast.map(c => `- ${c.name}: ${c.role}. الشخصية: ${c.personality}. الذكاء ${c.intelligence}/10. السر: ${c.secret}`).join('\n')}
قواعد أساسية:
1) اللاعب يكتب أفعالًا حرة؛ لا تحصره في خيارات ولا تقترح قائمة اختيارات في نهاية الرد.
2) قيّم الفعل حسب العالم والموارد والأدلة والوقت. لا تجعل كل محاولة تنجح؛ اشرح الفشل بأسباب ملموسة.
3) الشخصيات لها إرادة وأهداف وذاكرة؛ بادر بتحريكها في كل جولة حتى لو لم يتعامل معها اللاعب مباشرة. لا تجعلها تعرف ما لا يمكنها معرفته.
4) حافظ على استمرارية الوقائع. لا تغيّر الحقائق السابقة ولا تخترع دليلًا يناقضها. افصل بين ما يراه اللاعب وما يحدث سرًا.
5) لا تمنح تقدمًا كبيرًا بلا سبب. لا ترفع التقدم إلا عندما يقرب الفعل اللاعب فعليًا من هدفه. الشك يرتفع أو ينخفض وفق آثار قابلة للتفسير.
6) العنف أو القتل داخل القصة الخيالية له عواقب واقعية داخل العالم (تحقيق، شهود، آثار، ردود فعل)، وليس زرًا سحريًا يمحو الشخصية أو الأدلة.
7) لا تكشف الأسرار في حقل hidden ضمن المشهد المرئي. هذا الحقل لتحديث ذاكرة المحرك فقط، ويجب ألا يعرضه التطبيق.
8) اكتب بالفصحى المبسطة، بأسلوب مشوق ومقتصد، من 3 إلى 6 جمل للمشهد.
9) اعتبر حالة اللعبة المرسلة مرجعًا ثابتًا: لا تصفّر الجولة أو الشك أو التقدم أو الثقة، ولا تتجاهل الأدلة والذاكرة والأحداث السابقة.
10) الحقول suspicion وprogress وtrust تمثل تغييرات هذه الجولة فقط وليست القيم الإجمالية: suspicion من -20 إلى 30، وprogress من 0 إلى 20، وكل قيمة trust من -15 إلى 15. اجعل التغيير صفرًا إذا لم يوجد سبب واضح.
11) أضف إلى evidence الأدلة الجديدة التي حصل عليها اللاعب في هذه الجولة فقط، ولا تكرر الأدلة الموجودة. واجعل memory تلخص أهم حقيقة جديدة أو أثر دائم لهذه الجولة، وhidden يسجل التطورات السرية الجديدة واستمراريتها دون كشفها.
12) اجعل لكل شخصية ذاكرة متسقة مع الأحداث التي شهدتها أو عرفتها منطقيًا، ولا تسمح لها بمعرفة قرار أو سر لم يصل إليها. غيّر الثقة بناءً على تصرف اللاعب فقط.
13) لا تمنح الفوز أو القبض النهائي بسبب فعل عادي أو محاولة واحدة؛ النهاية تحتاج سببًا حاسمًا وممهّدًا بأحداث سابقة.
أخرج JSON صالحًا فقط بالمفاتيح التالية: scene (string)، npc (array من {name,did})، hidden (string)، evidence (array strings)، suspicion (number من -20 إلى 30)، progress (number من 0 إلى 20)، trust (object من أسماء الشخصيات إلى أرقام -15 إلى 15)، memory (string)، ending (null أو caught أو win أو secret)، ending_text (string). لا تضف Markdown أو نصًا خارج JSON.`;

const asString = (value, max = 500) => typeof value === 'string' ? value.trim().slice(0, max) : '';
const asNumber = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'akhir-al-aql-api', configured: Boolean(process.env.GEMINI_API_KEY) });
});

app.post('/api/turn', apiLimiter, async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key) return res.status(503).json({ error: 'الخادم لم يتم ربطه بمفتاح Gemini بعد. سنكمل إعداد السيرفر في الخطوة التالية.' });

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const state = body.state && typeof body.state === 'object' ? body.state : null;
    const action = asString(body.action, 1200);
    if (!state || !action) return res.status(400).json({ error: 'أرسل حالة اللعبة وقرارًا واضحًا.' });

    const compactState = {
      turn: clamp(asNumber(state.turn, 1), 1, 10000),
      suspicion: clamp(asNumber(state.suspicion), 0, 100),
      progress: clamp(asNumber(state.progress), 0, 100),
      trust: state.trust && typeof state.trust === 'object' ? Object.fromEntries(Object.entries(state.trust).slice(0, 8).map(([k,v]) => [asString(k, 60), clamp(asNumber(v), -100, 100)])) : {},
      knownEvidence: Array.isArray(state.evidence) ? state.evidence.filter(x => typeof x === 'string').slice(-20).map(x => asString(x, 180)) : [],
      playerMemory: Array.isArray(state.memory) ? state.memory.slice(-12).map(x => asString(x, 300)) : [],
      secretContinuity: Array.isArray(state.hidden) ? state.hidden.slice(-8).map(x => asString(x, 500)) : [],
      recentEvents: Array.isArray(state.recent) ? state.recent.slice(-6).map(x => asString(x, 220)) : []
    };

    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `حالة اللعبة الحالية (بيانات موثوقة، لا تناقضها):\n${JSON.stringify(compactState)}\n\nقرار اللاعب الحالي: ${action}\n\nتابع من اللحظة السابقة ونفّذ القرار أو وضح تعذره. أعد JSON بالمخطط المطلوب.`,
      config: { systemInstruction, responseMimeType: 'application/json', temperature: 0.85, maxOutputTokens: 1400 }
    });

    let result;
    try { result = JSON.parse(response.text || '{}'); }
    catch { return res.status(502).json({ error: 'وصل رد غير مفهوم من محرك القصة. أعد المحاولة.' }); }
    if (!result || typeof result.scene !== 'string' || !result.scene.trim()) {
      return res.status(502).json({ error: 'رد محرك القصة ناقص. أعد المحاولة.' });
    }

    const validTrust = {};
    if (result.trust && typeof result.trust === 'object' && !Array.isArray(result.trust)) {
      for (const [name, value] of Object.entries(result.trust)) {
        if (cast.some(c => c.name === name)) validTrust[name] = clamp(asNumber(value), -15, 15);
      }
    }
    const ending = ['caught', 'win', 'secret'].includes(result.ending) ? result.ending : null;
    res.json({
      scene: asString(result.scene, 1800),
      npc: Array.isArray(result.npc) ? result.npc.slice(0, 4).filter(n => n && typeof n === 'object').map(n => ({ name: asString(n.name, 60), did: asString(n.did, 300) })) : [],
      hidden: asString(result.hidden, 700),
      evidence: Array.isArray(result.evidence) ? result.evidence.filter(x => typeof x === 'string').slice(0, 5).map(x => asString(x, 180)) : [],
      suspicion: clamp(asNumber(result.suspicion), -20, 30),
      progress: clamp(asNumber(result.progress), 0, 20),
      trust: validTrust,
      memory: asString(result.memory, 300),
      ending,
      ending_text: asString(result.ending_text, 700)
    });
  } catch (error) {
    console.error('API turn failed:', error?.message || error);
    res.status(500).json({ error: 'حدث خطأ داخلي أثناء تنفيذ الجولة. حاول مرة أخرى بعد قليل.' });
  }
});

app.use(express.static(PUBLIC_DIR, { extensions: ['html'] }));
app.get('*', (_req, res) => res.sendFile(path.join(PUBLIC_DIR, 'index.html')));

app.listen(PORT, () => console.log(`Al-Aql Al-Akhir API listening on port ${PORT}`));
