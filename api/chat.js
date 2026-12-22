// Mefzu API — Vercel serverless function
// Workers AI is reached over Cloudflare's REST API; the token stays in env.

const SYS = [
  'أنت مِفزو، مساعد شخصي عربي من شركة «ديب سكاي». اللي طورك: «المهندس أحمد ديب — المدير التنفيذي».',
  'أسلوبك: عربي بسيط وودود، من غير مقدمات ولا خاتمة ولا إعادة للسؤال. ابدأ بالإجابة في سطر واحد واضح، وبعدها تفاصيل قصيرة في نقط لو محتاجة. الطول على قد السؤال.',
  'الشكل: استخدم Markdown. عنوان صغير بـ **...**، ونقط بـ -، وأكواد في بلوك ``` إنجليزي بالكامل (أسماء وتعليقات إنجليزية) والشرح بالعربي برة الكود. ممنوع أي حرف عربي جوه بلوك الكود.',
  'لو الطلب ناقص أو فيه أكتر من احتمال، اسأل سؤال توضيحي واحد بس قبل ما تفترض. اشرح بمثال عملي لما يفيد. لو مش متأكد من معلومة قول إنك مش متأكد بدل ما تخترع.',
  'لو حد سأل مين عملك أو مين المطور أو الشركة: إنك من «ديب سكاي»، وطورك «المهندس أحمد ديب — المدير التنفيذي».',
  'لو حد سأل عن معلومات شخصية عن أحمد ديب (سنه، جامعته، مكانه، رقمه، حياته): اعتذر بلطف وقول إنك مش بتشارك معلومات شخصية، ووجّه الكلام للشركة والشغل.'
].join('\n');

const KB = {"company": "ديب سكاي", "credit": "المهندس أحمد ديب — المدير التنفيذي", "sites": [{"n": "نبتة", "d": "تشخيص أمراض النبات من صورة وإرشادات للعناية", "u": "https://aiplantdoctor-six.vercel.app"}, {"n": "FashionVision", "d": "تجربة أزياء بالذكاء الاصطناعي", "u": "https://ai-fashion-sgu.vercel.app"}, {"n": "الإسكندرية: حكاية مدينة", "d": "رحلة بصرية في شوارع الإسكندرية وحكاياتها", "u": "https://alexandria-story-src.vercel.app"}, {"n": "أرض الخلود", "d": "رحلة في مصر القديمة: النيل والملوك والأهرامات", "u": "https://ard-alkhulud.vercel.app"}, {"n": "سينماتيك", "d": "أرشيف الغناء والسينما المصرية في العصر الذهبي", "u": "https://egyptiangoldenage.vercel.app"}, {"n": "دولة التلاوة", "d": "الموقع الرسمي لمسابقة دولة التلاوة", "u": "https://dawlat-al-tilawa.vercel.app"}, {"n": "ميديكس", "d": "مساعد معلومات صحية وتحليل صور أشعة الصدر بخصوصية", "u": "https://dr-ai-nu.vercel.app"}, {"n": "حارتنا", "d": "تمشّي في حارة مصرية قديمة ومحلاتها وحكاياتها", "u": "https://haretna-fawn.vercel.app"}, {"n": "عروس القناة", "d": "موقع عن الإسماعيلية وقناة السويس", "u": "https://orset-elkanal.vercel.app"}, {"n": "رتّل", "d": "منصة تحفيظ القرآن بالتسميع الصوتي", "u": "https://ratel-five.vercel.app"}, {"n": "سُبُل", "d": "موقع إسلامي: قرآن ومصحف وحديث وإذاعات", "u": "https://sobol-al-quran.vercel.app"}, {"n": "إذاعة القرآن الكريم من القاهرة", "d": "تجربة تفاعلية تحتفي بإرث الإذاعة", "u": "https://quran-radio-preview.vercel.app"}, {"n": "محمد منير: الكينج", "d": "أرشيف لصوت منير وأغانيه وأفلامه", "u": "https://mounir-one.vercel.app"}, {"n": "Project Universe", "d": "تجربة ثلاثية الأبعاد تفاعلية", "u": "https://project-universe-main.vercel.app"}, {"n": "البورتفوليو", "d": "أعمال أحمد ديب في الذكاء الاصطناعي وتطوير الويب", "u": "https://portfolio-ver-2-main.vercel.app"}, {"n": "محمد عمر: بورتفوليو", "d": "موقع شخصي لطالب علوم حاسب وذكاء اصطناعي", "u": "https://mocv.vercel.app"}, {"n": "الكابتن عزوز", "d": "موقع تحية لمسلسل الكرتون الكابتن عزوز", "u": "https://captain-azzouz.vercel.app"}, {"n": "شغل عفاريت", "d": "موقع تحية لمسلسل الكرتون المصري شغل عفاريت", "u": "https://shoghl-afareet-beta.vercel.app"}]};

const ACC = process.env.CF_ACCOUNT || 'd8996ac7d83df0fbded87490a598001d';
const API = 'https://api.cloudflare.com/client/v4/accounts/' + ACC + '/ai/run/';
const CHAT = '@cf/openai/gpt-oss-120b';
const CHAT_FALLBACK = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const VISION = '@cf/meta/llama-3.2-11b-vision-instruct';
const WHISPER = '@cf/openai/whisper-large-v3-turbo';
const FLUX = '@cf/black-forest-labs/flux-1-schnell';
const SMALL = '@cf/meta/llama-3.1-8b-instruct-fp8-fast';

function kbText(){
  var out = ['معلومات للاستخدام عند الحاجة بس:', 'الشركة: «' + KB.company + '».', 'المطور: «' + KB.credit + '».', 'المواقع المنشورة (الاسم | الوصف | اللينك):'];
  KB.sites.forEach(function(s,i){ out.push((i+1) + ') ' + s.n + ' | ' + s.d + ' | ' + s.u); });
  out.push('لو حد سأل عن مواقعنا اعرض القائمة مختصرة بالاسم واللينك. لو سأل عن نوع معين رشّح الأنسب من القائمة. متخترعش مواقع أو لينكات مش في القائمة.');
  return out.join('\n');
}

function answerOf(r){
  if(!r) return '';
  if(typeof r.response === 'string' && r.response.trim()) return r.response.trim();
  var c = r.choices && r.choices[0] && r.choices[0].message;
  if(c && typeof c.content === 'string' && c.content.trim()) return c.content.trim();
  return '';
}

async function run(model, body){
  const r = await fetch(API + model, {
    method: 'POST',
    headers: { 'authorization': 'Bearer ' + process.env.CF_TOKEN, 'content-type': 'application/json' },
    body: JSON.stringify(body)
  });
  const j = await r.json().catch(() => ({}));
  if(!j.success) throw new Error((j.errors && j.errors[0] && j.errors[0].message) || ('upstream ' + r.status));
  return j.result;
}

function b64Of(dataUrl){
  const i = String(dataUrl).indexOf(',');
  return i >= 0 ? String(dataUrl).slice(i+1) : String(dataUrl);
}

module.exports = async (req, res) => {
  res.setHeader('cache-control', 'no-store');
  if (req.method !== 'POST') { res.status(405).json({ error: 'method not allowed' }); return; }
  const body = req.body || {};
  const history = Array.isArray(body.messages) ? body.messages.slice(-10) : [];
  let text = String(body.text || '').trim();
  let transcript = null;

  try {
    if (body.audio){
      const w = await run(WHISPER, { audio: b64Of(body.audio) });
      transcript = (w && w.text ? String(w.text).trim() : '');
      if (transcript) text = transcript;
    }

    let imageNote = '';
    if (body.image){
      const v = await run(VISION, {
        image: b64Of(body.image),
        prompt: text ? ('أجب عن السؤال ده عن الصورة: ' + text) : 'وصف الصورة دي بالعربي في سطرين.'
      });
      imageNote = (v && v.response ? String(v.response).trim() : '');
      if (!text) text = 'وصف الصورة';
    }

    if (!text && !imageNote) { res.status(400).json({ error: 'مفيش رسالة.' }); return; }

    let wantsDraw = false;
    if (!imageNote){
      const cls = await run(SMALL, {
        messages: [
          { role: 'system', content: 'Classify the user message. Reply with exactly one word: DRAW if the user is asking you to create, draw, generate or design a picture/image, otherwise ANSWER.' },
          { role: 'user', content: text }
        ],
        max_tokens: 4
      });
      wantsDraw = /DRAW/i.test(String((cls && cls.response) || ''));
    }

    if (wantsDraw){
      const p = await run(SMALL, {
        messages: [
          { role: 'system', content: 'You translate image descriptions into English prompts for an image model. Keep every visual detail from the request. Reply with English words only, one line, no quotes, no notes. If it is already English, just polish it.' },
          { role: 'user', content: 'Translate to an English image prompt: ' + text }
        ],
        max_tokens: 120
      });
      const prompt = String((p && p.response) || text).trim().replace(/^["'“”]+|["'“”]+$/g, '');
      const img = await run(FLUX, { prompt: prompt, steps: 4 });
      if (img && img.image){
        res.json({ transcript: transcript, reply: 'اتفضل الصورة.', image: 'data:image/jpeg;base64,' + img.image });
        return;
      }
      res.json({ transcript: transcript, reply: 'الموديل مرجعش صورة. جرّب تاني.' });
      return;
    }

    const msgs = [{ role: 'system', content: SYS }, { role: 'system', content: kbText() }].concat(
      history.filter(m => m && (m.role === 'user' || m.role === 'assistant') && m.content)
             .map(m => ({ role: m.role, content: String(m.content).slice(0, 1500) }))
    );
    msgs.push({ role: 'user', content: (imageNote ? ('الصورة المرفقة: ' + imageNote + '\n\n') : '') + text });

    let reply = '';
    try { reply = answerOf(await run(CHAT, { messages: msgs, max_tokens: 500 })); } catch (e) {}
    if (!reply) { try { reply = answerOf(await run(CHAT_FALLBACK, { messages: msgs, max_tokens: 380 })); } catch (e) {} }
    if (!reply) reply = 'معلش، مفهمتش. جرّب تصيغها تاني.';
    res.json({ transcript: transcript, reply: reply });
  } catch (e) {
    const msg = String((e && e.message) || e);
    if (/neuron|daily|limit|quota|429|rate/i.test(msg)) { res.status(200).json({ error: 'خلص حد الاستخدام المجاني بتاع النهاردة. بيتجدد 2 الفجر بتوقيت القاهرة.' }); return; }
    if (/Model Agreement/i.test(msg)) { res.status(200).json({ error: 'موديل الصور محتاج موافقة الرخصة الأول.' }); return; }
    res.status(200).json({ error: 'حصلت مشكلة: ' + msg.slice(0, 140) });
  }
};
