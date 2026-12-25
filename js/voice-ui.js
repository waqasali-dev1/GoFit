// GoFit Voice. One foreground turn at a time. No recording or transcript storage.
(()=>{
 const root=new URL('voice/',document.currentScript.src),cache='gofit-voice-q5-1';
 const make=(parent,tag,cls='',text='')=>{
   const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
 let panel=null,embedded=false,chatEmbed=false,built=false,currentApp=null,ctl=null;
 // One playback channel. Keep action acknowledgements alive when switching tabs.
 const synth=window.speechSynthesis;
 const VKEY='gofit-voice-log';
 function loadLog(){try{const v=JSON.parse(localStorage.getItem(VKEY));return Array.isArray(v)?v:[]}catch{return[]}}
 function saveLog(){try{localStorage.setItem(VKEY,JSON.stringify(vlog.slice(-20)))}catch{}}
 const vlog=loadLog();
 let context,source,renderer,serial=0,utterance,timeout,playing;
 function prime(){
   try {
     if(!context||context.state==='closed')context=new AudioContext();
     context.resume().catch(()=>{});
     synth?.getVoices();
   }catch{}
 }
 function silence(){
   serial++;clearTimeout(timeout);
   if(utterance){utterance=null;synth?.cancel()}
   if(source){try{source.stop()}catch{}source=null}
   playing?.();playing=null;
 }
 function disposeAudio(){
   silence();renderer?.terminate();renderer=null;context?.close().catch(()=>{});context=null;
 }
 window.addEventListener('pagehide',disposeAudio);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)disposeAudio()});
 function playReply(words,code,notify){
   silence();const id=serial;
   const valid=()=>serial===id&&!document.hidden;
   playing=()=>notify('');
   let fallback=false;
   const failed=()=>{if(valid())notify('Playback unavailable. Check media volume and tap Replay.')};
   async function backup(){
     if(!valid()||fallback)return;
     fallback=true;clearTimeout(timeout);
     if(utterance){utterance=null;synth?.cancel()}
     if(code!=='en'){
       const any=(synth?.getVoices()||[]).find(v=>v.localService);
       if(any){const m2=new SpeechSynthesisUtterance(words);m2.voice=any;m2.lang=any.lang;m2.onstart=()=>{if(valid()){clearTimeout(timeout);notify('Speaking')}};m2.onend=()=>{if(valid()){clearTimeout(timeout);utterance=null;notify('')}};m2.onerror=()=>{if(valid())failed()};synth.resume?.();synth.speak(m2);return}
       notify('No working local voice. Install a system voice and tap Replay.');return
     }
     notify('Preparing offline English voice…');
     try{
       prime();
       renderer ||= new Worker(new URL('speaker.js',root));
       renderer.onerror=()=>{renderer?.terminate();renderer=null;failed()};
       const chunks=words.match(/.{1,240}(?:\s+|$)|.{1,240}/gu)||[words];
       renderer.onmessage=async({data})=>{
         if(!valid()||data.id!==id)return;
         clearTimeout(timeout);
         try{
           if(!data.buffer)throw Error();
           const buffer=await context.decodeAudioData(data.buffer);
           if(!valid())return;
           if(context.state!=='running')throw Error();
           source=context.createBufferSource();source.buffer=buffer;source.connect(context.destination);
           source.onended=()=>{if(valid()){source=null;next()}};
           source.start();notify('Speaking');
         }catch{failed()}
       };
       function next(){
         if(!valid())return;
         if(!chunks.length){notify('');return}
         timeout=setTimeout(()=>{renderer?.terminate();renderer=null;failed()},45000);
         renderer.postMessage({id,text:chunks.shift()});
       }
       next();
     }catch{failed()}
   }
   function tryVoice(attempt){
     if(!valid())return;
     try{
       const voices=synth?.getVoices()||[];
       const chain=code==='ur'?['ur','ar','en']:code==='ar'?['ar','ur','en']:[code];
       let voice=null;
       for(const c of chain){voice=voices.find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===c);if(voice)break}
       if(!voice){
         if(synth&&attempt<5){timeout=setTimeout(()=>tryVoice(attempt+1),150);return}
         return backup();
       }
       const msg=utterance=new SpeechSynthesisUtterance(words);msg.voice=voice;msg.lang=voice.lang;
       msg.onstart=()=>{if(valid()&&utterance===msg){clearTimeout(timeout);notify('Speaking')}};
       msg.onend=()=>{if(valid()&&utterance===msg){clearTimeout(timeout);utterance=null;notify('')}};
       msg.onerror=()=>{if(valid()&&utterance===msg)backup()};
       timeout=setTimeout(backup,3200);synth.resume?.();synth.speak(msg);
     }catch{backup()}
   }
   tryVoice(0);
 }
 let shutdown=()=>{};
 window.gfVoice={close:()=>shutdown(),setLang:c=>ctl?.setLang(c),open(app,host,chat){
   embedded=!!host;chatEmbed=!!chat;
   if(built&&currentApp===app){if(host)host.appendChild(panel);return}
   silence();prime();
   panel?.remove();
   panel=embedded?make(document.body,'div'):make(document.body,'dialog');
   panel.id='gfVoice';if(embedded)panel.className='vframe';
   panel.setAttribute('aria-label','GoFit Voice');
   built=true;currentApp=app;
   panel.replaceChildren();
   const row=(host=panel)=>make(host,'div','vr');
   function button(host,label,fn,style=''){const b=make(host,'button',style);if(label){if(label.charAt(0)==='<')b.innerHTML=label;else b.textContent=label}b.type='button';b.onclick=fn;return b;}
   let worker,rec,ready=false,locked=false,disposed=false,language=(()=>{try{const v=localStorage.getItem('gofit-coach-lang');return['auto','en','ar','ur','ru'].includes(v)?v:'en'}catch{return'en'}})(),detected='',last='',pending,watch,ticket=0;
   const IC={
     mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><line x1="12" y1="18" x2="12" y2="22"/></svg>',
     vol:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/></svg>',
     voloff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>',
     bolt:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>',
     bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
     trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
     send:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
     play:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
     refresh:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.5 9a9 9 0 0 1 15-3.5L23 10M1 14l4.5 4.5A9 9 0 0 0 20.5 15"/></svg>',
     next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>',
     check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
   };
   const ic=k=>IC[k]||'';
   const lb=(k,t)=>ic(k)+'<span>'+t+'</span>';
   const top=row();make(top,'strong','','Voice');
   const select=make(top,'select');select.setAttribute('aria-label','Voice language');
   for(const [code,name] of Object.entries({auto:'Auto',en:'English',ar:'العربية',ur:'اردو',ru:'Roman Urdu'}))select.add(new Option(name,code));
   select.value=language;
   const xbtn=button(top,'×',()=>shutdown(),'xbtn');xbtn.setAttribute('aria-label','Close voice');
   if(chatEmbed)xbtn.hidden=true;
   const status=make(panel,'div','status','Talk to Coach');
   status.setAttribute('role','status');
   const orb=button(panel,ic('mic'),'','orb micorb');orb.hidden=true;orb.setAttribute('aria-label','Hold to talk');
   const mic=orb;
   const miccap=make(panel,'small','miccap','');miccap.hidden=true;
   const feedback=make(panel,'small');
   const progress=make(panel,'progress');progress.max=59707625;progress.hidden=true;
   const controls=row();controls.className='vr iconrow';
   const setup=button(controls,lb('bolt','Enable'),load,'accent ib');
   let muted=false;
   const sound=button(controls,lb('vol','Sound'),()=>{muted=!muted;stopSpeech();sound.innerHTML=lb(muted?'voloff':'vol',muted?'Muted':'Sound')},'soft ib');
   const speech=synth;
   button(controls,lb('bell','Test'),()=>{prime();muted=false;sound.innerHTML=lb('vol','Sound');speak(language==='ar'?'أنا جاهز':language==='ur'||language==='ru'?'میں تیار ہوں':'GoFit Coach is ready.')},'soft ib');
   const automatic=make(panel,'label','autoSend'),auto=make(automatic,'input');auto.type='checkbox';
   make(automatic,'span','','Auto-send unmatched speech to Coach');
   const notice=make(panel,'small','notice',app.disclosure);notice.hidden=true;
   auto.onchange=()=>{notice.hidden=!auto.checked;if(auto.checked&&!confirm(app.disclosure+'\n\nSend unmatched voice transcripts to Gemini automatically until Voice closes?')){auto.checked=false;notice.hidden=true}};
   const vhist=make(panel,'div','vhist');
   vlog.slice(-8).forEach(m=>{
     if(m.q)make(vhist,'div','vmsg you',m.q);
     if(m.a)make(vhist,'div','vmsg coach',m.a);
   });
   vhist.hidden=!vlog.length;
   vhist.scrollTop=vhist.scrollHeight;
   const field=make(panel,'textarea');field.rows=2;field.maxLength=800;field.dir='auto';field.placeholder='Speak or type…';field.setAttribute('aria-label','Review your words');
   const actions=row(),run=button(actions,lb('play','Run'),route,'accent ib');
   field.enterKeyHint='go';
   field.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!locked){e.preventDefault();route()}};

   const examples=row();examples.className='vr examples';
   const note=make(panel,'small'),consent=make(panel,'label'),check=make(consent,'input');check.type='checkbox';
   const disclosure=make(consent,'span');disclosure.textContent=app.disclosure;
   const send=button(panel,lb('send','Send'),ask,'accent ib sendwide');
   const remove=button(controls,lb('trash','Remove'),async()=>{
     if(!confirm('Remove Whisper from this browser?'))return;
     resetEngine();await caches.delete(cache);remove.hidden=true;setup.innerHTML=lb('bolt','Enable');status.textContent='Model removed';
   },'soft ib');remove.hidden=true;
   const help=make(panel,'small','help','On-device Whisper · ~65 MB once · audio stays on this device.');
   const chatOnly=[automatic,notice,vhist,field,actions,examples,note,consent,send,help];
   if(chatEmbed)for(const e of chatOnly)e.hidden=true;
   function localize(){
     let ar=language==='ar',ur=language==='ur',ru=language==='ru';
     panel.dir=ar||ur?'rtl':'ltr';
     examples.replaceChildren();
     for(const text of ar?['البروتين المتبقي','تمرين اليوم','ابدأ مؤقت ٦٠ ثانية','افتح الوجبات']:ur?['کتنا پروٹین باقی ہے','آج کی ورزش','ٹائمر 60','پروگریس']:ru?['Protein kitna baqi hai','Aaj ka workout','Timer 60','Progress']:['Protein left','Today’s workout','Start timer','Show push-ups']){
       button(examples,text,()=>{if(locked)return;field.value=text;clear();route()},'ex');
     }
     miccap.textContent=ar?'اضغط باستمرار':ur?'دبا کر بولیں':ru?'Daba kar bolein':'Hold to talk';
   }
   function clear(){
     examples.hidden=false;pending=null;run.innerHTML=lb('play','Run');actions.hidden=true;consent.hidden=send.hidden=true;
     check.checked=false;note.textContent='Commands run on-device. Questions use one Coach message.';stopSpeech();
     if(chatEmbed)for(const e of chatOnly)e.hidden=true;
   }
   function lock(b){
     locked=b;
     mic.disabled=b&&hold===null;auto.disabled=b;for(const e of [run,send,field,select,setup,remove,check,...examples.children])e.disabled=b;
     if(!b)send.disabled=!check.checked;
   }
   function stopSpeech(){silence();orb.classList.remove('playing');feedback.textContent=''}
   function speak(text){
     stopSpeech();if(muted||!text||document.hidden)return;
     const code=/[\u0600-\u06ff]/.test(text)?(language==='ur'||language==='ru'||detected==='ur'||/[پچڑگںے]/.test(text)?'ur':'ar'):'en';
     playReply(text.replace(/[*_`#]/g,' ').replace(/\s+/g,' ').trim(),code,msg=>{
       if(disposed)return;
       feedback.textContent=msg;orb.classList.toggle('playing',msg==='Speaking');
     });
   }
   function execute(label,fn){
      const on=!muted;
      const ok=fn();
      const msg=ok===false?'Your plan changed. Check the workout.':label;
      if(chatEmbed)app.voiceReply?.('',msg);
      if(on)playReply(msg,/[\u0600-\u06ff]/.test(label)?(language==='ar'||detected==='ar'?'ar':'ur'):'en',()=>{});
   }
   function answer(text){
     const q=field.value.trim();
     if(chatEmbed){app.voiceReply?.(q,text);speak(text);status.textContent='Coach';return}
     if(q)make(vhist,'div','vmsg you',q);
     const b=make(vhist,'div','vmsg coach',text);b.dir='auto';
     vlog.push({q:q,a:text});if(vlog.length>20)vlog.splice(0,vlog.length-20);saveLog();
     vhist.hidden=false;status.textContent='Coach';speak(text);
     requestAnimationFrame(()=>{vhist.scrollTop=vhist.scrollHeight});
   }
   function resetEngine(){
     clearTimeout(watch);worker?.terminate();worker=null;ready=false;progress.hidden=mic.hidden=true;miccap.hidden=true;setup.hidden=false;lock(false);
   }
   function fail(){resetEngine();status.textContent='Could not load voice';help.textContent='Check connection & storage. Typing still works.'}
   function load(){
     if(locked)return;prime();lock(true);stopSpeech();status.textContent='Preparing Whisper…';
     try{
       worker=new Worker(new URL('engine.js',root),{type:'module'});
       worker.onerror=fail;
       worker.onmessage=({data})=>{
         if(disposed)return;
         if(data.progress){progress.hidden=false;progress.value=data.progress;status.textContent=data.progress>=progress.max?'Verifying & loading…':'Downloading model · '+Math.floor(data.progress/597076.25)+'%';return}
         clearTimeout(watch);
         if(data.failed)return fail();
         lock(false);
         if(data.ready){
           ready=true;setup.hidden=progress.hidden=true;remove.hidden=mic.hidden=false;miccap.hidden=false;
           status.textContent='Ready to listen';help.textContent='Hold the mic, speak, release. Up to 15 s.';return;
         }
         detected=data.language;field.value=data.text.slice(0,800);clear();
         if(field.value)route(true);else status.textContent='No words detected. Try again.';
       };
       watch=setTimeout(fail,300000);worker.postMessage({start:true});
     }catch{fail()}
   }
   function release(){
     let r=rec;rec=null;
     if(!r)return;
     clearTimeout(r.timer);r.stream?.getTracks().forEach(t=>t.stop());
     r.node?.disconnect();r.input?.disconnect();if(r.own)r.ctx.close().catch(()=>{});orb.style.removeProperty('--level');
     localize();lock(false);
   }
   let hold=null,prior=null;
   function begin(key){
     if(hold!==null||!ready||locked||disposed)return;
     prime();hold=key;prior=pending;mic.setAttribute('aria-pressed','true');record();
   }
   function end(key,cancel=false){
     if(key!==hold||key===null)return;
     hold=null;mic.setAttribute('aria-pressed','false');
     if(!rec)return;
     if(cancel||!rec.node){release();status.textContent=cancel?'Recording cancelled':'Hold again until you see Listening';return}
     finish();
   }
   mic.setAttribute('aria-pressed','false');
   mic.onpointerdown=e=>{
     if(!e.isPrimary||e.button!==0||hold!==null||locked)return;
     e.preventDefault();mic.setPointerCapture(e.pointerId);begin(e.pointerId);
   };
   mic.onpointerup=e=>end(e.pointerId);
   mic.onpointercancel=mic.onlostpointercapture=e=>end(e.pointerId,true);
   mic.oncontextmenu=e=>e.preventDefault();
   mic.onkeydown=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)begin(e.code)}};
   mic.onkeyup=e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();end(e.code)}};
   mic.onblur=()=>{if(typeof hold==='string')end(hold,true)};
   function blur(){if(rec?.node)end(hold,true)}
   window.addEventListener('blur',blur);
   async function record(){
     if(rec)return;
     if(!ready||locked)return;
     clear();field.value='';lock(true);status.textContent='Waiting for microphone…';
     let r;
     try{
       const own=!context,ctx=context||(context=new AudioContext());r=rec={ctx,parts:[],peak:0,count:0,own};
       await Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,1200))]);
       if(ctx.state!=='running'){try{const u=new SpeechSynthesisUtterance('');u.volume=0;synth?.speak(u);await Promise.race([ctx.resume(),new Promise(r=>setTimeout(r,800))])}catch{}}
       if(rec!==r)return;
       const stream=await navigator.mediaDevices.getUserMedia({audio:{channelCount:1,noiseSuppression:true,echoCancellation:true}});
       if(rec!==r){stream.getTracks().forEach(t=>t.stop());return}
       r.stream=stream;
       await ctx.audioWorklet.addModule(new URL('mic.js',root));if(rec!==r)return;
       r.node=new AudioWorkletNode(ctx,'gofit-mic');
       r.node.port.onmessage=({data})=>{
         if(rec!==r)return;
         r.parts.push(data);r.count+=data.length;
         const p=Math.max(...data.map(Math.abs));r.peak=Math.max(r.peak,p);
         if(r.parts.length%15===0)orb.style.setProperty('--level',1+Math.min(.26,p*1.3));
         if(r.count>=15*ctx.sampleRate)limit();
       };
       r.input=ctx.createMediaStreamSource(stream);r.input.connect(r.node);r.node.connect(ctx.destination);
       mic.disabled=false;miccap.textContent='Release to run';status.textContent='Listening…';r.timer=setTimeout(limit,15000);
     }catch(e){if(rec!==r&&r)return;hold=null;mic.setAttribute('aria-pressed','false');release();lock(false);status.textContent=e.name==='NotAllowedError'?'Allow microphone access or type below.':'Microphone unavailable. Try typing.'}
   }
   function limit(){
     if(!rec||rec.full)return;
     rec.full=true;clearTimeout(rec.timer);
     rec.node.port.onmessage=null;
     rec.stream.getTracks().forEach(t=>t.stop());
     rec.node.disconnect();status.textContent='15 seconds captured. Release to run.';
   }
   async function finish(){
     const r=rec;if(!r)return;
     hold=null;mic.setAttribute('aria-pressed','false');const rate=r.ctx.sampleRate;release();
     if(r.count<rate*.32||r.peak<.004){status.textContent='Too quiet or too short. Try again.';return}
     status.textContent='Transcribing locally…';lock(true);
     try{
       const ctx=new OfflineAudioContext(1,Math.ceil(r.count*16000/rate),16000);
       const src=ctx.createBufferSource();src.buffer=ctx.createBuffer(1,r.count,rate);
       let at=0;for(const part of r.parts){src.buffer.copyToChannel(part,0,at);at+=part.length}
       src.connect(ctx.destination);src.start();const audio=(await ctx.startRendering()).getChannelData(0).slice();
       if(disposed||!ready)return;
       watch=setTimeout(fail,90000);worker.postMessage({audio,lang:language==='ru'?'ur':language},[audio.buffer]);
     }catch{if(!disposed)fail()}
   }
   async function route(fromMic=false){
     fromMic=fromMic===true;
     if(!app.active()||locked)return;
     if(pending){let action=pending;clear();action();return}
     clear();
     const raw=field.value.trim(),s=raw.toLowerCase().replace(/^hey coach[,! ]+|^please +|[, ]+please[.!?]*$/g,'').replace(/(\d+)[-‑](seconds?|minutes?)/g,'$1 $2').replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16)).replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
     if(fromMic&&prior){
       let confirmSet=prior;prior=null;
       if(/^(yes|yes please|confirm|do it|ہاں|جی|نعم)$/.test(s))return confirmSet();
       if(/^(no|cancel|نہیں|لا)$/.test(s))return answer('Cancelled.');
     }
     if(!s){status.textContent='Try a command below';return}
     if(fromMic&&/^(yes|no|cancel|confirm|ہاں|جی|نعم|لا|نہیں)$/.test(s))return answer('No action is pending.');
     const stats=app.stats(),ar=language==='ar'||(language==='auto'&&detected==='ar'),ur=language==='ur'||language==='ru'||(language==='auto'&&detected==='ur');
     const say=(en,a,u)=>ar?a:ur?u:en;
     const command=app.identify(raw);
     if(command){
       if(command.kind==='error')return answer(command.label);
       const audible=!muted;
       lock(true);status.textContent=command.kind==='demo'?'Opening Studio…':'Working…';
       try{
         const result=await app.runLocal(command);
         if(!result||!app.active()||document.hidden)return;
         if(!disposed)answer(result);
         else if(audible&&!panel.open)playReply(result,'en',()=>{});
       }catch{if(!disposed)answer('That action could not be completed. Please try again.')}
       finally{if(!disposed)lock(false)}
       return;
     }
     if(/^(how many |how much )?(protein|calories|calorie|پروٹین|کیلوریز|البروتين|السعرات|کتنا پروٹین|كم بروتين)( is| are)?( left| do i have left| have i got left| remaining| kitna baqi hai| باقی ہے| المتبقي| متبقي)?$/.test(s)){
       const protein=/protein|پروٹین|بروتين/.test(s),n=protein?stats.p:stats.k;
       if(n==null)return answer('Set your daily nutrition target first.');
       return answer(protein?say(n+' grams of protein left today.', 'تبقى '+n+' غرام من البروتين','آج '+n+' گرام پروٹین باقی ہے'):say(n+' calories left today.','تبقى '+n+' سعرة حرارية','آج '+n+' کیلوریز باقی ہیں'));
     }
     if(/^(todays workout|what is my workout today|whats next|next exercise|تمرين اليوم|آج کی ورزش|aaj ka workout)$/.test(s))
       return answer(stats.next?say('Up next: ','التمرين التالي: ','اگلی ورزش: ')+stats.next+' · '+stats.dn+'/'+stats.tot+' sets':'No pending exercises.');
     if(/^(mark (this |my |the )?set (complete|done)|complete set|set done|set complete)$/.test(s)&&stats.next)
       {
       pending=()=>execute('Set complete.',()=>app.complete(stats));actions.hidden=false;run.innerHTML=lb('check','Confirm');
       return answer('Complete set '+(stats.set+1)+' of '+stats.next+'? Hold and say yes or tap Confirm.');
     }
     status.textContent='Review your question';
     if(!app.canAsk())return answer('Coach messages unavailable. Local commands still work.');
     if(chatEmbed){check.checked=true;return ask()}
     if(fromMic&&auto.checked&&!/\b(?:timer|mark set|mark my set|mark this set|open|show demo|log my|save my)\b/.test(s)){check.checked=true;return ask()}
     if(fromMic)speak('Review your question and tap Send.');
     consent.hidden=send.hidden=false;examples.hidden=true;send.disabled=true;note.textContent='Sends the text above as one Coach message.';
   }
   async function ask(){
     if(locked||!check.checked||!app.canAsk()||!field.value.trim())return;
     lock(true);status.textContent='Asking Coach…';const current=++ticket;
     try{
       const result=await app.ask(field.value.trim(),language);
       if(disposed||current!==ticket)return;
       clear();answer(result);
     }catch{if(!disposed){clear();answer('Coach unavailable. Local commands still work.')}}
     finally{if(!disposed)lock(false)}
   }
   field.oninput=()=>{clear();actions.hidden=!field.value.trim();run.innerHTML=app.identify(field.value)?lb('play','Run'):lb('next','Continue');status.textContent='Review your words'};check.onchange=()=>send.disabled=!check.checked;
   select.onchange=()=>{language=select.value;detected='';try{localStorage.setItem('gofit-coach-lang',language)}catch{}clear();localize()};
   ctl={setLang(c){if(!['auto','en','ar','ur','ru'].includes(c)||disposed)return;language=c;select.value=c;detected='';clear();localize()}};
   function hide(){if(document.hidden)shutdown()}
   shutdown=()=>{
     if(disposed)return;
     disposed=true;window.removeEventListener('blur',blur);ticket++;release();resetEngine();stopSpeech();
     document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',shutdown);
     panel?.close?.();panel?.remove();panel?.replaceChildren();if(panel)panel.oncancel=null;built=false;currentApp=null;embedded=false;ctl=null;shutdown=()=>{};
   };
   document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',shutdown);
   if(!embedded)panel.oncancel=e=>{e.preventDefault();shutdown()};
   localize();clear();speech?.getVoices();
   if(embedded)host.appendChild(panel);else panel.showModal();
   if(!window.isSecureContext||!window.caches||!window.Worker||!window.WebAssembly||!window.AudioWorkletNode||!navigator.mediaDevices?.getUserMedia){
     setup.hidden=true;help.textContent='Local microphone unavailable here. Type a command below.';
   }else caches.open(cache).then(c=>c.match(new URL('base-q5.bin',root))).then(hit=>{
     if(hit&&!disposed&&!ready&&!locked){remove.hidden=false;setup.hidden=true;help.textContent='Whisper saved on this device.';setTimeout(()=>{if(!disposed&&!ready&&!locked)load()},350)}
   }).catch(()=>{});
 }};
})();
