import { configureWasm, initWhisper } from './index.js';
configureWasm({ threads:false, worker:false });
const url=new URL('./base-q5.bin',import.meta.url).href;
let ctx;
async function setup(){
  const cache=await caches.open('gofit-voice-q5-1');
  let response=await cache.match(url);
  const fresh=!response, parts=[];
  let total=0;
  async function readModel(res){
    if(!res.ok||!res.body)throw Error('Model download failed');
    const reader=res.body.getReader();
    try {
      for(;;){
        const {value,done}=await reader.read();
        if(done)break;
        parts.push(value);total+=value.length;
        if(total>59707625)throw Error('Unexpected size');
        if(fresh)postMessage({progress:total});
      }
    } finally {reader.releaseLock();}
  }
  if(response){
    await readModel(response);
  }else{
    response=await fetch(url,{cache:'no-store'});
    if(response.ok){
      await readModel(response);
    }else if(response.status===404){
      // Static hosts with a per-file size limit serve the same model in three parts.
      for(let i=0;i<3;i++){
        const suffix=String(i).padStart(2,'0');
        await readModel(await fetch(`${url}.part-${suffix}`,{cache:'no-store'}));
      }
    }else{throw Error('Model download failed');}
  }
  if(total!==59707625){await cache.delete(url);throw Error('Unexpected size');}
  const blob=new Blob(parts);
  const digest=await crypto.subtle.digest('SHA-256',await blob.arrayBuffer());
  if(Array.from(new Uint8Array(digest),v=>v.toString(16).padStart(2,'0')).join('')!=='422f1ae452ade6f30a004d7e5c6a43195e4433bc370bf23fac9cc591f01a8898'){
    await cache.delete(url);throw Error('Invalid model');
  }
  if(fresh)await cache.put(url,new Response(blob));
  const filePath=URL.createObjectURL(blob);
  try {ctx=await initWhisper({filePath,worker:false,cacheModel:false,useGpu:false});}
  finally {URL.revokeObjectURL(filePath);}
  postMessage({ready:true});
}
onmessage=async({data})=>{
  try {
    if(data.start)return await setup();
    const result=await ctx.transcribeData(data.audio,{language:data.lang,maxThreads:1,audioCtx:'auto',temperature:0}).promise;
    postMessage({text:result.result.trim(),language:result.language});
  }catch{postMessage({failed:true});}
};
