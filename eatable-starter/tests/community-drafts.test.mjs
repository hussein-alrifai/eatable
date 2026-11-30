import {test} from 'node:test';
import assert from 'node:assert/strict';
import {draftStorageKey,collectDraft,applyDraft,hasUserDraftContent,saveCommunityDraft,loadCommunityDraft,removeCommunityDraft} from '../src/community-drafts.js';

const mockStorage=()=>{
 const data=new Map();
 return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k),dump:()=>data};
};
const mockForm=(fields={})=>{
 const controls=new Map(Object.entries(fields).map(([name,value])=>[name,name==='remove_photo'?{type:'checkbox',checked:!!value}:{type:'text',value}]));
 return {elements:{namedItem:n=>controls.get(n)||null},controls};
};

test('account scoped: new and edit forms are independent',()=>{
 const a=draftStorageKey('member-a'),b=draftStorageKey('member-b'),edit=draftStorageKey('member-a','recipe-42');
 assert.notEqual(a,b);assert.notEqual(a,edit);
 const storage=mockStorage();
 saveCommunityDraft(storage,a,{title_en:'One'});
 assert.equal(loadCommunityDraft(storage,b),null);
 assert.equal(loadCommunityDraft(storage,edit),null);
});
test('saves and restores all recipe text fields and the remove-photo choice',()=>{
 const fields={title_en:'Kibbeh',title_it:'Kibbeh',description_en:'A family recipe',description_it:'Ricetta di famiglia',origin:'Lebanese',category:'Main dish',prep_time_minutes:'25',cook_time_minutes:'30',servings:'6',kcal_per_serving:'',ingredients:'1 cup bulgur\n200 g lamb',steps:'Mix ingredients\nBake the dish',remove_photo:true};
 const storage=mockStorage(),key=draftStorageKey('member-c');
 const form=mockForm(fields);
 const values=collectDraft(form);
 assert.deepEqual(values,fields);
 const result=saveCommunityDraft(storage,key,values,1700000000000);
 assert.equal(result.persistent,true);
 const newForm=mockForm(Object.fromEntries(Object.keys(fields).map(key=>[key,''])));
 assert.equal(applyDraft(newForm,loadCommunityDraft(storage,key)),true);
 assert.deepEqual(collectDraft(newForm),fields);
 assert.equal(loadCommunityDraft(storage,key).updatedAt,1700000000000);
});
test('empty default form does not create stale drafts',()=>{
 const storage=mockStorage(),key=draftStorageKey('member-d');
 assert.equal(hasUserDraftContent({servings:'4',category:'Main dish'}),false);
 saveCommunityDraft(storage,key,{title_en:'Mujadara'});
 saveCommunityDraft(storage,key,{servings:'4',category:'Main dish'});
 assert.equal(loadCommunityDraft(storage,key),null);
});
test('cleared after confirmed success; no cross-account exposure',()=>{
 const storage=mockStorage(),alice=draftStorageKey('alice'),bob=draftStorageKey('bob');
 saveCommunityDraft(storage,alice,{title_en:'Dish A'});
 saveCommunityDraft(storage,bob,{title_en:'Dish B'});
 removeCommunityDraft(storage,alice);
 assert.equal(loadCommunityDraft(storage,alice),null);
 assert.equal(loadCommunityDraft(storage,bob).fields.title_en,'Dish B');
});
test('failed localStorage write falls back to in-memory draft during the session',()=>{
 const blocked={getItem:()=>{throw Error('disabled')},setItem:()=>{throw Error('disabled')},removeItem:()=>{throw Error('disabled')}};
 const key=draftStorageKey('member-disabled');
 const result=saveCommunityDraft(blocked,key,{ingredients:'1 cup flour'});
 assert.equal(result.persistent,false);
 assert.equal(loadCommunityDraft(blocked,key).fields.ingredients,'1 cup flour');
 removeCommunityDraft(blocked,key);
});
test('photo input is deliberately excluded from persisted fields',()=>{
 const form=mockForm({title_en:'Soup'});
 form.controls.set('photo',{type:'file',value:'C:/private/photo.jpg'});
 assert.equal(Object.hasOwn(collectDraft(form),'photo'),false);
});
