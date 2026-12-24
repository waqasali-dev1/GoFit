// GoFit Voice. One foreground turn at a time. No recording or transcript storage.
(()=>{
 const root=new URL('voice/',document.currentScript.src),cache='gofit-voice-q5-1';
 const make=(parent,tag,cls='',text='')=>{
   const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
 const panel=make(document.body,'dialog');panel.id='gfVoice';panel.setAttribute('aria-label','GoFit Voice');
 // One playback channel. Keep action acknowledgements alive when switching tabs.
 const synth=window.speechSynthesis;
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
     if(code!=='en'){notify('No working local '+code+' voice. Install a system voice and tap Replay.');return}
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
       const voice=synth?.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===code);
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
 window.gfVoice={close:()=>shutdown(),open(app){
   if(panel.open)return;silence();prime();
   panel.replaceChildren();
   const row=(host=panel)=>make(host,'div','vr');
   function button(host,label,fn,style=''){const b=make(host,'button',style,label);b.type='button';b.onclick=fn;return b;}
   let worker,rec,ready=false,locked=false,disposed=false,language=app.lang,detected='',last='',pending,watch,ticket=0;
   const top=row();make(top,'strong','','GoFit Coach');
   const select=make(top,'select');select.setAttribute('aria-label','Voice language');
   for(const [code,name] of Object.entries({auto:'Auto',en:'English',ar:'العربية',ur:'اردو',ru:'Roman Urdu'}))select.add(new Option(name,code));
   select.value=language;
   button(top,'×',()=>shutdown()).setAttribute('aria-label','Close voice');
   const orb=make(panel,'div','orb'),status=make(panel,'div','status','Talk to Coach');
   status.setAttribute('role','status');
   const help=make(panel,'small','','Whisper Base Q5 • Optional 65 MB download including the speech engine. Audio stays on this device.');
   const progress=make(panel,'progress');progress.max=59707625;progress.hidden=true;
   const controls=row(),setup=button(controls,'Enable voice',load,'accent'),mic=button(controls,'Hold to talk',()=>{},'accent');
   mic.hidden=true;
   const speech=synth;
   const sound=button(controls,'Sound on',()=>{muted=!muted;stopSpeech();sound.textContent=muted?'Sound off':'Sound on'});
   let muted=false;
   button(controls,'Test sound',()=>{prime();muted=false;sound.textContent='Sound on';speak(language==='ar'?'أنا جاهز':language==='ur'||language==='ru'?'میں تیار ہوں':'GoFit Coach is ready.')},'soft');
   const automatic=make(panel,'label','autoSend'),auto=make(automatic,'input');auto.type='checkbox';
   make(automatic,'span','','Auto-send unmatched speech to Coach for this session. Each question uses one message.');
   const notice=make(panel,'small','notice',app.disclosure);notice.hidden=true;
   auto.onchange=()=>{notice.hidden=!auto.checked;if(auto.checked&&!confirm(app.disclosure+'\n\nSend unmatched voice transcripts to Gemini automatically until Voice closes?')){auto.checked=false;notice.hidden=true}};
   make(panel,'small','','Responses use local voices. The English backup may download 21 MB once.');
   
   const feedback=make(panel,'small');
   const reply=make(panel,'div','response');reply.dir='auto';reply.hidden=true;
   const replay=button(panel,'Replay',()=>{prime();speak(last)},'soft');replay.hidden=true;
   const field=make(panel,'textarea');field.rows=2;field.maxLength=800;field.dir='auto';field.placeholder='Speak or type a command…';field.setAttribute('aria-label','Review your words');
   const actions=row(),run=button(actions,'Check command',route,'accent');
   const examples=row();
   const note=make(panel,'small'),consent=make(panel,'label'),check=make(consent,'input');check.type='checkbox';
   const disclosure=make(consent,'span');disclosure.textContent=app.disclosure;
   const send=button(panel,'Send text to Coach',ask,'accent');
   const remove=button(row(),'Remove voice download',async()=>{
     if(!confirm('Remove Whisper from this browser?'))return;
     resetEngine();await caches.delete(cache);remove.hidden=true;setup.textContent='Enable voice';status.textContent='Model removed';
   },'soft');remove.hidden=true;
   function localize(){
     let ar=language==='ar',ur=language==='ur',ru=language==='ru';
     panel.dir=ar||ur?'rtl':'ltr';
     examples.replaceChildren();
     for(const text of ar?['البروتين المتبقي','تمرين اليوم','ابدأ مؤقت ٦٠ ثانية','افتح الوجبات']:ur?['کتنا پروٹین باقی ہے','آج کی ورزش','ٹائمر 60','پروگریس']:ru?['Protein kitna baqi hai','Aaj ka workout','Timer 60','Progress']:['Protein left','Today’s workout','Start a 60 second timer','Show demo']){
       button(examples,text,()=>{if(locked)return;field.value=text;clear();route()},'soft');
     }
     mic.textContent=ar?'اضغط باستمرار':ur?'دبا کر بولیں':ru?'Daba kar bolein':'Hold to talk';
   }
   function clear(){
     examples.hidden=false;pending=null;run.textContent='Check command';reply.hidden=replay.hidden=consent.hidden=send.hidden=true;
     check.checked=false;note.textContent='Commands run locally. Only sent questions use a Coach message.';stopSpeech();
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
      if(on)playReply(ok===false?'Your plan changed. Check the workout.':label,/[\u0600-\u06ff]/.test(label)?(language==='ar'||detected==='ar'?'ar':'ur'):'en',()=>{});
   }
   function answer(text){
     panel.scrollTop=0;
     reply.hidden=false;reply.textContent=last=text;replay.hidden=false;status.textContent='Coach';speak(text);
   }
   function resetEngine(){
     clearTimeout(watch);worker?.terminate();worker=null;ready=false;progress.hidden=mic.hidden=true;setup.hidden=false;lock(false);
   }
   function fail(){resetEngine();status.textContent='Could not load voice';help.textContent='Check connection, free storage and browser support. You can still type.'}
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
           ready=true;setup.hidden=progress.hidden=true;remove.hidden=mic.hidden=false;
           status.textContent='Ready to listen';help.textContent='Hold while speaking, release to run. Up to 15 seconds. On first use, allow the microphone and hold again.';return;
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
     r.node?.disconnect();r.ctx.close().catch(()=>{});orb.style.removeProperty('--level');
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
       const ctx=new AudioContext();r=rec={ctx,parts:[],peak:0,count:0};
       await ctx.resume();if(rec!==r)return;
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
       mic.disabled=false;mic.textContent='Release to run';status.textContent='Listening…';r.timer=setTimeout(limit,15000);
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
   function route(fromMic=false){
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
     function confirmAction(label,fn){
       if(fromMic)return execute(label.replace(/^Open /,'Opening ').replace(/^Start a (\d+) second rest$/, 'Rest timer started for $1 seconds.'),fn);
       pending=()=>execute(label,fn);run.textContent='Confirm';answer(label+'?');
     }
     if(/^(how many |how much )?(protein|calories|calorie|پروٹین|کیلوریز|البروتين|السعرات|کتنا پروٹین|كم بروتين)( is| are)?( left| do i have left| have i got left| remaining| kitna baqi hai| باقی ہے| المتبقي| متبقي)?$/.test(s)){
       const protein=/protein|پروٹین|بروتين/.test(s),n=protein?stats.p:stats.k;
       if(n==null)return answer('Set your daily nutrition target first.');
       return answer(protein?say(n+' grams of protein left today.', 'تبقى '+n+' غرام من البروتين','آج '+n+' گرام پروٹین باقی ہے'):say(n+' calories left today.','تبقى '+n+' سعرة حرارية','آج '+n+' کیلوریز باقی ہیں'));
     }
     if(/^(todays workout|what is my workout today|whats next|next exercise|تمرين اليوم|آج کی ورزش|aaj ka workout)$/.test(s))
       return answer(stats.next?say('Up next: ','التمرين التالي: ','اگلی ورزش: ')+stats.next+' · '+stats.dn+'/'+stats.tot+' sets':'No pending exercises.');
     const timer=/^-|[−-]\s*[0-9]/.test(raw)?null:s.match(/^(?:start |set |ابدأ )?(?:a )?(?:rest |مؤقت |ٹائمر |timer (?:for )?)?(\d{1,3}|sixty|thirty|ninety|one|two)(?: (seconds?|minutes?|second ka|ثانية|دقيقة|سیکنڈ))?(?: (?:rest )?timer)?$/);
     if(timer&&/timer|second|minute|مؤقت|ٹائمر|ثانية|دقيقة|سیکنڈ/.test(s)&&!/[.،,]\d/.test(raw)){
       const n=({sixty:60,thirty:30,ninety:90,one:1,two:2}[timer[1]]||Number(timer[1]))*(/minute|دقيقة/.test(s)?60:1);
       if(n>0&&n<=600)return confirmAction(say('Start a '+n+' second rest','بدء راحة '+n+' ثانية',n+' سیکنڈ کا ٹائمر شروع کریں'),()=>app.timer(n));
       return answer('Choose a timer between 1 and 600 seconds.');
     }
     if(/^(mark (this |my |the )?set (complete|done)|complete set|set done|set complete)$/.test(s)&&stats.next)
       {
       pending=()=>execute('Set complete.',()=>app.complete(stats));run.textContent='Confirm';
       return answer('Complete set '+(stats.set+1)+' of '+stats.next+'? Hold and say yes or tap Confirm.');
     }
     const demo=s.match(/^(?:show (?:me )?(?:the )?|open )?(?:3d )?demo(?: (?:of |for )?(.+))?$/);
     if(demo){
       const match=demo[1]?stats.names.find(x=>x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()===demo[1]):stats.next;
       if(match)return confirmAction('Open demo · '+match,()=>app.go('train',match));
       return answer('Choose an exercise from today’s plan.');
     }
     const tab=/^(open |show |افتح )?(meals|الوجبات|کھانا|train|workout|progress|پروگریس|التقدم)$/.exec(s);
     if(tab){const dest=/meal|الوجبات|کھانا/.test(s)?'meals':/progress|پروگریس|التقدم/.test(s)?'prog':'train';return confirmAction('Open '+tab[2],()=>app.go(dest))}
     status.textContent='Review your question';
     if(!app.canAsk())return answer('Coach messages unavailable. Local commands still work.');
     if(fromMic&&auto.checked&&!/\b(?:timer|mark set|mark my set|mark this set|open|show demo|log my|save my)\b/.test(s)){check.checked=true;return ask()}
     if(fromMic)speak('Review your question and tap Send.');
     consent.hidden=send.hidden=false;examples.hidden=true;send.disabled=true;note.textContent='Only the text above will be sent as one Coach message.';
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
   field.oninput=()=>{clear();status.textContent='Review your words'};check.onchange=()=>send.disabled=!check.checked;
   select.onchange=()=>{language=select.value;detected='';clear();localize()};
   function hide(){if(document.hidden)shutdown()}
   shutdown=()=>{
     if(disposed)return;
     disposed=true;window.removeEventListener('blur',blur);ticket++;release();resetEngine();stopSpeech();
     document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',shutdown);
     panel.close();panel.replaceChildren();panel.oncancel=null;shutdown=()=>{};
   };
   document.addEventListener('visibilitychange',hide);window.addEventListener('pagehide',shutdown);
   panel.oncancel=e=>{e.preventDefault();shutdown()};
   localize();clear();speech?.getVoices();panel.showModal();
   if(!window.isSecureContext||!window.caches||!window.Worker||!window.WebAssembly||!window.AudioWorkletNode||!navigator.mediaDevices?.getUserMedia){
     setup.hidden=true;help.textContent='Local microphone unavailable here. Type a command below.';
   }else caches.open(cache).then(c=>c.match(new URL('base-q5.bin',root))).then(hit=>{
     if(hit&&!disposed&&!ready&&!locked){remove.hidden=false;setup.textContent='Start voice';help.textContent='Whisper Base Q5 saved on this device.'}
   }).catch(()=>{});
 }};
})();
