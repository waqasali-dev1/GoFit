// Public marketing pages only. No Supabase authentication or fitness-data writes.
const GA_ID = "G-GL3YFWTKK7";
window.dataLayer = window.dataLayer || [];
window.gtag = window.gtag || function(){ window.dataLayer.push(arguments); };
const analytics = document.createElement("script");
analytics.async = true;
analytics.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
if (["gofit-coach.com","waqasali-dev1.github.io","gofit.wa797789.workers.dev"].includes(location.hostname)) document.head.append(analytics);
gtag("js",new Date());
gtag("config",GA_ID,{page_location:location.origin+location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false});
function event(name, attributes={}) { try { gtag("event",name,attributes); } catch {} }
document.querySelectorAll("[data-cta]").forEach(link=>link.addEventListener("click",()=>event("marketing_cta_click",{destination:link.dataset.cta})));
document.querySelectorAll("[data-video]").forEach(button=>button.addEventListener("click",()=>{
  const id=button.dataset.video;
  if(!/^[A-Za-z0-9_-]{11}$/.test(id))return;
  const player=document.createElement("iframe");
  player.className="video-frame"; player.title=button.dataset.title;
  player.src="https://www.youtube-nocookie.com/embed/"+id+"?autoplay=1";
  player.allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
  player.allowFullscreen=true; player.referrerPolicy="strict-origin-when-cross-origin";
  button.replaceWith(player); event("marketing_video_play",{video_id:id});
}));
const menu=document.querySelector(".mobile-menu");
if(menu){
  document.addEventListener("click",e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.open){menu.open=false;menu.querySelector("summary").focus()}});
  menu.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{menu.open=false}));
  matchMedia("(min-width:901px)").addEventListener("change",()=>{menu.open=false});
}
const select=document.querySelector("#demo-exercise"), start=document.querySelector("#demo-start"), stage=document.querySelector("#demo-stage");
let active=null, loading=false;
async function mountDemo(){
  if(!select||!stage||loading)return;
  loading=true; const chosen=select.value;
  try{
    start.disabled=true;select.disabled=true;start.textContent="Loading demo…";
    active?.dispose(); active=null;
    const {mountAnatomyViewer}=await import("../../js/viewer/anatomy-viewer.js?v=118");
    const options={
      lateral:()=>import("../../js/exercises/anatomy-lateral-raise.js").then(m=>m.LATERAL_RAISE_ANATOMY),
      pushup:()=>import("../../js/exercises/anatomy-push-up.js").then(m=>m.PUSH_UP_ANATOMY),
      squat:()=>import("../../js/exercises/anatomy-goblet-squat.js").then(m=>m.GOBLET_SQUAT_ANATOMY)
    };
    const anatomy=await options[chosen]();
    stage.className=""; stage.replaceChildren();
    active=mountAnatomyViewer(stage,{anatomy,studio:true,account:"marketing-preview"});
    if(matchMedia("(prefers-reduced-motion: reduce)").matches)active.pause();
    event("marketing_demo_open",{exercise:chosen});
  }catch(error){
    stage.className="demo-stage";stage.textContent="The 3D viewer couldn't load on this device. Watch the form tutorial below or try again.";
    console.warn("Public exercise demo unavailable",error);
  }finally{loading=false;start.disabled=false;select.disabled=false;start.textContent=active?"Reload demo":"Start 3D preview";}
}
start?.addEventListener("click",mountDemo);
select?.addEventListener("change",()=>{if(active)mountDemo()});
const sets=Array.from(document.querySelectorAll("[data-example-set]"));
function updateSets(){const n=sets.filter(x=>x.checked).length;document.querySelector("#example-set-status").textContent=n+" / "+sets.length+" sets complete";document.querySelector("#example-set-meter").style.width=(n/sets.length*100)+"%";}
sets.forEach(x=>x.addEventListener("change",updateSets));
const form=document.querySelector("#macro-form");
if(form)form.querySelector("button[type=submit]").disabled=false;
form?.addEventListener("submit",e=>{
  e.preventDefault();if(!form.reportValidity())return;
  const f=new FormData(form), p=Number(f.get("protein")), c=Number(f.get("carbs")), fat=Number(f.get("fat"));
  if(![p,c,fat].every(n=>Number.isFinite(n)&&n>=0&&n<=300))return;
  document.querySelector("#macro-result").innerHTML="<b>"+Math.round(p*4+c*4+fat*9).toLocaleString("en-US")+" kcal</b><br><span>Estimated energy from the entered macronutrients.</span>";
});
