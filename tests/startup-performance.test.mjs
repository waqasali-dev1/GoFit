import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const worker=readFileSync(new URL('../sw.js',import.meta.url),'utf8');
function section(a,b){return html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))}
const queries=section('function isMissing(', 'function applySettings(')+'\n'+section('async function fetchRemote(', 'async function ensureProfile(');
const tick=()=>new Promise(r=>setImmediate(r));
function setup(){
 const requests=[], pending=new Map(), stages=[];
 const context={window:{sb:{from(table){
   const q={select(){return q},eq(){return q},order(){return q},limit(){return q},maybeSingle(){return q},
     then(resolve,reject){requests.push(table);return new Promise((ok,fail)=>pending.set(table,{ok,fail})).then(resolve,reject)}
   };return q;
 }}},sbUser:{id:'account-a'},EXBANK:[],F:{},MS:[{k:'l',o:[]}],X:{},mo:(id)=>({id})};
 vm.createContext(context);vm.runInContext(queries,context);
 return {context,requests,pending,stages,stage:(key,done)=>stages.push([key,done])};
}
const account=['profiles','user_goals','workout_sessions','workout_exercises','nutrition_logs','body_measurements','user_settings','daily_stats'];
const library=['exercise_library','food_library','meal_library'];
test('all eight account reads start before any response arrives, with actual progress', async()=>{
 const {context,requests,pending,stages,stage}=setup();
 const result=context.fetchRemote(stage);await tick();
 assert.deepEqual(requests,account);
 assert.deepEqual(stages,[['account',1]]);
 pending.get('daily_stats').ok({data:[{steps:20}]});await tick();assert.deepEqual(stages.at(-1),['account',2]);
 for(const name of account.filter(x=>x!=='daily_stats'))pending.get(name).ok({data:name==='profiles'?{id:'account-a'}:[]});
 const remote=await result;assert.equal(remote.profile.id,'account-a');assert.equal(remote.daily[0].steps,20);
 assert.deepEqual(stages.map(s=>s[1]),[1,2,3,4,5,6,7,8,9]);
});
test('required read error rejects the whole snapshot and stops delayed progress',async()=>{
 const {context,pending,stages,stage}=setup();const result=context.fetchRemote(stage);await tick();
 pending.get('profiles').ok({error:{message:'offline'}});await assert.rejects(result,error=>error.message==="offline");
 const length=stages.length;for(const name of account.filter(x=>x!=='profiles'))pending.get(name).ok({data:[]});await tick();
 assert.equal(stages.length,length);
});
test('optional missing tables still produce safe empty values',async()=>{
 const {context,pending}=setup();const result=context.fetchRemote();await tick();
 for(const name of account)pending.get(name).ok(name==='user_settings'||name==='daily_stats'?{error:{code:'PGRST205'}}:{data:[]});
 const remote=await result;assert.equal(remote.settingsMissing,true);assert.equal(remote.dailyMissing,true);assert.equal(remote.daily.length,0);
});
test('all three libraries load together and foods are applied before dependent recipes',async()=>{
 const {context,requests,pending,stage,stages}=setup();const result=context.loadLibraries(stage);await tick();
 assert.deepEqual(requests,library);
 pending.get('meal_library').ok({data:[{id:'recipe',slot:'l',protein_id:'a',carb_id:'b'}]});
 pending.get('exercise_library').ok({data:[{id:'bench'}]});
 pending.get('food_library').ok({data:[{id:'a',name:'A'},{id:'b',name:'B'}]});
 await result;assert.equal(context.MS[0].o[0].id,'recipe');assert.equal(context.EXBANK[0].id,'bench');
 assert.deepEqual(stages.map(s=>s[1]),[10,11,12,13]);
});
test('one rejected optional library does not block successful libraries',async()=>{
 const {context,pending}=setup();const result=context.loadLibraries();await tick();
 pending.get('exercise_library').fail(new Error('unavailable'));pending.get('food_library').ok({data:[{id:'a',name:'A'},{id:'b',name:'B'}]});
 pending.get('meal_library').ok({data:[{id:'recipe',slot:'l',protein_id:'a',carb_id:'b'}]});await result;
 assert.equal(context.MS[0].o[0].id,'recipe');
});
test('small animated WebP is preferred and precached; original GIF remains as fallback',()=>{
 assert.match(html,/<source type="image\/webp" srcset="icons\/GoFitLoadingSequence.webp">/);
 assert.match(html,/src="icons\/GoFitLoadingSequence.gif\?v=90"/);
 assert.match(worker,/"icons\/GoFitLoadingSequence.webp"/);
 assert.ok(statSync(new URL('../icons/GoFitLoadingSequence.webp',import.meta.url)).size<statSync(new URL('../icons/GoFitLoadingSequence.gif',import.meta.url)).size/2);
});
