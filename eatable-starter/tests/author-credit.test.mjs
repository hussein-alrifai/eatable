import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeAuthorPreference,authorCreditText} from '../src/community-author.js';
import {collectDraft,applyDraft,saveCommunityDraft,loadCommunityDraft,draftStorageKey} from '../src/community-drafts.js';

const app=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const discovery=readFileSync(new URL('../src/discovery.js',import.meta.url),'utf8');
const sql=readFileSync(new URL('../sql/17_community_author_credit.sql',import.meta.url),'utf8');

test('opt-out is the default, with no public name',()=>{
  assert.deepEqual(normalizeAuthorPreference(false,'Person name'),{show_author_credit:false,author_credit_name:null});
  assert.equal(authorCreditText({author_credit_name:null},'en'),'Shared by an Eatable member');
  assert.equal(authorCreditText({author_credit_name:null},'it'),'Condivisa da un membro di Eatable');
});
test('explicit opt-in uses chosen name, not account id/email',()=>{
  assert.deepEqual(normalizeAuthorPreference(true,'  Mina    Hassan  '),{show_author_credit:true,author_credit_name:'Mina Hassan'});
  assert.equal(authorCreditText({author_credit_name:'Mina Hassan',author_id:'secret',email:'private'},'en'),'Added by Mina Hassan');
  assert.equal(authorCreditText({author_credit_name:'Mina Hassan'},'it'),'Ricetta di Mina Hassan');
});
test('invalid public credits are refused',()=>{
  for(const name of ['', ' ', 'x'.repeat(81),'<script>'])assert.throws(()=>normalizeAuthorPreference(true,name));
});
test('submission form, publishing, admin and detail views are all connected',()=>{
  assert.match(app,/name="show_author_credit"/);
  assert.match(app,/name="author_credit_name"/);
  assert.match(app,/normalizeAuthorPreference\(fd\.get\('show_author_credit'\)/);
  assert.match(app,/isCommunity\?communityByline\(r\)/);
  assert.match(app,/communityByline\(r\)/);
  assert.match(discovery,/author_credit_name:typeof r\.author_credit_name/);
  assert.match(app,/syncCommunityCreditControls\(form\)/);
});
test('draft checkbox and credited name survive collection / restoration',()=>{
  const fields={show_author_credit:{type:'checkbox',checked:true},author_credit_name:{type:'text',value:'Mina Hassan'},title_en:{type:'text',value:'Recipe'}};
  const form={elements:{namedItem(n){return fields[n]||null}}};
  const initial=collectDraft(form);
  assert.equal(initial.show_author_credit,true);
  assert.equal(initial.author_credit_name,'Mina Hassan');
  const k=draftStorageKey('member-123');
  const bag=new Map();const storage={setItem:(k,v)=>bag.set(k,v),getItem:k=>bag.get(k),removeItem:k=>bag.delete(k)};
  saveCommunityDraft(storage,k,initial);
  fields.show_author_credit.checked=false;fields.author_credit_name.value='';
  applyDraft(form,loadCommunityDraft(storage,k));
  assert.equal(fields.show_author_credit.checked,true);
  assert.equal(fields.author_credit_name.value,'Mina Hassan');
});
test('SQL adds privacy-safe public field and sync after existing review trigger',()=>{
  assert.match(sql,/ALTER TABLE public\.recipe_submissions/);
  assert.match(sql,/ALTER TABLE public\.community_recipes/);
  assert.match(sql,/ADD COLUMN IF NOT EXISTS show_author_credit boolean NOT NULL DEFAULT false/);
  assert.match(sql,/NEW\.show_author_credit THEN btrim\(NEW\.author_credit_name\)/);
  assert.match(sql,/CREATE TRIGGER zz_eatable_author_credit_after_review/);
  assert.doesNotMatch(sql,/ALTER TABLE public\.community_recipes\s+ADD COLUMN IF NOT EXISTS (?:author_id|email)/);
});

test('approved contributors can retract their credit through an ownership-checked RPC',()=>{
 assert.match(sql,/CREATE OR REPLACE FUNCTION public\.eatable_hide_my_author_credit/);
 assert.match(sql,/author_id = \(SELECT auth\.uid\(\)\)/);
 assert.match(sql,/GRANT EXECUTE ON FUNCTION public\.eatable_hide_my_author_credit\(uuid\) TO authenticated/);
 assert.match(app,/data-action=\"community-hide-credit\"/);
});
