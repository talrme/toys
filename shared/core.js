export const locations=['living','bedroom','closet','storage'];
export const roomIds=['living','bedroom'];
export const categories=['Building','Pretend play','Puzzles & games','Art & making','Music','Movement'];
export const defaults={childName:'Beary',targets:{living:5,bedroom:3},categoryTarget:4,swapCount:2,reviewDays:14,restDays:7,protectLoved:true,includeStorage:false,locations:{living:'Living room',bedroom:'Bedroom',closet:'Closet',storage:'Storage'},categories:[...categories]};
export const labels=['Not into it','Liked it','Loved it'];
export const uid=()=>globalThis.crypto.randomUUID();
export const isOut=toy=>roomIds.includes(toy.location)&&!toy.archived;
export const latest=toy=>[...toy.ratings].sort((a,b)=>b.at-a.at).find(r=>r.score!==null)||null;
export const daysSince=(at,now=Date.now())=>Math.max(0,Math.floor((now-at)/86400000));
const copy=value=>structuredClone(value);
const bounded=(value,min,max)=>Number.isInteger(Number(value))&&Number(value)>=min&&Number(value)<=max;
const str=(value,max)=>typeof value==='string'&&value.trim().length>0&&value.length<=max;
const recordId=(value,max=80)=>typeof value==='string'&&value.length<=max&&/^[A-Za-z0-9_-]+$/.test(value);
export function emptyState(){return {version:1,revision:0,toys:[],settings:copy(defaults),events:[],lastReview:null,receipts:[]};}
export function validateState(value){
 if(!value||value.version!==1||!Number.isInteger(value.revision)||value.revision<0||!Array.isArray(value.toys)||value.toys.length>300||!Array.isArray(value.events)||value.events.length>1000||!Array.isArray(value.receipts)||value.receipts.length>100)throw Error('This is not a valid Toys backup.');
 const s=value.settings;
 if(!s||!str(s.childName,50)||!s.targets||roomIds.some(id=>!bounded(s.targets[id],0,30))||!bounded(s.categoryTarget,1,20)||!bounded(s.swapCount,1,10)||!bounded(s.reviewDays,1,90)||!bounded(s.restDays,0,90)||typeof s.protectLoved!=='boolean'||typeof s.includeStorage!=='boolean'||!Array.isArray(s.categories)||!s.categories.length||s.categories.length>30||s.categories.some(c=>!str(c,50))||locations.some(id=>!str(s.locations?.[id],50)))throw Error('Check the rotation settings.');
 const ids=new Set();for(const t of value.toys){
  if(!recordId(t.id)||ids.has(t.id)||!str(t.name,120)||!str(t.category,50)||!locations.includes(t.location)||!Number.isInteger(t.picture)||t.picture<0||t.picture>11||typeof t.pinned!=='boolean'||typeof t.archived!=='boolean'||t.sample!==undefined&&typeof t.sample!=='boolean'||!Number.isInteger(t.rev)||t.rev<1||!Array.isArray(t.ratings)||t.ratings.length>300||!Number.isFinite(t.addedAt)||!Number.isFinite(t.updatedAt)||![null,undefined].includes(t.lastOutAt)&&!Number.isFinite(t.lastOutAt)||![null,undefined].includes(t.lastStoredAt)&&!Number.isFinite(t.lastStoredAt))throw Error('Check the toy names, locations and ratings.');
  if(t.photoURL&&(!/^https:\/\//i.test(t.photoURL)||t.photoURL.length>1000))throw Error('Photo links must use https://.');
  if(t.ratings.some(r=>!recordId(r.id)||![null,1,2,3].includes(r.score)||!Number.isFinite(r.at)||typeof r.reason!=='string'||r.reason.length>200))throw Error('A rating in this file is not valid.');ids.add(t.id);
 }
 if(value.events.some(e=>!recordId(e.id,180)||!recordId(e.toyId)||!str(e.name,120)||!locations.includes(e.from)||!locations.includes(e.to)||!Number.isFinite(e.at))||value.receipts.some(id=>!recordId(id))||value.lastReview!==null&&!Number.isFinite(value.lastReview))throw Error('The inventory history is not valid.');
 if(new TextEncoder().encode(JSON.stringify(value)).length>750000)throw Error("This inventory exceeds this version's size limit. Keep a backup and ask for a larger-inventory upgrade.");return copy(value);
}
export function sampleState(now=Date.now()){
 const state=emptyState(),items=[['Wooden blocks','Building','living',0,3,18],['Doctor kit','Pretend play','living',2,2,16],['Shape puzzle','Puzzles & games','living',3,1,20],['Magnetic tiles','Building','living',6,3,8],['Watercolors','Art & making','bedroom',4,2,12],['Doll & cradle','Pretend play','bedroom',10,3,17],['Wooden trains','Building','closet',1,3,38],['Play food','Pretend play','closet',5,2,29],['Xylophone','Music','closet',7,null,35],['Little cars','Pretend play','closet',8,2,22],['Playdough set','Art & making','closet',9,3,31],['Stacking rings','Building','storage',11,1,55]];
 state.toys=items.map(([name,category,location,picture,score,days],index)=>{const at=now-days*86400000;return {id:'sample-'+index,name,category,location,picture,photoURL:'',pinned:index===0,archived:false,rev:1,sample:true,addedAt:at-60*86400000,updatedAt:at,lastOutAt:at,lastStoredAt:isOut({location,archived:false})?null:at,ratings:score===null?[]:[{id:'sample-old-'+index,score:score===3?2:score,reason:'',at:at-30*86400000},{id:'sample-rating-'+index,score,reason:score===1?'Not interested right now':'',at}]};});
 state.lastReview=now-16*86400000;return state;
}
export function stats(state){const out=state.toys.filter(isOut);return {out:out.length,total:roomIds.reduce((sum,id)=>sum+state.settings.targets[id],0),categories:new Set(out.map(t=>t.category)).size,stored:state.toys.filter(t=>!t.archived&&!isOut(t)).length};}
export function applyCommand(original,command){
 if(original.receipts.includes(command.id))return copy(original);
 const state=copy(original),at=command.at??Date.now(),p=command.payload||{};
 const find=id=>{const toy=state.toys.find(t=>t.id===id);if(!toy)throw Error('That toy no longer exists.');return toy;};
 const event=(toy,from,to)=>{if(from===to)return;state.events.unshift({id:command.id+'-'+toy.id,toyId:toy.id,name:toy.name,from,to,at});if(roomIds.includes(to))toy.lastOutAt=at;else toy.lastStoredAt=at;};
 if(command.type==='toy'){
  const old=state.toys.find(t=>t.id===p.id);if(old&&p.expectedRev!==old.rev)throw Error('This toy changed. Reopen it before saving.');
  if(old){const from=old.location;Object.assign(old,{name:p.name.trim(),category:p.category,location:p.location,picture:p.picture,photoURL:p.photoURL||'',pinned:!!p.pinned,updatedAt:at,rev:old.rev+1});event(old,from,old.location);}
  else state.toys.push({id:p.id||command.id,name:p.name.trim(),category:p.category,location:p.location,picture:p.picture,photoURL:p.photoURL||'',pinned:!!p.pinned,archived:false,sample:false,rev:1,addedAt:at,updatedAt:at,lastOutAt:roomIds.includes(p.location)?at:null,lastStoredAt:roomIds.includes(p.location)?null:at,ratings:[]});
 }else if(command.type==='rate'){
  const toy=find(p.id);if(toy.archived)throw Error('Restore this toy before rating it.');toy.ratings.push({id:command.id,score:p.score,reason:p.reason||'',at});toy.rev++;toy.updatedAt=at;
 }else if(command.type==='removeRating'){
  const toy=find(p.id);toy.ratings=toy.ratings.filter(r=>r.id!==p.ratingId);toy.rev++;toy.updatedAt=at;
 }else if(command.type==='archive'){
  const toy=find(p.id);toy.archived=!!p.archived;toy.rev++;toy.updatedAt=at;
 }else if(command.type==='pin'){
  const toy=find(p.id);toy.pinned=!!p.pinned;toy.rev++;toy.updatedAt=at;
 }else if(command.type==='settings'){
  state.settings={...state.settings,...p,targets:{...state.settings.targets,...p.targets},locations:{...state.settings.locations,...p.locations}};
  state.settings.categories=[...new Set([...state.settings.categories,...state.toys.filter(t=>!t.archived).map(t=>t.category)])];
 }else if(command.type==='review'){
  const used=new Set();for(const move of p.moves||[]){const toy=find(move.id);if(used.has(toy.id)||toy.rev!==move.expectedRev||toy.location!==move.from||toy.archived)throw Error('A toy in this review changed. Generate a fresh review.');if(toy.pinned&&roomIds.includes(toy.location)&&!roomIds.includes(move.to))throw Error('A keep-out toy cannot be put away by a suggested rotation.');used.add(toy.id);event(toy,toy.location,move.to);toy.location=move.to;toy.rev++;toy.updatedAt=at;}state.lastReview=at;
 }else if(command.type==='removeSamples'){
  const removed=new Set(state.toys.filter(t=>t.sample).map(t=>t.id));state.toys=state.toys.filter(t=>!t.sample);state.events=state.events.filter(e=>!removed.has(e.toyId));
 }else throw Error('Unknown action.');
 state.events=state.events.slice(0,1000);state.revision++;state.receipts=[...state.receipts,command.id].slice(-100);return validateState(state);
}
export function suggest(state,now=Date.now()){
 const s=state.settings,working=copy(state.toys.filter(t=>!t.archived)),plan=[];let swaps=0;
 const rested=t=>!t.lastStoredAt||daysSince(t.lastStoredAt,now)>=s.restDays;
 const candidates=()=>working.filter(t=>!isOut(t)&&!plan.some(p=>p.out===t.id||p.incoming===t.id)&&(s.includeStorage||t.location!=='storage')&&rested(t));
 const choose=(room,out)=>{
  const present=new Set(working.filter(t=>isOut(t)&&t.id!==out?.id).map(t=>t.category));
  const score=t=>daysSince(t.lastOutAt||t.addedAt,now)+(present.size<s.categoryTarget&&!present.has(t.category)?100:0)+(latest(t)?.score===3?12:!latest(t)?16:0)-(t.location==='storage'?15:0);
  return candidates().filter(t=>t.id!==out?.id).sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name))[0];
 };
 for(const room of roomIds){
  let count=working.filter(t=>t.location===room).length;
  while(count<s.targets[room]){const incoming=choose(room);if(!incoming)break;const from=incoming.location;incoming.location=room;plan.push({room,out:null,incoming:incoming.id,from,reason:'Fills an open space'});count++;}
  const outgoing=working.filter(t=>t.location===room&&!t.pinned&&!plan.some(p=>p.incoming===t.id)&&(!s.protectLoved||latest(t)?.score!==3)).sort((a,b)=>(latest(a)?.score||0)-(latest(b)?.score||0)||(a.lastOutAt||0)-(b.lastOutAt||0));
  for(const out of outgoing){
   if(count>s.targets[room]){out.location='closet';plan.push({room,out:out.id,incoming:null,reason:'Makes room within your target'});count--;continue;}
   if(swaps>=s.swapCount)break;const incoming=choose(room,out);if(!incoming)break;
   const from=incoming.location,missing=!working.some(t=>isOut(t)&&t.category===incoming.category&&t.id!==out.id);out.location='closet';out.lastStoredAt=now;incoming.location=room;
   plan.push({room,out:out.id,incoming:incoming.id,from,reason:missing?'Adds '+incoming.category.toLowerCase():latest(incoming)?.score===3?'Loved last time':'Has had a good rest'});swaps++;
  }
 }
 return plan;
}
export function planMoves(state,pairs){
 const moves=[],used=new Set();for(const pair of pairs){for(const [id,to]of [[pair.out,'closet'],[pair.incoming,pair.room]]){if(!id)continue;if(used.has(id))throw Error('A toy appears twice. Choose a different replacement.');const toy=state.toys.find(t=>t.id===id);if(!toy)throw Error('A toy is missing.');used.add(id);moves.push({id,from:toy.location,to,expectedRev:toy.rev});}}return moves;
}
export function calendarFile(state,url,now=Date.now()){
 const at=new Date((state.lastReview||now)+state.settings.reviewDays*86400000);at.setHours(10,0,0,0);if(at.getTime()<=now){at.setTime(now);at.setDate(at.getDate()+1);at.setHours(10,0,0,0);}
 const stamp=date=>date.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const clean=new URL(url);clean.hash='';clean.search='';
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Toys//Toy review//EN','BEGIN:VEVENT','UID:toy-review-'+new URL(url).hostname+'@toys','DTSTAMP:'+stamp(new Date(now)),'DTSTART:'+stamp(at),'DURATION:PT10M','RRULE:FREQ=DAILY;INTERVAL='+state.settings.reviewDays,'SUMMARY:Review the toys','DESCRIPTION:Keep favorites. Swap only what needs a change.','URL:'+clean.href,'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Review the toys','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
