import {sampleState,emptyState,validateState,applyCommand,uid} from './core.js?v=1';
import {config} from '../config.js?v=1';
const LOCAL='toys-local-inventory-v1';
export function createStore({receive,status}){
 let state,cloud=null,stop=null,mode='local',busy=false,generation=0;
 const readLocal=()=>{const saved=localStorage.getItem(LOCAL);if(!saved)return null;const value=validateState(JSON.parse(saved));if(value.settings.childName==='Beary'){value.settings.childName='Miri';localStorage.setItem(LOCAL,JSON.stringify(value));}return value;};
 function emit(value){state=validateState(value);receive(state);}
 function local(){generation++;stop?.();stop=null;cloud=null;mode='local';let value;try{value=readLocal();if(!value){value=sampleState();localStorage.setItem(LOCAL,JSON.stringify(value));}}catch(error){status('Local data could not be opened. Export or recover it before replacing it.','error');throw error;}emit(value);status(value.toys.some(t=>t.sample)?'Sample inventory · This device':'Local inventory · This device');}
 async function sdk(){
  if(!config.firebase?.projectId)throw Error('Firebase is not configured yet. The local inventory works now; see Firebase setup in the menu.');
  const [apps,auth,db]=await Promise.all([import('https://www.gstatic.com/firebasejs/13.3.0/firebase-app.js'),import('https://www.gstatic.com/firebasejs/13.3.0/firebase-auth.js'),import('https://www.gstatic.com/firebasejs/13.3.0/firebase-firestore.js')]);
  const app=apps.getApps().find(a=>a.name==='toys')||apps.initializeApp(config.firebase,'toys'),session=auth.getAuth(app);await auth.setPersistence(session,auth.browserLocalPersistence);await session.authStateReady();const user=session.currentUser||(await auth.signInAnonymously(session)).user;return {db:db.getFirestore(app),api:db,user};
 }
 const pointer=()=> 'toys-cloud-pointer-'+config.firebase?.projectId;
 function remember(c){localStorage.setItem(pointer(),JSON.stringify({spaceId:c.spaceId,uid:c.user.uid}));}
 function cacheKey(c){return JSON.stringify(['toys-cloud-cache',config.firebase.projectId,c.user.uid,c.spaceId]);}
 async function bind(c){
  const run=++generation;stop?.();cloud=c;mode='cloud';remember(c);const {api,db,spaceId}=c;
  try{const cached=localStorage.getItem(cacheKey(c));if(cached)emit(JSON.parse(cached));else emit(emptyState());}catch{emit(emptyState());}
  status('Connecting shared inventory…');
  stop=api.onSnapshot(api.doc(db,'toySpaces',spaceId,'data','state'),{includeMetadataChanges:true},snapshot=>{if(run!==generation)return;try{if(!snapshot.exists()){if(snapshot.metadata.fromCache){status('Shared inventory · Cached');return;}throw Error('The shared inventory is missing. Use a backup to recover it.');}const value=validateState(JSON.parse(snapshot.data().payload));emit(value);try{localStorage.setItem(cacheKey(c),JSON.stringify(value));}catch{}status(snapshot.metadata.fromCache?'Shared inventory · Cached':'Shared inventory · Synced');}catch(error){status(error.message,'error');}},error=>{if(run===generation)status(error.code==='permission-denied'?'Access denied. Check the published Toys rules or ask the other device for a new invitation.':error.message,'error');});
 }
 window.addEventListener('storage',event=>{if(mode==='local'&&event.key===LOCAL){try{const value=readLocal();if(value)emit(value);}catch(error){status(error.message,'error');}}});
 return {
  start:async()=>{if(!config.firebase?.projectId){local();return;}const params=new URLSearchParams(location.hash.slice(1));if(params.get('space')&&params.get('invite')){local();status('Opening household invitation…');return;}try{const saved=JSON.parse(localStorage.getItem(pointer())||'null');if(saved){status('Opening shared inventory…');const c=await sdk();if(saved.uid===c.user.uid){await bind({...c,spaceId:saved.spaceId});return;}}local();}catch(error){local();status(error.message,'error');}},
  state:()=>state,mode:()=>mode,isBusy:()=>busy,configured:()=>!!config.firebase?.projectId,
  async write(command){
   if(busy)throw Error('One change is still saving. Please try again.');busy=true;const run=generation,c=cloud,expected=state.revision;
   try{
    if(mode==='local'){
     const save=async()=>{const value=applyCommand(readLocal()||state,command);localStorage.setItem(LOCAL,JSON.stringify(value));if(run===generation)emit(value);};
     if(navigator.locks)await navigator.locks.request('toys-local-inventory',save);else await save();status(state.toys.some(t=>t.sample)?'Sample inventory · This device':'Local inventory · This device');
    }else{
     if(!navigator.onLine)throw Error('Shared edits need a connection. Your form is still here. Local inventories also work offline.');
     const {api,db,spaceId}=c,ref=api.doc(db,'toySpaces',spaceId,'data','state');
     const next=await api.runTransaction(db,async tx=>{const snapshot=await tx.get(ref);if(!snapshot.exists())throw Error('Shared inventory not found.');const current=validateState(JSON.parse(snapshot.data().payload));if(current.receipts.includes(command.id))return current;if(current.revision!==expected)throw Error('The shared inventory changed on another device. Review the latest version, then try again.');const value=applyCommand(current,command);tx.update(ref,{payload:JSON.stringify(value),revision:value.revision,updatedAt:api.serverTimestamp()});return value;});if(run===generation)emit(next);
    }
   }finally{busy=false;}
  },
  async replace(value){if(mode!=='local')throw Error('Restore backups into a local inventory first.');if(busy)throw Error('Wait for the current save.');value=validateState(value);localStorage.setItem(LOCAL,JSON.stringify(value));emit(value);status('Restored locally · This device');},
  async createShared(copyCurrent){if(busy)throw Error('Wait for the current save.');const c=await sdk(),spaceId=uid(),value=copyCurrent?validateState(state):emptyState(),batch=c.api.writeBatch(c.db);batch.set(c.api.doc(c.db,'toySpaces',spaceId),{ownerUid:c.user.uid,members:[c.user.uid],title:'Our toys',joinToken:'',createdAt:c.api.serverTimestamp()});batch.set(c.api.doc(c.db,'toySpaces',spaceId,'data','state'),{payload:JSON.stringify(value),revision:value.revision,updatedAt:c.api.serverTimestamp()});await batch.commit();await bind({...c,spaceId});},
  async invite(){if(!cloud)throw Error('Create a shared inventory first.');const {api,db,spaceId}=cloud,token=uid().replaceAll('-','')+uid().replaceAll('-','');await api.setDoc(api.doc(db,'toyInvites',token),{spaceId,expiresAt:api.Timestamp.fromMillis(Date.now()+7*86400000),createdBy:cloud.user.uid});const url=new URL(location.href);url.hash=new URLSearchParams({space:spaceId,invite:token}).toString();return url.href;},
  async join(url){const link=new URL(url),params=new URLSearchParams(link.hash.slice(1)),spaceId=params.get('space'),token=params.get('invite');if(!/^[a-f0-9-]{36}$/.test(spaceId||'')||!/^[a-f0-9]{64}$/.test(token||''))throw Error('Paste the complete household invitation link.');const c=await sdk(),{api,db,user}=c;
   const invitation=await api.getDoc(api.doc(db,'toyInvites',token));if(!invitation.exists()||invitation.data().spaceId!==spaceId||invitation.data().expiresAt.toMillis()<Date.now())throw Error('This invitation has expired or was revoked. Ask for a new link.');
   const ref=api.doc(db,'toySpaces',spaceId);
   // The invitation authorizes a narrowly scoped update; parent reads remain member-only.
   try{await api.updateDoc(ref,{members:api.arrayUnion(user.uid),joinToken:token});}catch(error){throw Error('Could not join. Check the invitation and published Toys rules. '+error.code);}
   history.replaceState(null,'',location.pathname+location.search);await bind({...c,spaceId});
  },
  useLocal(){if(busy)throw Error('Wait for the current save.');if(config.firebase?.projectId)localStorage.removeItem(pointer());local();},
  async revoke(url){if(!cloud)throw Error('Open a shared inventory first.');const token=new URLSearchParams(new URL(url).hash.slice(1)).get('invite');if(token)await cloud.api.deleteDoc(cloud.api.doc(cloud.db,'toyInvites',token));}
 };
}
