// Keep the standing lower-body setup and fixed head from the dumbbell raise.
// Use independent straight arm chains, neutral grips and vertical displacement.
import {LATERAL_RAISE_ANATOMY as standing} from './anatomy-lateral-raise.js';
import {UARM,FARM,ELB,WRI,HAND,BAR,add,mul} from '../viewer/anatomy-engine.js';
function pose(u){
  const p=standing.pose(0);
  p.shrug=u;
  let i=0;
  for(const side of [1,-1]){
    const k=p.findIndex(o=>o.d===UARM&&o.A[0]*side>0);
    const S=add(p[k].A,[0,4.65*u,0]);
    const a=[side*.104,-Math.sqrt(1-.104**2),0];
    const b=[side*.054,-Math.sqrt(1-.054**2-.055**2),.055];
    const E=add(S,mul(a,30)),W=add(E,mul(b,26)),G=add(W,mul(b,4.5));
    const offset=(point,y)=>add(point,[0,y,0]);
    const at=z=>add(G,[0,0,z]);
    const parts=[[UARM,S,E],[FARM,E,W],[ELB,offset(E,-4.2),offset(E,4.2)],
      [WRI,add(W,mul(b,-3)),add(W,mul(b,3))],[HAND,W,add(W,mul(b,9))],
      [BAR,at(-7),at(7)],[p[k+6].d,at(7),at(13)],[p[k+7].d,at(-13),at(-7)]];
    parts.forEach(([d,A,B],j)=>{if(p[k+j].d!==d)throw Error('Unexpected dumbbell layout');Object.assign(p[k+j],{A,B})});
    p.E[i]=E;p.grips[i++]=G;
  }
  return p;
}
export const SHRUG_ANATOMY={
  ...standing,label:'3D dumbbell shrug',pose,
  path:[0,1].map(i=>[pose(0).grips[i],pose(1).grips[i]]),
  role:{utrap:0,fore:1},group:{utrap:['utrap'],fore:['fore']},
  muscles:[['utrap','Upper traps',0],['fore','Forearms',1]],
  phases:['Set','Lift','Hold','Lower'],
  cues:['Hold the dumbbells at your sides with palms facing in.',
    'Lift both shoulders toward your ears. Keep your head still and arms long.',
    'Pause at the top without rolling your shoulders.',
    'Lower the shoulders under control. Keep your feet planted.'],
  yaw:68,pitch:5,views:{three:54},view:{tg:[0,92,0],span:199}
};
