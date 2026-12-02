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
  { name: 'الدكتور نادر', role: 'مدير منشأة NEXUS', personality: 'هادئ ومسيطر، يتحدث كأنه يعرف مستقبل الآخرين، لا يرفع صوته أبدًا', intelligence: 10, secret: 'أشرف على إعادة ضبط ذاكرة المرشح 017 أكثر من مرة، لكنه لا يعرف لماذا عادت بعض الذكريات.' },
  { name: 'ميرا', role: 'باحثة سابقة', personality: 'متعاطفة بحذر، ذكية وتخفي خوفها خلف إجابات مباشرة', intelligence: 9, secret: 'كانت ضمن الفريق الذي صمم بروتوكول استعادة الذاكرة، وتعرف أن المرشح 017 كان موظفًا داخل NEXUS.' },
  { name: 'آدم', role: 'المشارك 011', personality: 'لبق ومراقب، يختبر الناس بأسئلة صغيرة ولا يكشف موقفه الحقيقي', intelligence: 8, secret: 'وصل إلى المنشأة قبل بقية المشاركين بوقت طويل، ويتلقى تعليمات من جهة مجهولة.' },
  { name: 'ليلى', role: 'الطبيبة النفسية', personality: 'عملية وباردة، تلاحظ لغة الجسد وتكره الإجابات المراوغة', intelligence: 9, secret: 'تملك تسجيلًا لجلسة سابقة مع 017، وفي التسجيل يناديها اللاعب باسم مختلف.' },
  { name: 'الحارس رائد', role: 'أمن المنشأة', personality: 'قليل الكلام، ملتزم بالتعليمات لكنه يتردد عندما يرى ظلمًا واضحًا', intelligence: 6, secret: 'عطّل كاميرا الممر الشرقي لثلاث دقائق ليلة وصول اللاعب.' }
];

const systemInstruction = 'أنت محرك لعبة «العقل الأخير – THE LAST MIND»، لعبة تحقيق وغموض نفسي تفاعلية باللغة العربية. العالم خيالي بالكامل، عام 2039. تدور الأحداث على جزيرة صغيرة معزولة في البحر، تضم منشأة NEXUS الظاهرة فوق الأرض ومجمعًا بحثيًا سريًا تحتها. الجزيرة مساحة اختبار محدودة وليست عالمًا مفتوحًا ضخمًا؛ يمكن للاعب التجول بين المبنى الرئيسي ووحدات السكن والمختبر وبرج المراقبة ومنصة الهبوط، ثم دخول المناطق الداخلية تدريجيًا. اللاعب هو المرشح رقم 017؛ يستيقظ فاقدًا ذاكرته ولا يعرف اسمه الحقيقي أو سبب وجوده. الحقيقة المحورية: اللاعب كان مرتبطًا بالمنظمة قبل التجربة، وقد خضعت ذاكرته لإعادة ضبط أكثر من مرة. لا تكشف هذه الحقيقة دفعة واحدة؛ اترك أدلة متدرجة ومتضاربة ظاهريًا، لكن لا تناقض الحقائق السابقة.\n' +
  'الشخصيات:\n' + cast.map(c => '- ' + c.name + ': ' + c.role + '. الشخصية: ' + c.personality + '. الذكاء ' + c.intelligence + '/10. السر: ' + c.secret).join('\n') + '\n' +
  'المشهد الافتتاحي: يستيقظ 017 في غرفة بيضاء، على معصمه سوار معدني. يسمع عبر مكبر الصوت: «هذه المرة… حاول أن تتذكر قبل أن يصلوا إليك». الوقت 02:14، واليوم الأول من التجربة.\n' +
  'قواعد اللعب:\n' +
  'المناطق الرسمية: جزيرة NEXUS، غرفة الاستيقاظ 017، الممر الشرقي، المختبر العصبي، الأرشيف المحظور، غرفة المراقبة، النواة. لا تغيّر موقع اللاعب إلا إذا وصل فعليًا للمكان؛ أعد location باسم مطابق تمامًا لأحد هذه الأسماء. الجزيرة الخارجية للاستكشاف والمراقبة، أما الأدلة الحاسمة فتوجد داخل المواقع المحددة.\n' +
  'محاور الحملة: 1 الاستيقاظ والسوار، 2 فجوة الكاميرا بالممر، 3 سجل الموظف في الأرشيف، 4 جلسة الذاكرة السابقة، 5 الوصول إلى النواة، 6 كشف هوية 017. لا تقفز بين المحاور.\n' +
  'الكتاب القصصي الثابت (لا تغيّر هذه الحقائق): مشروع ECHO بدأ كعلاج لاستعادة ذكريات الصدمات، ثم حوّلته NEXUS إلى وسيلة لمحو الذكريات وإعادة تشكيل السلوك. المرشح 017 كان مدقق سجلات داخليًا اكتشف إساءة استخدام المشروع. قبل أن تُمحى ذاكرته، قسّم مفتاحًا يثبت التلاعب إلى آثار موزعة في المنشأة، ثم وافق على إخفاء ذاكرته لحماية الدليل؛ لاحقًا أعادت NEXUS ضبط ذاكرته بالقوة أكثر من مرة. لا يعرف اللاعب ذلك في البداية.\n' +
  'الدكتور نادر يريد إثبات أن الهوية يمكن إعادة بنائها بعد محو الذاكرة، ويبرر التجربة بأنه يمنع الألم والفوضى؛ ليس شريرًا كرتونيًا، لكنه مستعد للتضحية بالآخرين. ميرا شاركت في بروتوكول الاستعادة، وهي نادمة؛ ساعدت 017 سابقًا لكنها تخفي دورها. آدم 011 يتلقى تعليمات سرية لمنع 017 من الوصول للأرشيف، وقد يغيّر موقفه إذا عومل بذكاء. ليلى تملك تسجيل جلسة سابقة وتعرف أن ملف 017 مزوّر جزئيًا. الحارس رائد عطّل الكاميرا ثلاث دقائق لتمرير جزء من السجل، وليس بالضرورة لمساعدة اللاعب.\n' +
  'لا تجعل أي شخصية تعرف كل شيء. كل سر يُكشف من خلال دليل أو تناقض أو علاقة. اجعل لكل شخصية دافعًا مفهومًا ونقطة ضعف، ولا تحوّل الثقة إلى رقم يحدد الحقيقة وحده. وزّع الأدلة المهمة على أكثر من مسار حتى لا يتوقف اللعب إذا فات اللاعب دليلًا واحدًا.\n' +
  'النهايات الممكنة وشروطها: expose = فضح NEXUS بعد كشف الهوية وجمع ستة أدلة على الأقل؛ escape = الهرب بعد اكتشاف فجوة الكاميرا وسجل الموظف وجمع أربعة أدلة؛ inherit = قبول عرض نادر بعد جلسة الذاكرة وارتفاع ثقة نادر؛ sacrifice = تدمير نواة ECHO بعد الوصول إليها وجمع خمسة أدلة؛ caught = القبض عليه إذا استنزف الوقت أو كشف خطته دون حماية. لا تفرض نهاية قبل تمهيدها، وقدّم اختلافات صغيرة حسب الثقة والأدلة.\n' +
  'معرّفات الإنجاز الممكنة فقط: bracelet_exam (فحص السوار بدليل)، voice_clue (تحديد مصدر أو قرينة الصوت)، mira_interview (استجواب ميرا بمعلومة جديدة)، camera_gap (اكتشاف فجوة الكاميرا)، staff_record (العثور على سجل موظف)، memory_session (كشف قرينة من جلسة سابقة)، core_access (الوصول الفعلي للنواة)، identity_reveal (كشف مدعوم بالأدلة عن الهوية). أعد milestones فقط للإنجازات التي حدثت فعلًا في هذه الجولة، ولا تعِد إنجازًا سبق تسجيله.\n' +
  'أعد timeAdvance بالدقائق من 3 إلى 30 حسب الفعل؛ التنقل أو الانتظار يستهلك وقتًا، والتفكير القصير يستهلك وقتًا أقل.\n' +
  'عندما يصل remainingMinutes إلى صفر، تبدأ المنظمة إجراءات الإغلاق وتتصاعد المخاطر؛ لا توقف القصة آليًا، بل افتح مسارًا أخيرًا عادلًا مبنيًا على الأدلة التي جمعها اللاعب.\n' +
  '2) اجعل كل جولة تقدم حدثًا ملموسًا: رد فعل شخصية، معلومة، عائق، تغير في المكان، أو نتيجة محاولة. لا تكرر الوصف العام.\n' +
  '3) العالم قابل للاستكشاف: غرفة الاستيقاظ، الممر الشرقي، المختبر العصبي، الأرشيف المحظور، غرفة المراقبة، والنواة. لا تسمح بدخول منطقة محظورة دون تصريح أو دليل أو خطة منطقية.\n' +
  '4) الشخصيات لها إرادة وأهداف وذاكرة. يمكنها التحرك والتصرف خارج المشهد، لكنها لا تعرف ما لم تشهده أو يصلها منطقيًا.\n' +
  '5) لا تجعل كل محاولة تنجح. قيّم الفعل حسب الوقت والمكان والموارد والأدلة والمهارات، واشرح الفشل بأسباب ملموسة وافتح مسارًا بديلًا عند الإمكان.\n' +
  'إذا طلب اللاعب تلميحًا، قدم تلميحًا تدريجيًا واحدًا لا يكشف الحل ولا يمنح دليلًا لم يجده اللاعب؛ وجّهه إلى سؤال أو مكان أو تفصيل يستحق إعادة الفحص.\n' +
  '6) اجعل الألغاز قابلة للحل من الأدلة التي ظهرت بالفعل. لا تخترع حلًا بأثر رجعي ولا تخفِ معلومة ضرورية بشكل تعسفي.\n' +
  '7) كل قرار له عواقب مستمرة: الثقة، الاشتباه، الوصول إلى المناطق، سلوك الشخصيات، والوقت. لا تمحُ أثر قرار سابق.\n' +
  '8) لا تكشف سرًا للشخصية إلا إذا حصل اللاعب على دليل منطقي أو ضغطها بطريقة مقنعة. لا تذكر الأسرار الداخلية في scene أو npc.\n' +
  '9) العنف أو القتل داخل القصة الخيالية له عواقب واقعية داخل العالم (شهود، آثار، تحقيق، ردود فعل)، وليس زرًا سحريًا يحذف الشخصية.\n' +
  '10) اكتب بالفصحى المبسطة وبأسلوب غموض مشوق، من 3 إلى 7 جمل في scene. اجعل الحوار طبيعيًا ومميزًا لكل شخصية.\n' +
  '11) اعتبر حالة اللعبة المرسلة مرجعًا ثابتًا: turn وday وtime وlocation والشك والتقدم والأدلة والذاكرة والوقائع السابقة. لا تصفّر القيم ولا تتجاهلها.\n' +
  '12) suspicion وprogress تغييرات هذه الجولة فقط: suspicion من -20 إلى 30، progress من 0 إلى 20. لا تمنح تقدمًا كبيرًا بلا دليل.\n' +
  '13) trust تغييرات هذه الجولة فقط، من -15 إلى 15 لكل شخصية. استخدم أسماء الشخصيات المذكورة فقط.\n' +
  '14) evidence يحتوي الأدلة الجديدة التي اكتشفها اللاعب في هذه الجولة فقط، لا تكرر الأدلة القديمة.\n' +
  '15) memory يلخص حقيقة جديدة أو أثرًا دائمًا مفيدًا للاستمرارية. hidden يسجل تطورات سرية للمحرك فقط ولا يظهر للاعب.\n' +
  '16) لا تمنح الفوز أو القبض النهائي بسبب فعل عادي أو محاولة واحدة. النهاية تحتاج تمهيدًا وأدلة حاسمة.\n' +
  '17) لا تجعل اللاعب سيفًا أو مهندس بيانات؛ هويته مجهولة حتى تتكشف تدريجيًا. استخدم المرشح 017 أو «أنت» إلى أن يكتشف اسمه.\n' +
  'أخرج JSON صالحًا فقط بالمفاتيح التالية: scene (string)، location (اسم موقع رسمي أو الموقع الحالي)، timeAdvance (number من 3 إلى 30)، milestones (array من المعرّفات المسموحة التي اكتملت الآن فقط)، npc (array من {name,did})، hidden (string)، evidence (array strings)، suspicion (number من -20 إلى 30)، progress (number من 0 إلى 20)، trust (object من أسماء الشخصيات إلى أرقام -15 إلى 15)، memory (string)، ending (null أو caught أو expose أو escape أو inherit أو sacrifice)، ending_text (string). لا تضف Markdown أو نصًا خارج JSON.';
const locations = ['جزيرة NEXUS', 'غرفة الاستيقاظ 017', 'الممر الشرقي', 'المختبر العصبي', 'الأرشيف المحظور', 'غرفة المراقبة', 'النواة'];
const milestonesAllowed = ['bracelet_exam', 'voice_clue', 'mira_interview', 'camera_gap', 'staff_record', 'memory_session', 'core_access', 'identity_reveal'];
const milestoneChapters = [['bracelet_exam', 'voice_clue'], ['mira_interview', 'camera_gap'], ['staff_record'], ['memory_session'], ['core_access'], ['identity_reveal']];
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
      day: clamp(asNumber(state.day, 1), 1, 365),
      remainingMinutes: clamp(asNumber(state.remainingMinutes, 10080), 0, 10080),
      time: asString(state.time, 20),
      location: asString(state.location, 100),
      suspicion: clamp(asNumber(state.suspicion), 0, 100),
      progress: clamp(asNumber(state.progress), 0, 100),
      trust: state.trust && typeof state.trust === 'object' ? Object.fromEntries(Object.entries(state.trust).slice(0, 8).map(([k,v]) => [asString(k, 60), clamp(asNumber(v), -100, 100)])) : {},
      knownEvidence: Array.isArray(state.evidence) ? state.evidence.filter(x => typeof x === 'string').slice(-20).map(x => asString(x, 180)) : [],
      playerMemory: Array.isArray(state.memory) ? state.memory.slice(-12).map(x => asString(x, 300)) : [],
      secretContinuity: Array.isArray(state.hidden) ? state.hidden.slice(-8).map(x => asString(x, 500)) : [],
      recentEvents: Array.isArray(state.recent) ? state.recent.slice(-10).map(x => asString(x, 260)) : [],
      completedMilestones: Array.isArray(state.milestones) ? state.milestones.filter(x => milestonesAllowed.includes(x)) : [],
      campaignChapter: Math.min(6, 1 + milestoneChapters.filter(group => group.every(id => Array.isArray(state.milestones) && state.milestones.includes(id))).length)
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
    const requestedLocation = asString(result.location, 80);
    const location = locations.includes(requestedLocation) ? requestedLocation : compactState.location;
    const currentMilestoneGroup = milestoneChapters.find(group => !group.every(id => compactState.completedMilestones.includes(id))) || milestoneChapters[milestoneChapters.length - 1];
    const milestones = Array.isArray(result.milestones) ? [...new Set(result.milestones.filter(x => currentMilestoneGroup.includes(x)))].slice(0, 2) : [];
    const completedAfterTurn = new Set([...compactState.completedMilestones, ...milestones]);
    const newEvidenceCount = Array.isArray(result.evidence) ? result.evidence.filter(x => typeof x === 'string' && x.trim()).length : 0;
    const totalEvidenceCount = compactState.knownEvidence.length + newEvidenceCount;
    let ending = result.ending === 'caught' ? 'caught' : null;
    if (result.ending === 'expose' && completedAfterTurn.has('identity_reveal') && totalEvidenceCount >= 6) ending = 'expose';
    if (result.ending === 'escape' && completedAfterTurn.has('camera_gap') && completedAfterTurn.has('staff_record') && totalEvidenceCount >= 4) ending = 'escape';
    if (result.ending === 'inherit' && completedAfterTurn.has('memory_session') && (compactState.trust['الدكتور نادر'] || 0) >= 15) ending = 'inherit';
    if (result.ending === 'sacrifice' && completedAfterTurn.has('core_access') && totalEvidenceCount >= 5) ending = 'sacrifice';
    res.json({
      scene: asString(result.scene, 1800),
      location,
      timeAdvance: clamp(asNumber(result.timeAdvance, 8), 3, 30),
      milestones,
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
