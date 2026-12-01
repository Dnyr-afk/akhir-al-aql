import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';

const app = express();
app.use(express.json({ limit: '80kb' }));
app.use(express.static('public'));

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
أخرج JSON صالحًا فقط بالمفاتيح التالية: scene (string)، npc (array من {name,did})، hidden (string)، evidence (array strings)، suspicion (number من -20 إلى 30)، progress (number من 0 إلى 20)، trust (object من أسماء الشخصيات إلى أرقام -15 إلى 15)، memory (string)، ending (null أو caught أو win أو secret)، ending_text (string). لا تضف Markdown أو نصًا خارج JSON.`;

function safeString(value, max = 500) { return typeof value === 'string' ? value.slice(0, max) : ''; }
app.post('/api/turn', async (req, res) => {
  try {
    const key = process.env.GEMINI_API_KEY;
    if (!key || key.includes('ضع_مفتاح')) return res.status(503).json({ error: 'أضف مفتاح Gemini في متغير GEMINI_API_KEY على الخادم أولًا.' });
    const { state, action } = req.body || {};
    if (!state || !safeString(action, 1200).trim()) return res.status(400).json({ error: 'أرسل حالة اللعبة وقرارًا واضحًا.' });
    const compactState = {
      turn: Number(state.turn) || 1,
      suspicion: Number(state.suspicion) || 0,
      progress: Number(state.progress) || 0,
      trust: state.trust || {},
      knownEvidence: Array.isArray(state.evidence) ? state.evidence.slice(-25) : [],
      playerMemory: Array.isArray(state.memory) ? state.memory.slice(-18) : [],
      secretContinuity: Array.isArray(state.hidden) ? state.hidden.slice(-12) : [],
      recentEvents: Array.isArray(state.recent) ? state.recent.slice(-6) : []
    };
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || 'gemini-3.8-flash',
      contents: `حالة اللعبة الحالية (بيانات موثوقة، لا تناقضها):\n${JSON.stringify(compactState)}\n\nقرار اللاعب الحالي: ${safeString(action, 1200)}\n\nتابع من اللحظة السابقة ونفّذ القرار أو وضح تعذره. أعد JSON بالمخطط المطلوب.`,
      config: { systemInstruction, responseMimeType: 'application/json', temperature: 0.9, maxOutputTokens: 1200 }
    });
    let result;
    try { result = JSON.parse(response.text || '{}'); }
    catch { throw new Error('لم يرجع النموذج استجابة منظمة. أعد المحاولة.'); }
    if (!result || typeof result.scene !== 'string') throw new Error('استجابة الذكاء الاصطناعي غير مكتملة. أعد المحاولة.');
    result.npc = Array.isArray(result.npc) ? result.npc.slice(0, 4) : [];
    result.evidence = Array.isArray(result.evidence) ? result.evidence.filter(x => typeof x === 'string').slice(0, 5) : [];
    result.hidden = safeString(result.hidden, 700);
    result.memory = safeString(result.memory, 300);
    result.ending_text = safeString(result.ending_text, 700);
    result.suspicion = Math.max(-20, Math.min(30, Number(result.suspicion) || 0));
    result.progress = Math.max(0, Math.min(20, Number(result.progress) || 0));
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message || 'حدث خطأ أثناء الاتصال بالذكاء الاصطناعي.' });
  }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Al-Aql Al-Akhir running on port ${port}`));
