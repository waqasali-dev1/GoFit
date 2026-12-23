// GoFit Voice. One foreground turn at a time. No recording or transcript storage.
(()=>{
 const root=new URL('voice/',document.currentScript.src),cache='gofit-voice-q5-1';
 const make=(parent,tag,cls='',text='')=>{
   const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e;
 };
 const panel=make(document.body,'dialog');panel.id='gfVoice';panel.setAttribute('aria-label','GoFit Voice');
 let shutdown=()=>{};
 window.gfVoice={close:()=>shutdown(),open(app){
   if(panel.open)return;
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
   const controls=row(),setup=button(controls,'Enable voice',load,'accent'),mic=button(controls,'Tap to talk',record,'accent');
   mic.hidden=true;
   const speech=window.speechSynthesis;
   const sound=button(controls,'Sound on',()=>{muted=!muted;stopSpeech();sound.textContent=muted?'Sound off':'Sound on'});
   let muted=!speech;sound.hidden=muted;
   const feedback=make(panel,'small');
   const reply=make(panel,'div','response');reply.dir='auto';reply.hidden=true;
   const replay=button(panel,'Replay',()=>speak(last),'soft');replay.hidden=true;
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
     mic.textContent=ar?'اضغط للتحدث':ur?'بولنے کے لیے دبائیں':ru?'Bolne ke liye tap karein':'Tap to talk';
   }
   function clear(){
     examples.hidden=false;pending=null;run.textContent='Check command';reply.hidden=replay.hidden=consent.hidden=send.hidden=true;
     check.checked=false;note.textContent='Commands run locally. Only text you choose to send uses a Coach message.';stopSpeech();
   }
   function lock(b){
     locked=b;
     for(const e of [mic,run,send,field,select,setup,remove,check,...examples.children])e.disabled=b;
     if(!b)send.disabled=!check.checked;
   }
   function stopSpeech(){speech?.cancel();orb.classList.remove('playing');feedback.textContent=''}
   function speak(text){
     stopSpeech();if(muted||!text||document.hidden)return;
     let code=/[\u0600-\u06ff]/.test(text)?(language==='ur'||language==='ru'||detected==='ur'||/[پچڑگںے]/.test(text)?'ur':'ar'):'en';
     if(language==='ru'&&code==='en'&&/[a-z]/i.test(text)&&/\b(hai|karein|aap|hain|baqi)\b/i.test(text)){feedback.textContent='Roman Urdu reply shown as text. Select Urdu for spoken replies.';return}
     const voice=speech.getVoices().find(v=>v.localService&&v.lang.toLowerCase().split(/[-_]/)[0]===code);
     if(!voice){feedback.textContent='No offline '+code+' voice found. Install a system voice or read the reply.';return}
     let msg=new SpeechSynthesisUtterance(text);msg.voice=voice;msg.lang=voice.lang;
     msg.onstart=()=>orb.classList.add('playing');
     msg.onend=()=>orb.classList.remove('playing');
     msg.onerror=e=>{orb.classList.remove('playing');if(!['canceled','interrupted'].includes(e.error))feedback.textContent='Speech unavailable. Try Replay.'};
     speech.speak(msg);
   }
   function answer(text){
     panel.scrollTop=0;
     reply.hidden=false;reply.textContent=last=text;replay.hidden=!speech;status.textContent='Coach';speak(text);
   }
   function resetEngine(){
     clearTimeout(watch);worker?.terminate();worker=null;ready=false;progress.hidden=mic.hidden=true;setup.hidden=false;lock(false);
   }
   function fail(){resetEngine();status.textContent='Could not load voice';help.textContent='Check connection, free storage and browser support. You can still type.'}
   function load(){
     if(locked)return;lock(true);stopSpeech();status.textContent='Preparing Whisper…';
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
           status.textContent='Ready to listen';help.textContent='Tap to speak, then stop. Up to 15 seconds. Audio stays on your device.';return;
         }
         detected=data.language;field.value=data.text.slice(0,800);clear();
         if(field.value)route();else status.textContent='No words detected. Try again.';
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
   async function record(){
     if(rec){if(rec.node)finish();return}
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
         if(r.count>=15*ctx.sampleRate)finish();
       };
       r.input=ctx.createMediaStreamSource(stream);r.input.connect(r.node);r.node.connect(ctx.destination);
       mic.disabled=false;mic.textContent='Stop & review';status.textContent='Listening…';r.timer=setTimeout(finish,15000);
     }catch(e){if(rec!==r&&r)return;release();lock(false);status.textContent=e.name==='NotAllowedError'?'Allow microphone access or type below.':'Microphone unavailable. Try typing.'}
   }
   async function finish(){
     const r=rec;if(!r)return;
     const rate=r.ctx.sampleRate;release();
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
   function route(){
     if(!app.active()||locked)return;
     if(pending){let action=pending;clear();action();return}
     clear();
     const raw=field.value.trim(),s=raw.toLowerCase().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)%16)).replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
     if(!s){status.textContent='Try a command below';return}
     const stats=app.stats(),ar=language==='ar'||(language==='auto'&&detected==='ar'),ur=language==='ur'||language==='ru'||(language==='auto'&&detected==='ur');
     const say=(en,a,u)=>ar?a:ur?u:en;
     function confirmAction(label,fn){pending=fn;run.textContent='Confirm';answer(label+'?')}
     if(/^(how much )?(protein|calories|calorie|پروٹین|کیلوریز|البروتين|السعرات|کتنا پروٹین|كم بروتين)( is| are)?( left| do i have left| remaining| kitna baqi hai| باقی ہے| المتبقي| متبقي)?$/.test(s)){
       const protein=/protein|پروٹین|بروتين/.test(s),n=protein?stats.p:stats.k;
       if(n==null)return answer('Set your daily nutrition target first.');
       return answer(protein?say(n+' grams of protein left today.', 'تبقى '+n+' غرام من البروتين','آج '+n+' گرام پروٹین باقی ہے'):say(n+' calories left today.','تبقى '+n+' سعرة حرارية','آج '+n+' کیلوریز باقی ہیں'));
     }
     if(/^(todays workout|what is my workout today|whats next|next exercise|تمرين اليوم|آج کی ورزش|aaj ka workout)$/.test(s))
       return answer(stats.next?say('Up next: ','التمرين التالي: ','اگلی ورزش: ')+stats.next+' · '+stats.dn+'/'+stats.tot+' sets':'No pending exercises.');
     const timer=/^-|[−-]\s*[0-9]/.test(raw)?null:s.match(/^(?:start |set |ابدأ )?(?:a )?(?:rest |مؤقت |ٹائمر |timer )?(\d{1,3}|sixty|thirty|ninety|one|two)(?: (seconds?|minutes?|second ka|ثانية|دقيقة|سیکنڈ))?(?: (?:rest )?timer)?$/);
     if(timer&&/timer|second|minute|مؤقت|ٹائمر|ثانية|دقيقة|سیکنڈ/.test(s)&&!/[.،,]\d/.test(raw)){
       const n=({sixty:60,thirty:30,ninety:90,one:1,two:2}[timer[1]]||Number(timer[1]))*(/minute|دقيقة/.test(s)?60:1);
       if(n>0&&n<=600)return confirmAction(say('Start a '+n+' second rest','بدء راحة '+n+' ثانية',n+' سیکنڈ کا ٹائمر شروع کریں'),()=>app.timer(n));
       return answer('Choose a timer between 1 and 600 seconds.');
     }
     if(/^(mark (this |my |the )?set (complete|done)|complete set|set done|set complete)$/.test(s)&&stats.next)
       return confirmAction('Complete set '+(stats.set+1)+' of '+stats.next,()=>app.complete(stats));
     const demo=s.match(/^(?:show (?:me )?(?:the )?|open )?(?:3d )?demo(?: (?:of |for )?(.+))?$/);
     if(demo){
       const match=demo[1]?stats.names.find(x=>x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()===demo[1]):stats.next;
       if(match)return confirmAction('Open demo · '+match,()=>app.go('train',match));
       return answer('Choose an exercise from today’s plan.');
     }
     const tab=/^(open |show |افتح )?(meals|الوجبات|کھانا|train|workout|progress|پروگریس|التقدم)$/.exec(s);
     if(tab){const dest=/meal|الوجبات|کھانا/.test(s)?'meals':/progress|پروگریس|التقدم/.test(s)?'prog':'train';return confirmAction('Open '+tab[2],()=>app.go(dest))}
     status.textContent='Review your question';
     if(!app.canAsk()){note.textContent='Coach messages unavailable. Local commands still work.';return}
     consent.hidden=send.hidden=false;examples.hidden=true;send.disabled=true;note.textContent='Only the text above will be sent as one Coach message.';
   }
   async function ask(){
     if(locked||!check.checked||!app.canAsk()||!field.value.trim())return;
     lock(true);status.textContent='Asking Coach…';const current=++ticket;
     try{
       const result=await app.ask(field.value.trim(),language);
       if(disposed||current!==ticket)return;
       clear();answer(result);
     }catch{if(!disposed)status.textContent='Coach unavailable. Local commands still work.'}
     finally{if(!disposed)lock(false)}
   }
   field.oninput=()=>{clear();status.textContent='Review your words'};check.onchange=()=>send.disabled=!check.checked;
   select.onchange=()=>{language=select.value;detected='';clear();localize()};
   function hide(){if(document.hidden)shutdown()}
   shutdown=()=>{
     if(disposed)return;
     disposed=true;ticket++;release();resetEngine();stopSpeech();
     document.removeEventListener('visibilitychange',hide);window.removeEventListener('pagehide',shutdown);
     panel.close();panel.replaceChildren();shutdown=()=>{};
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
