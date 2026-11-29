import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleState} from '../shared/core.js';
import {createStore} from '../shared/store.js';

test('corrects the mistaken local default without changing toys or custom names',async()=>{
 const data=new Map();globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)};globalThis.window={addEventListener(){}};
 try{
  for(const [before,after] of [['Beary','Miri'],['Custom name','Custom name']]){
   const state=sampleState();state.settings.childName=before;data.set('toys-local-inventory-v1',JSON.stringify(state));let received;
   const store=createStore({receive:value=>received=value,status(){}});await store.start();
   assert.equal(received.settings.childName,after);assert.deepEqual(received.toys,state.toys);assert.equal(JSON.parse(data.get('toys-local-inventory-v1')).settings.childName,after);
  }
 }finally{delete globalThis.localStorage;delete globalThis.window;}
});
