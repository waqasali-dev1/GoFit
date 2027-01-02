// Optional pilot. No provider credentials, profile uploads or stored photos.
(() => {
  "use strict";
  const words = [
    "Coach|المدرب|کوچ|Coach",
    "Scan food|صوّر وجبتك|کھانا اسکین کریں|Khana scan karein",
    "Messages|الرسائل|پیغامات|Messages",
    "Scans|الصور|اسکین|Scans",
    "Ask a general fitness question…|اسأل عن اللياقة…|ورزش کے بارے میں پوچھیں…|Workout ka sawal poochhein…",
    "Send|أرسل|بھیجیں|Bhejein",
    "Camera|الكاميرا|کیمرہ|Camera",
    "Gallery|المعرض|گیلری|Gallery",
    "Estimate meal|تقدير الوجبة|اندازہ لگائیں|Estimate karein",
    "Review portions|راجع الكميات|مقدار چیک کریں|Portion check karein",
    "Log meal|سجّل الوجبة|کھانا درج کریں|Meal log karein",
    "Discard|إلغاء|منسوخ کریں|Cancel",
    "Clear chat|مسح المحادثة|چیٹ مٹائیں|Chat mitayein",
    "Today's plan|خطة اليوم|آج کا پلان|Aaj ka plan",
    "See 3D demo|عرض ثلاثي الأبعاد|تھری ڈی ڈیمو|3D demo dekhein",
    "Meals|الوجبات|کھانا|Meals",
    "Progress|التقدم|پیش رفت|Progress",
    "Try again later. Manual entry is available.|حاول لاحقا أو سجّل يدويا.|بعد میں کوشش کریں یا خود درج کریں۔|Baad mein try karein ya manual log karein.",
    "Daily limit reached|بلغت الحد اليومي|آج کی حد مکمل ہے|Aaj ki limit poori hai",
    "Working…|جارٍ التحليل…|انتظار کریں…|Thora intezar…",
    "Estimated totals. Edit grams or values per 100 g. Check oil and sauces.|تقديرات فقط. عدّل الوزن أو القيم لكل 100 غ وتحقق من الزيت والصلصات.|اندازہ ہے۔ وزن یا فی 100 گرام کی مقدار بدلیں۔ تیل اور چٹنی چیک کریں۔|Andaza hai. Weight ya per 100g values badlein. Oil aur sauce check karein.",
    "Adult test only. Google Gemini may retain and review what I submit. I agree to send only general questions or sample food photos without personal, sensitive or health information.|للبالغين فقط. قد يحتفظ Google Gemini بما أرسله ويراجعه. أوافق على إرسال أسئلة عامة أو صور طعام تجريبية خالية من المعلومات الشخصية أو الصحية أو الحساسة.|صرف بالغ افراد۔ Google Gemini مواد محفوظ اور چیک کر سکتا ہے۔ میں صرف عام سوال یا کھانے کی نمونہ تصویر بھیجوں گا جس میں ذاتی، حساس یا طبی معلومات نہ ہوں۔|Sirf adults. Google Gemini content save aur review kar sakta hai. Main sirf aam sawal ya sample food photo bhejoon ga. Koi personal, sensitive ya health info nahi.",
    "Meal saved|تم حفظ الوجبة|کھانا درج ہوگیا|Meal save ho gayi",
    "Remove|حذف|ہٹائیں|Hataein",
    "Close|إغلاق|بند کریں|Band karein",
    "No food detected. Try a clearer photo.|لم نكتشف طعامًا. جرّب صورة أوضح.|کھانا نظر نہیں آیا۔ صاف تصویر لیں۔|Khana nazar nahi aya. Clear photo lein.",
    "Resets|يتجدد|ری سیٹ|Reset",
    "Check your values|تحقق من القيم|تفصیل چیک کریں|Values check karein",
    "Choose a clear food photo, up to 12 MB.|اختر صورة طعام حتى 12 ميغابايت.|کھانے کی صاف تصویر، 12 ایم بی تک۔|Clear food photo choose karein, 12 MB tak.",
    "Your next meal|وجبتك التالية|اگلا کھانا|Agli meal",
    "Protein left|البروتين المتبقي|باقی پروٹین|Protein baqi",
    "GoFit help|مساعدة GoFit|GoFit مدد|GoFit help",
    "Open Train, then tap Demo & muscles under an exercise. Tap a set number to start your rest timer.|افتح Train ثم Demo & muscles. اضغط رقم المجموعة لبدء مؤقت الراحة.|Train میں Demo & muscles کھولیں۔ سیٹ نمبر دبانے سے آرام کا ٹائمر چلتا ہے۔|Train mein Demo & muscles kholein. Set number dabane se rest timer chalega.",
    "Each question is sent separately. Check AI answers.|كل سؤال منفصل. تحقق من الردود.|ہر سوال الگ بھیجا جاتا ہے۔ جواب چیک کریں۔|Har sawal alag hai. Jawab check karein.",
    "Train|تمرين|ورزش|Workout",
    "Shared quota used. Try later.|انتهت الحصة المشتركة. حاول لاحقًا.|مشترکہ حد پوری ہوگئی۔ بعد میں کوشش کریں۔|Shared limit poori hai. Baad mein try karein.",
    "Grams|غرام|گرام|Grams",
    "Breakfast|فطور|ناشتہ|Nashta",
    "Lunch|غداء|دوپہر|Lunch",
    "Dinner|عشاء|رات|Dinner",
    "Snack|وجبة خفيفة|اسنیک|Snack",
  ];
  const el = (tag, parent, cls = "", text = "") => {
    const n = document.createElement(tag);
    n.className = cls;
    n.textContent = text;
    parent.append(n);
    return n;
  };
  const btn = (p, text, fn, cls = "") => {
    let b = el("button", p, cls, text);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const IC={
    cam:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
    img:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>',
    trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    scan:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12"/></svg>',
    spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>'
  };
  const ic=k=>IC[k]||'';
  const ibtn=(p,icon,label,fn,cls='')=>{const b=btn(p,'',fn,cls);b.innerHTML=ic(icon)+'<span>'+label+'</span>';return b};
  const dialog = el("dialog", document.body);
  dialog.id = "gfCoach";
  dialog.setAttribute("aria-label", "GoFit Coach");
  const fab = el("button", document.body, "gfFab", "✦");
  fab.type = "button";
  fab.setAttribute("aria-label", "GoFit Coach");
  fab.title = "GoFit Coach";
  fab.hidden = true;
  // Tap opens Coach; drag repositions the button and remembers the spot.
  let fabPos = null;
  try {
    fabPos = JSON.parse(localStorage.getItem("gofit-fab-pos") || "null");
  } catch (e) {}
  if (fabPos && isFinite(fabPos.x) && isFinite(fabPos.y)) {
    fab.style.right = "auto";
    fab.style.bottom = "auto";
    fab.style.left =
      (fabPos.x < innerWidth / 2 ? 12 : innerWidth - 68) + "px";
    fab.style.top = Math.max(8, fabPos.y) + "px";
  }
  let fabDrag = null;
  fab.addEventListener("pointerdown", (e) => {
    fabDrag = { x: e.clientX, y: e.clientY, l: fab.offsetLeft, t: fab.offsetTop, moved: false };
    try {
      fab.setPointerCapture(e.pointerId);
    } catch (err) {}
  });
  fab.addEventListener("pointermove", (e) => {
    if (!fabDrag) return;
    const dx = e.clientX - fabDrag.x,
      dy = e.clientY - fabDrag.y;
    if (Math.abs(dx) + Math.abs(dy) > 6) fabDrag.moved = true;
    if (!fabDrag.moved) return;
    fab.style.right = "auto";
    fab.style.bottom = "auto";
    fab.style.left =
      Math.min(Math.max(8, fabDrag.l + dx), innerWidth - 64) + "px";
    fab.style.top =
      Math.min(Math.max(8, fabDrag.t + dy), innerHeight - 64) + "px";
  });
  fab.addEventListener("pointerup", (e) => {
    if (!fabDrag) return;
    if (fabDrag.moved) {
      const w = fab.offsetWidth,
        margin = 12,
        snap =
          e.clientX < innerWidth / 2
            ? margin
            : innerWidth - w - margin;
      const left = Math.min(Math.max(8, snap), innerWidth - w - 8);
      fab.style.left = left + "px";
      try {
        localStorage.setItem(
          "gofit-fab-pos",
          JSON.stringify({ x: left, y: fab.offsetTop }),
        );
      } catch (err) {}
    } else open("chat");
    fabDrag = null;
  });
  fab.addEventListener("pointercancel", () => {
    fabDrag = null;
  });
  words.push(
    "Last 7 days|آخر 7 أيام|گزشتہ 7 دن|Pichhle 7 din",
    "Recovery|التعافي|ریکوری|Recovery",
    "How can I plan a recovery day after a strength workout?|كيف أخطط ليوم تعافٍ بعد تمارين القوة؟|ورزش کے بعد آرام کا دن کیسے گزاروں؟|Strength training ke baad recovery day kaise plan karun?",
    "Food|الطعام|کھانا|Khana",
    "Privacy|الخصوصية|پرائیویسی|Privacy",
    "Ask about this lift|اسأل عن التمرين|ورزش کے بارے میں پوچھیں|Is exercise ka sawal",
    "What are two form cues for |ما أهم نصيحتين لأداء تمرين |یہ ورزش صحیح کیسے کریں؟ |Is exercise ki 2 tips dein: ",
    "Meal idea|فكرة لوجبة|کھانے کا مشورہ|Meal idea",
    "Suggest a high-protein meal with ingredients and portions.|اقترح وجبة غنية بالبروتين مع المكونات والكميات.|زیادہ پروٹین والے کھانے کے اجزا اور مقدار بتائیں۔|High protein meal ki ingredients aur quantity bata dein.",
  );
  const langs = ["auto", "en", "ar", "ur", "ru"];
  let lang = (() => {
    try {
      const v = localStorage.getItem("gofit-coach-lang");
      return ["auto", "en", "ar", "ur", "ru"].includes(v) ? v : "auto";
    } catch (e) {
      return "auto";
    }
  })(),
    owner = "",
    q = null,
    mode = "chat",
    busy = false,
    history = [],
    consent = false,
    aiReq = false,
    photo = "",
    scanShot = "",
    items = [],
    scanID = "",
    category = "Lunch",
    epoch = 0,
    info = "",
    draftText = "";
  const T = (i) => words[i].split("|")[Math.max(0, langs.indexOf(lang) - 1)];
  const active = () =>
    owner && owner === sbUser?.id && S.uid === owner && !$("app").hidden;
  function clearScan() {
    photo = "";
    scanShot = "";
    items = [];
    scanID = "";
  }

  // Shared by Voice and chat. Only known local actions can mutate the UI.
  const studioNames = ["Back Squat", "Goblet squat", "Dumbbell goblet squat", "Barbell Bench Press", "Dumbbell bench press", "Push-up", "Barbell Row", "One-arm dumbbell row", "Seated leg curl", "Dumbbell Romanian deadlift", "Cable crunch", "Dead bug", "Cable lateral raise", "Dumbbell lateral raise", "Romanian Deadlift", "Seated DB Shoulder Press", "Seated dumbbell shoulder press", "Dumbbell shoulder press", "Weighted Pull-Up", "Pull-up or assisted pull-up", "Inverted row", "Walking Lunge", "Reverse lunge", "Face Pull", "Rear-delt dumbbell fly", "Prone Y raise", "Hanging knee raise", "Lying leg raise", "Incline dumbbell curl + overhead cable extension", "Incline dumbbell curl + overhead dumbbell extension", "Dumbbell curl + overhead dumbbell extension", "Leg Press", "Walking lunge", "Incline DB Press", "Incline dumbbell press", "Incline push-up", "Lat pulldown", "Leg extension", "Bulgarian split squat", "Rear-foot-elevated split squat", "Side plank", "Weighted Dips", "Bench dip", "Chair dip", "Cable Lateral Raise", "Rope Pushdown + Overhead Ext (superset)", "Dumbbell skull crusher + overhead extension", "Diamond push-up + overhead dumbbell extension", "Cable fly", "Dumbbell fly", "Wide push-up", "Barbell Row (or Chest-Supported)", "Single-Arm Cable Row", "Chest-supported dumbbell row", "Backpack row", "Incline DB Curl", "Incline dumbbell curl", "Dumbbell curl", "Hammer Curl", "Hammer curl", "Straight-arm pulldown", "Dumbbell pullover", "Split squat", "Lying / Seated Leg Curl", "Dumbbell leg curl", "Glute-bridge walkout", "Standing Calf Raise", "Standing dumbbell calf raise", "Standing calf raise", "Hanging Leg Raise", "Cable Crunch", "Weighted crunch", "Ab Wheel Rollout", "Plank saw", "Plank shoulder tap", "Pallof Press", "Slow dead bug hold", "Bird dog", "Side Plank", "Lateral Raise + Skull Crusher + Cable Curl (giant set)", "Lateral raise + skull crusher + dumbbell curl", "Pike push-up + diamond push-up + dumbbell curl", "Slow bicycle crunch", "Incline barbell or dumbbell press", "Flat machine press", "Weighted dips", "Pec deck", "Squeeze press", "Slow push-up", "Rope pushdown", "Dumbbell skull crusher", "Diamond push-up", "EZ-bar curl", "Seated dumbbell curl, elbow on the thigh", "Overhead cable extension", "Overhead dumbbell extension", "Assisted dips", "Hack squat or back squat", "Leg press", "Romanian deadlift", "Calf raises", "Cable lateral raises", "Reverse pec deck", "Bent-over rear-delt raise", "Face pulls", "Rear-delt fly, elbows high", "Arnold press", "Pike push-up", "Incline machine press", "Decline push-up", "Chest-supported row", "Neutral-grip pulldown", "Neutral-grip pull-up", "Lateral raises", "Preacher curls", "Concentration curl", "Triceps rope pushdown", "Dumbbell kickback"];
  const simplify = value => String(value).toLowerCase()
    .replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16))
    .replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
  const keyFor = value => simplify(value)
    .replace(/\b(?:press ups?|push ups?|pushups?|push apps?|pushops?)\b/g,'pushup')
    .replace(/\b(pull|chin|sit|step) ups?\b/g,'$1up')
    .replace(/\b(?:db|dumb bells?|dumbbells)\b/g,'dumbbell')
    .replace(/\bbar bells?\b/g,'barbell')
    .replace(/\b(curl|squat|raise|row|lunge|dip|crunch|plank|pulldown|pushdown|deadlift|shrug|fly)s\b/g,'$1')
    .replace(/\bpresses\b/g,'press').replace(/\bflies\b/g,'fly')
    .replace(/\b(biceps|triceps)\b/g,s=>s.slice(0,-1));
  function identify(raw){
    let s=simplify(raw).replace(/^(?:(?:hey |ok |okay )?(?:go ?fit )?coach |hey |please |(?:can|could|would|will) you |i (?:want|need|would like) (?:you )?(?:to )?)+/,'')
      .replace(/(?: please| for me| now| thanks| right now)+$/,'');
    if(!s)return null;
    const error=label=>({kind:'error',label});
    const timerHint=error('Try “Start timer” for 60 seconds, or say “Set a timer for two minutes”. Choose 1 to 600 seconds.');
    if(/^(?:stop|cancel|end|clear) (?:my |the |this )?(?:rest )?(?:timer|countdown)$/.test(s))
      return {kind:'stop',label:'Timer stopped.'};
    const clock=s.match(/^(?:(?:start|set|run|begin|give me|ابدأ) )?(?:(?:a|the|my|an) )?(?:(?:rest|break) )?(?:timer|countdown|مؤقت|ٹائمر)(?: (?:for |of |to )?(.+))?$/);
    const duration=s.match(/^(?:(?:start|set|begin|run|give me|rest|rest for) )?(?:a |the |my )?(.+?) (?:rest )?(?:timer|countdown|rest|break)$/);
    if(clock||duration||/^(?:(?:start|set|rest for|rest) )?(?:\d+|one|two|thirty|sixty|ninety) (?:seconds?|minutes?)$/.test(s)){
      if(/(?:^[−-]|[−-]\s*\d|\d[.,:]\d)/.test(raw))return timerHint;
      let time=clock?(clock[1]||'60'):duration?duration[1]:s.replace(/^(start|set|rest for|rest) /,'');
      const nums='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
      time=time.replace(/\bhalf a minute\b/g,'30 seconds').replace(/\b(?:a|one) minute and a half\b/g,'90 seconds')
        .replace(/\b(a|an) minute\b/g,'1 minute')
        .replace(/\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?: (one|two|three|four|five|six|seven|eight|nine))?\b/g,(_,t,u)=>
          String(10*('x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ').indexOf(t))+(u?nums.indexOf(u):0)))
        .replace(/\b[a-z]+\b/g,w=>nums.includes(w)?String(nums.indexOf(w)):w);
      const m=time.match(/^(\d{1,3}) ?(minutes?|mins?|m|دقيقة|seconds?|secs?|s|second ka|ثانية|سیکنڈ)?(?: (?:and )?(\d{1,2}) ?(?:seconds?|secs?|s))?$/);
      if(!m)return timerHint;
      const minutes=/^(m|دقيقة)/.test(m[2]||'');
      if(m[3]&&(!minutes||+m[3]>=60))return timerHint;
      const n=Number(m[1])*(minutes?60:1)+Number(m[3]||0);
      return n>0&&n<=600?{kind:'timer',n,label:'Rest timer started for '+n+(n===1?' second.':' seconds.')}:timerHint;
    }
    if(/\b(timer|countdown)\b/.test(s)&&/^(start|run|stop|set|begin|cancel|please|dont|do not) /.test(s))return timerHint;
    const nav=s.match(/^(?:(?:open|show|take|go|switch|navigate|bring|افتح) (?:me )?(?:to )?(?:the |my )?)?(home|dashboard|meals?|nutrition|diet|progress|train|training|workouts?|الوجبات|کھانا|التقدم|پروگریس)(?: tab| page| screen)?$/);
    if(nav){
      const tab=/meal|diet|nutrition|الوجبات|کھانا/.test(nav[1])?'meals':/progress|پروگریس|التقدم/.test(nav[1])?'prog':/home|dashboard/.test(nav[1])?'home':'train';
      return {kind:'nav',tab,label:'Opening '+({home:'Home',prog:'Progress',train:'Train',meals:'Meals'})[tab]};
    }
    const names=D[S.d]?.e?.map(e=>e[0])||[];
    const prefix=/^(?:show|play|watch|start|open|see|view|display|demonstrate|teach|give|pull up|let me see) (?:me )?/;
    const request=prefix.test(s)||/^(?:how (?:to|do i|can i)|demo|demonstration|3 d|3d|tutorial)\b/.test(s);
    if(!request&&!/\b(?:demo|demonstration|tutorial)\b/.test(s))return null;
    const explicit=/\b(demo|demonstration|tutorial|3d|3 d|animation|video)\b/.test(s);
    const label=s.replace(prefix,'').replace(/^how (?:to|do i|can i) /,'')
      .replace(/\b(?:a|an|the|me|proper|properly|please|do|perform|3 d|3d|exercise|exercises|demo|demonstration|tutorial|animation|video|for|of|on|to|in)\b/g,' ').replace(/ +/g,' ').trim();
    if(explicit&&(!label||/^(next|this|current|my next)$/.test(label))){
      const current=names.find((_,i)=>(S.c[S.d+'-'+i]||[]).filter(Boolean).length<D[S.d].e[i][1])||names[0];
      return current?{kind:'demo',name:current}:error('Name a movement, for example “Show push-ups”.');
    }
    const key=keyFor(label);
    const aliases=new Map([['squat','Back squat'],['bench press','Barbell bench press'],['calf raise','Standing Calf Raise'],['lateral raise','Dumbbell lateral raise'],['bicep curl','Dumbbell curl'],['shoulder press','Dumbbell shoulder press'],['pushup','Push-up'],['regular pushup','Push-up'],['standard pushup','Push-up'],['pullup','Pull-up'],['chinup','Chin-up']]);
    const name=names.find(n=>keyFor(n)===key)||aliases.get(key)||studioNames.find(n=>keyFor(n)===key);
    if(name)return {kind:'demo',name};
    return explicit||/^(open|play|demonstrate) /.test(s)?error('I couldn’t match that request. Try “Show me push-ups” or “Open Train”.'):null;
  }
  let dismissStudio;
  async function runLocal(cmd){
    if(!active()||cmd.kind==='error')return cmd.label;
    if(cmd.kind==='demo'){
      const uid=owner,rev=epoch;
      try{
        const lib=await import('./exercises/registry.js?v=studio2');
        if(!active()||uid!==owner||rev!==epoch)return '';
        const spec=lib.exerciseDemo('',cmd.name);
        if(!spec)return 'No Studio demo is available for '+cmd.name+'. Try another exercise.';
        dismissStudio?.();
        const modal=el('dialog',document.body);modal.id='gfQuickDemo';
        modal.setAttribute('aria-label',cmd.name+' demo');
        const head=el('div',modal,'demoHead');
        el('strong',head,'',cmd.name);
        const close=btn(head,'Close',()=>modal.close());
        const target=el('div',modal,'demoPlayer');
        let viewer;
        dismissStudio=()=>{dismissStudio=null;viewer?.dispose();modal.remove()};
        modal.onclose=dismissStudio;
        modal.showModal();close.focus();
        viewer=lib.mountExerciseViewer(target,{...spec,profileGender:S.p?.sex==='f'?'f':'m',account:uid});
        return 'Showing '+cmd.name+'.';
      }catch{dismissStudio?.();return 'Could not load Studio. Check your connection and try again.'}
    }
    const result=cmd.kind==='stop'&&left<=0?'No timer is running.':cmd.label;
    window.gfVoice?.close();dialog.close();
    if(cmd.kind==='timer')rest(cmd.n);
    else if(cmd.kind==='stop')$('s').click();
    else if(cmd.kind==='nav')goTab(cmd.tab);
    return result;
  }
  let voiceApp=null,voiceEpoch=-1;
  function ensureVoice(host){
    if(!window.gfVoice||!host)return;
    if(voiceEpoch!==epoch){
      voiceEpoch=epoch;
      const version=epoch;
      const valid=()=>active()&&version===epoch;
      function stats(){
        const rows=D[S.d]?.e||[],pack=targets(),target=pack?.map[S.n]||pack?.map.t,e=todayE();
        const left=k=>target?Math.max(0,Math.round(target[k]-e[k])):null;
        const key=i=>S.d+"-"+i;
        const missing=i=>Array.from({length:rows[i][1]},(_,n)=>n).find(n=>!S.c[key(i)]?.[n]);
        const i=rows.findIndex((x,i)=>missing(i)!==undefined);
        return {...sessionBits(),names:rows.map(x=>x[0]),next:rows[i]?.[0],key:key(i),set:i<0?-1:missing(i),k:left("k"),p:left("p")};
      }
      const exit=()=>{window.gfVoice.close();dialog.close()};
      voiceApp={
        active:valid,identify,runLocal,lang,stats,disclosure:T(21),canAsk:()=>valid()&&!!q?.available&&q.chat>0&&!busy&&navigator.onLine,
        timer:n=>{if(valid()){exit();rest(n)}},
        go:(tab,name)=>{if(valid()){exit();leave(tab,name)}},
        complete:before=>{
          if(!valid())return false;
          const now=stats();exit();goTab('train');
          if(before.key!==now.key||before.set!==now.set||before.next!==now.next)return false;
          const b=$("list").querySelector('.setb[data-k="'+now.key+'"][data-s="'+now.set+'"]');
          if(!b||b.classList.contains('d'))return false;
          b.click();return !!S.c[now.key]?.[now.set];
        },
        voiceReply:(q,a)=>{
          if(!valid())return;
          history=[...history,{question:q||"",answer:a}].slice(-12);
          if(dialog.open)render();
        },
        ask:async(input,lang)=>{
          if(!valid()||busy||!q?.chat||!q.available)throw Error();
          busy=true;
          try{
            const r=await api({op:"ask",kind:"chat",input,lang,consent:true});
            if(!valid())throw Error();
            if(r.reset)q={...q,...Object.fromEntries(['reset','chat','scan','available','zone'].filter(k=>k in r).map(k=>[k,r[k]]))};
            if(r.error||!r.answer)throw Error();
            return r.answer;
          }finally{if(valid()){busy=false;if(dialog.open)render()}}
        }
      };
    }
    window.gfVoice.open(voiceApp,host,true);
  }
  function reset() {
    dismissStudio?.();
    window.gfVoice?.close();
    epoch++;
    owner = "";
    q = null;
    history = [];
    info = draftText = "";
    consent = busy = false;
    aiReq = false;
    clearScan();
    fab.hidden = true;
    dialog.close();
    dialog.replaceChildren();
    document.querySelectorAll(".gfBar").forEach((n) => n.remove());
  }
  function bar(host) {
    if (host.querySelector(".gfBar")) return;
    const row = el("div", host, "gfBar");
    btn(row, "✦ GoFit Coach", () => open("chat"));
    btn(row, "⊹ " + T(1), () => open("scan"));
    const anchor = host.querySelector(".apphead,.hello");
    if (anchor) anchor.after(row);
  }
  function paint() {
    fab.hidden = !active();
    if (!active() || !q) return;
    bar($("viewh"));
    bar($("viewm"));
  }
  const report = (msg) =>
    document.dispatchEvent(new CustomEvent("coach-state", { detail: msg }));
  const issues = {
    pilot:
      "Access denied. Check GOFIT_TESTERS against this account’s Supabase Auth user UUID.",
    disabled:
      "Check GOFIT_ENABLED=true and GEMINI_API_KEY in Edge Function secrets.",
    unavailable:
      "Function unavailable. Check gofit_ai_gate, the migration and function logs.",
    timezone: "Database rejected the device time zone.",
    invalid: "Status request rejected. Check the function version.",
    auth: "Session mismatch. Sign in again with your tester account.",
    401: "401. Check login, JWT verification and Supabase project.",
    403: "403. Check GOFIT_ORIGINS and access settings.",
    404: "404. Deploy the function as gofit-ai in this project.",
    503: "503. Check the Edge Function startup logs.",
    timeout: "Status check timed out. Retry after checking the function logs.",
  };
  report("Script loaded. Waiting for your signed-in dashboard.");
  async function api(body) {
    const session = (await window.sb.auth.getSession()).data.session;
    if (!active() || session?.user.id !== owner) throw Error("auth");
    const { data, error } = await window.sb.functions.invoke("gofit-ai", {
      body: {
        id: crypto.randomUUID(),
        zone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        ...body,
      },
      headers: { Authorization: "Bearer " + session.access_token },
    });
    if (error || !data)
      throw Error(String(error?.context?.status || "network"));
    return data;
  }
  let checking = false,
    retries = 0;
  async function enable() {
    if (!sbUser || S.uid !== sbUser.id || $("app").hidden) {
      if (owner) {
        reset();
        checking = false;
        retries = 0;
      }
      report("Script loaded. Sign in and finish setup to open your dashboard.");
      return;
    }
    if (owner === sbUser.id) {
      paint();
      return;
    }
    reset();
    owner = sbUser.id;
    try {
      aiReq = localStorage.getItem("gofit-ai-req") === sbUser.id;
    } catch (e) {}
    paint();
    checking = true;
    const version = epoch;
    report("Contacting gofit-ai…");
    let timer;
    try {
      const r = await Promise.race([
        api({ op: "status" }),
        new Promise((_, deny) => {
          timer = setTimeout(() => deny(Error("timeout")), 15000);
        }),
      ]);
      if (version !== epoch || !active()) return;
      if (r.error) throw Error(r.error);
      if (!Number.isInteger(r.scan) || !Number.isInteger(r.chat) || !r.reset)
        throw Error("invalid");
      q = r;
      paint();
      retries = 0;
      report(
        "Ready. Open Home or Meals. " +
          r.chat +
          " messages and " +
          r.scan +
          " scans left." +
          (!r.available ? " Shared quota exhausted." : ""),
      );
    } catch (e) {
      if (version !== epoch) return;
      const code = e.message;
      report(
        issues[code] ||
          "Status check failed. Check the gofit-ai invocation log, browser network and CORS.",
      );
      if (
        ["network", "timeout", "502", "503", "504", "auth"].includes(code) &&
        retries < 1
      ) {
        retries++;
        setTimeout(() => {
          if (version === epoch && !q && !document.getElementById("gfVoice")?.open) {owner="";enable()}
        }, 2500);
      }
    } finally {
      clearTimeout(timer);
      if (version === epoch) checking = false;
    }
  }
  new MutationObserver(enable).observe($("app"), {
    attributes: true,
    attributeFilter: ["hidden"],
  });
  new MutationObserver(paint).observe($("viewh"), { childList: true });
  document.addEventListener("gofit-app-ready", () => queueMicrotask(enable));
  function reconnect() {
    if (!q && !checking && !$("app").hidden) {
      owner = "";
      retries = 0;
      enable();
    }
  }
  window.addEventListener("online", reconnect);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) reconnect();
  });
  enable();
  function open(m) {
    if (!active()) return;
    mode = m;
    info = "";
    render();
    dialog.showModal();
    refresh();
  }
  async function refresh() {
    let v = epoch;
    try {
      let r = await api({ op: "status" });
      if (v === epoch && active() && !busy && !r.error) {
        q = r;
        if (dialog.open && !dialog.querySelector("textarea:focus,input:focus"))
          render();
      }
    } catch {}
  }
  function leave(tab, exercise = "") {
    if (!active()) return;
    dialog.close();
    goTab(tab);
    if (tab === "train" && exercise) {
      let buttons = [...$("viewt").querySelectorAll("button[data-m]")];
      let b = buttons.find(
        (n) =>
          n.closest(".ex").querySelector("h3").textContent.toLowerCase() ===
          exercise.toLowerCase(),
      );
      if (b) {
        if (O !== b.dataset.m) b.click();
        requestAnimationFrame(() =>
          document
            .querySelector("#viewt #demo3d")
            ?.scrollIntoView({ block: "center" }),
        );
      }
    }
  }
  function cards(p) {
    const pack = targets(),
      target = pack?.map[S.n] || pack?.map.t,
      e = todayE(),
      session = sessionBits();
    const card = el("div", p, "cardAI");
    el("strong", card, "", T(13) + " · " + session.dn + "/" + session.tot);
    if (target)
      el(
        "small",
        card,
        "",
        Math.max(0, target.k - e.k) +
          " kcal · " +
          T(30) +
          " " +
          Math.max(0, target.p - e.p) +
          " g",
      );
    const row = el("div", card, "row");
    btn(row, T(34), () => leave("train"));
    btn(row, T(15), () => leave("meals"));
    btn(row, T(16), () => leave("prog"));
    const ex =
      D[S.d]?.e?.find(
        (x, i) => (S.c[S.d + "-" + i] || []).filter(Boolean).length < x[1],
      ) || D[S.d]?.e?.[0];
    if (ex) {
      el("strong", card, "", ex[0]);
      el("small", card, "", ex[1] + " × " + ex[2]);
      btn(card, T(14), () => leave("train", ex[0]));
    }
    if (target) {
      const slot = MS.find((sl) => !S.ml?.[dk()]?.[sl.k]);
      if (slot) {
        const list = mealList(slot),
          m = list.find((a) => a.id === S.mp?.[slot.k]) || list[0];
        if (m) {
          const meal = build(m, target.k * slot.kp, target.p * slot.pp);
          el("strong", card, "", T(29));
          btn(card, m.n + " · " + meal.t.k + " kcal", () => leave("meals"));
        }
      }
    }
    el("small", card, "", T(41) + " · " + weekMin() + " min");
    const quick = el("div", p, "row");
    function suggest(label, question) {
      btn(quick, label, () => {
        draftText = question;
        render();
        dialog.querySelector("textarea")?.focus();
      });
    }
    if (ex) suggest(T(46), T(47) + ex[0]);
    suggest(T(42), T(43));
    suggest(T(48), T(49));
    btn(quick, T(31), () => {
      history.push({ answer: T(32), action: "train" });
      history = history.slice(-12);
      render();
    });
  }
  async function requestAI() {
    if (busy || aiReq || !active()) return;
    busy = true;
    info = "";
    render();
    try {
      const { error } = await window.sb
        .from("ai_access_requests")
        .insert({
          user_id: sbUser.id,
          email: sbUser.email || "",
          created_at: new Date().toISOString(),
        });
      if (error && !["PGRST205", "42P01", "PGRST204"].includes(error.code))
        throw error;
      aiReq = true;
      try {
        localStorage.setItem("gofit-ai-req", sbUser.id);
      } catch (e) {}
      info =
        "Request sent" +
        (sbUser.email ? " — we'll reach " + sbUser.email : "") +
        " when AI access opens.";
    } catch {
      info = "Could not send the request. Check your connection and try again.";
    } finally {
      busy = false;
      render();
    }
  }
  function render() {
    if (!active()) return;
    dialog.replaceChildren();
    dialog.dir = ["ur", "ar"].includes(lang) ? "rtl" : "ltr";
    const h = el("header", dialog),
      top = el("div", h, "row coachTop");
    el("div", top, "title", "✦ GoFit Coach");
    let select = el("select", top);
    select.setAttribute("aria-label", "Language");
    ["Auto", "English", "العربية", "اردو", "Roman Urdu"].forEach((s, i) =>
      select.add(new Option(s, langs[i])),
    );
    select.value = lang;
    select.onchange = () => {
      lang = select.value;
      try {
        localStorage.setItem("gofit-coach-lang", lang);
      } catch (e) {}
      window.gfVoice?.setLang?.(lang);
      render();
    };
    const close = btn(top, "", () => dialog.close(), "coachClose");
    close.setAttribute("aria-label", T(24));
    close.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
    if (q) {
      const tabs = el("div", h, "row");
      for (let [m, l] of [
        ["chat", T(2)],
        ["scan", T(3)],
      ])
        btn(
          tabs,
          l + " · " + q[m],
          () => {
            mode = m;
            info = "";
            render();
          },
          m === mode ? "hot" : "",
        );
      el(
        "small",
        h,
        "",
        T(26) +
          " " +
          new Date(q.reset).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }) +
          " · " +
          q.zone,
      );
    }
    const body = el("div", dialog, "scroll"),
      foot = el("footer", dialog);
    if (!q || !q.available) {
      const rc = el("div", body, "cardAI aireq");
      el("strong", rc, "", "GoFit AI — private beta");
      el(
        "small",
        rc,
        "",
        "Coach chat and food scan are not enabled for your account yet.",
      );
      if (aiReq) {
        el(
          "div",
          rc,
          "aireq-done",
          "✓ Access requested" + (sbUser.email ? " · " + sbUser.email : ""),
        );
      } else {
        btn(rc, "Request access", requestAI, "hot");
      }
    }
    if (!q) {
      el("div", foot, "msg", busy ? T(19) : info).setAttribute("role", "status");
      return;
    }
    if (mode === "chat") {
      cards(body);
      ensureVoice(el("div", body, "vhost chatv"));
      for (let msg of history) {
        if (msg.question)
          el("div", body, "cardAI mine", msg.question).dir = "auto";
        const bubble = el("div", body, "cardAI", msg.answer);
        bubble.dir = "auto";
        const act = msg.action;
        if (["train", "meals", "prog", "demo"].includes(act)) {
          const match =
            act === "demo" &&
            D[S.d]?.e?.find(
              (x) => x[0].toLowerCase() === msg.exercise?.toLowerCase(),
            );
          btn(
            el("div", bubble, "row"),
            match
              ? T(14)
              : act === "meals"
                ? T(15)
                : act === "prog"
                  ? T(16)
                  : T(34),
            () => leave(act === "demo" ? "train" : act, match?.[0]),
          );
        }
      }
      if (history.length) {
        btn(
          body,
          T(12),
          () => {
            history = [];
            render();
          },
          "lite",
        );
        body.scrollTop = body.scrollHeight;
      }
      el("small", body, "", T(33));
    } else if (items.length) review(body, foot);
    else {
      const dz = el("div", body, "scanDz");
      const ico=el("div",dz,"scanIco");ico.innerHTML=ic("scan");
      el("strong", dz, "", T(1));
      el("small", dz, "", T(28));
      if (q.available && q.scan > 0)
        el("span", dz, "scanQuota", "✦ " + q.scan + " scans left");
      const row = el("div", dz, "row scanActs");
      const pick = cam => {
        const file = document.createElement("input");
        file.type = "file";
        file.accept = "image/*";
        if (cam) file.setAttribute("capture", "environment");
        file.onchange = () => {
          if (file.files[0]) prepare(file.files[0]);
        };
        file.click();
      };
      ibtn(row, "cam", T(6), () => pick(true), "scanAct");
      ibtn(row, "img", T(7), () => pick(false), "scanAct");
      if (photo) {
        const wrap = el("div", body, "scanPrev" + (busy ? " busy" : ""));
        const img = el("img", wrap);
        img.src = "data:image/jpeg;base64," + photo;
        img.alt = T(1);
        el("span", wrap, "scanTag", busy ? "Analyzing…" : "Ready to scan");
        ibtn(body, "trash", T(11), () => {
          clearScan();
          render();
        }, "lite");
      }
    }
    if (mode === "chat" || !items.length) {
      if (!consent) {
        const label = el("label", foot),
          check = el("input", label);
        check.type = "checkbox";
        check.onchange = () => {
          consent = check.checked;
          render();
        };
        label.append(" " + T(21) + " ");
        let a = el("a", label, "", T(45));
        a.href = "privacy.html";
        a.target = "_blank";
        a.rel = "noopener";
      }
      if (!q.available || !q[mode])
        el("small", foot, "", !q.available ? T(35) : T(18));
      if(mode==="chat"||(q.available&&q[mode])) {
        const row = el("div", foot, "row");
        const canSend=()=>mode==="chat"?(!!identify(draftText)||(consent&&q.available&&q.chat>0)):(consent&&photo);
        if (mode === "chat") {
          const field = el("textarea", row);
          field.rows = 2;
          field.maxLength = 800;
          field.placeholder = T(4);
          field.value = draftText;
          field.dir = "auto";
          field.oninput = () => { draftText = field.value; submit.disabled=!canSend() };
        }
        const submit=btn(row, mode === "chat" ? T(5) : T(8), ask, "hot");
        submit.disabled=!canSend();
      }
    }
    el("div", foot, "msg", busy ? T(19) : info).setAttribute("role", "status");
    if (busy)
      dialog
        .querySelectorAll("input,textarea,select,button:not([aria-label])")
        .forEach((x) => (x.disabled = true));
  }
  async function task(fn) {
    if (!active() || busy) return;
    const v = epoch;
    busy = true;
    info = "";
    render();
    try {
      await fn(() => v === epoch && active());
    } catch {
      if (v === epoch) info = T(17);
    } finally {
      if (v === epoch) {
        busy = false;
        render();
      }
    }
  }
  function ask() {
    const kind = mode,
      input = mode === "chat" ? draftText.trim() : photo;
    if(!input||busy||!active())return;
    const command=kind==="chat"&&identify(input);
    if(command){
      draftText="";
      task(async current=>{
        const answer=await runLocal(command);
        if(current()&&answer)history=[...history,{question:input,answer}].slice(-12);
      });
      return;
    }
    if(!consent||!q.available||!q[kind])return;
    task(async (current) => {
      const id = crypto.randomUUID();
      const r = await api({ op: "ask", input, kind, id, lang, consent });
      if (!current()) return;
      if (r.reset)
        q = {
          chat: r.chat,
          scan: r.scan,
          reset: r.reset,
          zone: r.zone,
          available: r.available,
        };
      if (r.error) {
        info = T(
          { limit: 18, nofood: 25, busy: 35, invalid: 27 }[r.error] || 17,
        );
        return;
      }
      if (kind === "chat") {
        history.push({
          question: input,
          answer: r.answer,
          exercise: r.exercise,
          action: r.action,
        });
        history = history.slice(-12);
        draftText = "";
      } else {
        scanID = id;
        scanShot = photo;
        photo = "";
        items = r.items.map((x) => {
          const food = Object.values(F).find(
            (a) => a[0].toLowerCase() === x.name.toLowerCase(),
          );
          return food
            ? {
                name: x.name,
                grams: x.grams,
                k: food[1],
                p: food[2],
                c: food[3],
                f: food[4],
              }
            : x;
        });
      }
    });
  }
  function prepare(file) {
    task(async (current) => {
      if (!file.type.startsWith("image/") || file.size > 12 * 1024 * 1024) {
        info = T(28);
        return;
      }
      const img = new Image(),
        url = URL.createObjectURL(file);
      try {
        img.src = url;
        await img.decode();
        if (!current()) return;
        const c = document.createElement("canvas"),
          ratio = Math.min(
            1,
            1024 / Math.max(img.naturalWidth, img.naturalHeight),
          );
        c.width = Math.max(1, Math.round(img.naturalWidth * ratio));
        c.height = Math.max(1, Math.round(img.naturalHeight * ratio));
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        photo = c.toDataURL("image/jpeg", 0.8).split(",")[1];
        if (!photo || photo.length >= 2000000) {
          photo = "";
          info = T(28);
        }
      } catch {
        if (current()) info = T(28);
      } finally {
        URL.revokeObjectURL(url);
      }
    });
  }
  function review(body, foot) {
    el("strong", body, "", T(9));
    el("small", body, "", T(20));
    if (scanShot) {
      const shot = el("img", body, "scanShot");
      shot.src = "data:image/jpeg;base64," + scanShot;
      shot.alt = "";
    }
    const sum = el("div", foot, "sum"),
      values = ["k", "p", "c", "f"];
    function total() {
      return Object.fromEntries(
        values.map((key) => [
          key,
          Math.round(items.reduce((s, x) => s + (x.grams * x[key]) / 100, 0)),
        ]),
      );
    }
    function update() {
      const t = total();
      sum.innerHTML =
        "<b>" + t.k + " kcal</b>" +
        '<span><i style="background:#ff751a"></i>P ' + t.p + "g</span>" +
        '<span><i style="background:#4da3ff"></i>C ' + t.c + "g</span>" +
        '<span><i style="background:#ffd24d"></i>F ' + t.f + "g</span>";
    }
    items.forEach((x, i) => {
      const card = el("div", body, "cardAI"),
        row = el("div", card, "row");
      const badge = el("span", card, "kcalBadge", "");
      function badgeUpdate() {
        badge.textContent =
          "≈ " + Math.round(((x.grams || 0) * (x.k || 0)) / 100) + " kcal";
      }
      badgeUpdate();
      function input(p, label, key, max) {
        const field = el("input", el("label", p, "", label));
        field.type = key === "name" ? "text" : "number";
        if (key !== "name") {
          field.min = key === "grams" ? 1 : 0;
          field.max = max;
          field.step = "any";
          field.inputMode = "decimal";
        } else field.maxLength = 90;
        field.required = true;
        field.value = x[key];
        field.oninput = () => {
          x[key] = key === "name" ? field.value : +field.value;
          update();
          if (key !== "name") badgeUpdate();
        };
      }
      input(row, T(44), "name");
      input(row, T(36), "grams", 5000);
      const group = el("div", card, "numbers");
      values.forEach((v, j) =>
        input(group, ["kcal", "P (g)", "C (g)", "F (g)"][j], v, j ? 101 : 950),
      );
      ibtn(
        card,
        "trash",
        T(23),
        () => {
          items.splice(i, 1);
          if (!items.length) clearScan();
          render();
        },
        "lite",
      );
    });
    const meals = ["Breakfast", "Lunch", "Dinner", "Snack"],
      chips = el("div", foot, "mealChips");
    meals.forEach((s, i) =>
      btn(
        chips,
        T(37 + i),
        () => {
          category = s;
          render();
        },
        category === s ? "hot" : "",
      ),
    );
    const row = el("div", foot, "row");
    btn(
      row,
      T(11),
      () => {
        clearScan();
        render();
      },
      "lite",
    );
    btn(
      row,
      T(10),
      () => {
        const t = total();
        if (
          [...body.querySelectorAll("input")].some(
            (x) => !x.reportValidity(),
          ) ||
          items.some((x) => !x.name.trim()) ||
          t.k < 1 ||
          t.k > 12000 ||
          t.p > 1500 ||
          t.c > 3000 ||
          t.f > 1300
        ) {
          info = T(27);
          foot.querySelector(".msg").textContent = info;
          return;
        }
        const meal = {
          ...t,
          food: items
            .map((x) => x.name.trim() + " " + x.grams + "g")
            .join(", "),
          meal: category,
        };
        task(async (current) => {
          await cloudChain.catch(() => {});
          if (!current()) return;
          const r = await api({ op: "log", id: scanID, meal });
          if (!current()) return;
          if (!r.logged) {
            info = T(r.error === "invalid" ? 27 : 17);
            return;
          }
          clearScan();
          info = T(22);
          const res = await window.sb
            .from("nutrition_logs")
            .select("*")
            .eq("user_id", owner)
            .order("logged_at", { ascending: true });
          if (!current()) return;
          if (res.error || !res.data.some((x) => x.id === r.logged)) {
            info = T(22) + " · Refresh GoFit";
            return;
          }
          applyFood(res.data);
          sv();
          nd();
          renderShell();
        });
      },
      "hot logFood",
    );
    update();
  }
  dialog.addEventListener("close", () => {
    photo = "";
    consent = false;
    if (!items.length && !busy) dialog.replaceChildren();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && dialog.open) refresh();
  });
})();
