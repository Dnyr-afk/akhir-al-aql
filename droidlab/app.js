// DroidLab release: guided, local-only Android troubleshooting.
const $=id=>document.getElementById(id);
const hasUsb=()=>!!(navigator.usb&&navigator.usb.requestDevice);
function updateChecks(){ $('checkUsb').textContent=hasUsb()?'مدعوم مبدئيًا':'غير مدعوم في هذا المتصفح';$('checkModel').textContent=$('model').value.trim()?'تم إدخال الموديل':'ناقص';$('checkNet').textContent=navigator.onLine?'متصل':'غير متصل';}
$('usbBtn').addEventListener('click',async()=>{if(!hasUsb()){$('usbPill').textContent='غير مدعوم';$('usbInfo').textContent='هذا المتصفح لا يتيح WebUSB. جرّب متصفحًا متوافقًا على جهاز يدعم USB Host/OTG. لا يمكن للتطبيق تنفيذ ADB أو التفليش.';updateChecks();return;}try{const d=await navigator.usb.requestDevice({filters:[]});$('usbPill').textContent='تم اختيار جهاز';$('usbInfo').textContent='تم اكتشاف جهاز USB: '+(d.productName||'جهاز غير معروف')+'. هذا لا يعني إمكانية قراءة النظام أو تفليشه.';}catch(e){$('usbPill').textContent='لم يتم الاتصال';$('usbInfo').textContent=e.name==='NotFoundError'?'لم يتم اختيار جهاز.':'تعذر الوصول إلى الجهاز: '+e.message;}updateChecks();});
$('diagBtn').addEventListener('click',()=>{updateChecks();$('usbPill').textContent=hasUsb()?'USB API متاح':'USB API غير متاح';$('usbInfo').textContent='اكتمل الفحص المحلي. دعم USB وحده لا يمنح صلاحيات ADB أو Download Mode أو تثبيت Firmware.';});
$('model').addEventListener('input',updateChecks);
$('saveBtn').addEventListener('click',()=>{const data={brand:$('brand').value,model:$('model').value,android:$('android').value,status:$('status').value};localStorage.setItem('droidlab-device',JSON.stringify(data));$('saveMsg').textContent='تم حفظ بيانات الجهاز على هذا المتصفح.';updateChecks();});
try{const d=JSON.parse(localStorage.getItem('droidlab-device')||'null');if(d){$('model').value=d.model||'';$('android').value=d.android||'';$('status').value=d.status||$('status').value;}}catch{}
$('exportBtn').addEventListener('click',()=>{const guide=guides[$('issueType').value];const completed=[...$('guideSteps').querySelectorAll('input')].map((x,i)=>(x.checked?'[x] ':'[ ] ')+guide.steps[i]).join('\n');const report=['DroidLab Service Report','Generated: '+new Date().toLocaleString(),'Browser: '+navigator.userAgent,'Online: '+navigator.onLine,'Company: '+$('brand').value,'Model: '+$('model').value,'Android: '+$('android').value,'Status: '+$('status').value,'USB API: '+(hasUsb()?'Available':'Unavailable'),'Issue: '+guide.title,'Checklist:\n'+completed,'Notes:', $('notes').value,'','Reminder: This tool does not bypass Google FRP or flash firmware.'].join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));a.download='droidlab-report.txt';a.click();URL.revokeObjectURL(a.href);});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
updateChecks();
const guides={
 google:{title:'حماية FRP مفعّلة',desc:'هذه حماية ملكية من Google. لا تعِد ضبط المصنع مرة أخرى؛ اتبع الاسترداد الرسمي فقط.',steps:['اتصل بشبكة Wi‑Fi مستقرة من شاشة الإعداد.','جرّب استرداد حساب Google المرتبط سابقًا بالجهاز.','إذا نسيت البريد، استخدم صفحة العثور على البريد من Google.','إذا كان الجهاز مستعملًا، اطلب من المالك السابق إزالة حسابه بالطريقة الرسمية.','جهّز إثبات الشراء والهوية وتواصل مع دعم Samsung المعتمد.']},
 boot:{title:'مشكلة إقلاع',desc:'ابدأ بفحوصات آمنة لا تمسح بياناتك.',steps:['اشحن الهاتف 30 دقيقة باستخدام شاحن وكابل موثوقين.','افحص وجود تلف واضح في منفذ الشحن أو آثار سوائل.','افصل الملحقات وبطاقات الذاكرة إن أمكن.','إذا استمرت المشكلة، صوّر رسالة الخطأ وتواصل مع مركز صيانة معتمد.']},
 recovery:{title:'وضع Recovery',desc:'لا تختَر Wipe data/factory reset إذا كنت لا تريد مسح البيانات أو لا تعرف الحساب السابق.',steps:['صوّر الخيارات الظاهرة على الشاشة قبل أي اختيار.','لا تنفّذ مسح البيانات أو فتح محمّل الإقلاع كحل تجريبي.','استخدم Restart/Reboot system فقط إذا كان ظاهرًا وتفهم وظيفته.','إذا عاد الهاتف إلى Recovery، اطلب فحصًا فنيًا معتمدًا.']},
 download:{title:'وضع Download',desc:'هذا وضع صيانة منخفض المستوى. لا تثبّت ملفات Firmware عشوائية.',steps:['لا تفصل الكابل أثناء عملية تفليش بدأت بالفعل.','لا تبدأ تفليشًا دون معرفة رقم الموديل والمنطقة والملف الرسمي المطابق.','إذا لم تبدأ عملية صيانة، اخرج وفق تعليمات طرازك الرسمية أو راجع مركزًا معتمدًا.']},
 usb:{title:'مشكلة اتصال USB',desc:'اختبر الكابل والمنفذ أولًا؛ دعم WebUSB لا يساوي دعم ADB.',steps:['جرّب كابل بيانات آخر؛ بعض الكابلات للشحن فقط.','نظّف المنفذ بلطف دون أدوات معدنية أو سوائل.','جرّب منفذًا أو محول OTG متوافقًا.','تحقق من ظهور إشعار USB واختيار وضع نقل الملفات عند توفره.']},
 unknown:{title:'اجمع معلومات قبل التجربة',desc:'تجنّب أي خطوة تمسح البيانات إلى أن تتحدد المشكلة.',steps:['سجّل نص رسالة الخطأ حرفيًا.','اكتب رقم الموديل من ظهر الجهاز أو العلبة إن توفر.','اذكر آخر شيء حدث قبل ظهور المشكلة.','التقط صورة للشاشة واطلب تشخيصًا موثوقًا.']}
};
function renderGuide(){
 const g=guides[$('issueType').value];$('guideResult').innerHTML='<b>'+g.title+'</b><p>'+g.desc+'</p>';
 $('guideSteps').innerHTML=g.steps.map((s,i)=>'<label class="step"><input type="checkbox" data-step="'+i+'"><span>'+s+'</span></label>').join('');
 let saved=null;try{saved=JSON.parse(localStorage.getItem('droidlab-guide')||'null');}catch{}
 $('guideSteps').querySelectorAll('input').forEach((c,i)=>{c.checked=!!(saved&&saved.issue===$('issueType').value&&saved.state&&saved.state[i]);c.addEventListener('change',saveGuide);});
 saveGuide();
}
function saveGuide(){const state=[...$('guideSteps').querySelectorAll('input')].map(x=>x.checked);localStorage.setItem('droidlab-guide',JSON.stringify({issue:$('issueType').value,state}));}
$('issueType').addEventListener('change',renderGuide);
$('resetSteps').addEventListener('click',()=>{$('guideSteps').querySelectorAll('input').forEach(x=>x.checked=false);saveGuide();});
try{const g=JSON.parse(localStorage.getItem('droidlab-guide')||'null');if(g&&guides[g.issue])$('issueType').value=g.issue;}catch{}
renderGuide();
window.addEventListener('online',updateChecks);window.addEventListener('offline',updateChecks);
