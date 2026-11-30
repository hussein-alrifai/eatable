import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');

test('rerenders snapshot and restore the form around replacing HTML',()=>{
 assert.match(src,/function render\(\)\{const pendingCommunityForm=snapshotCommunityForm\(\)/);
 assert.match(src,/app\.innerHTML=html;restoreCommunityForm\(pendingCommunityForm\)/);
});
test('typed changes, select changes and browser reload save drafts',()=>{
 assert.match(src,/input\.closest\('#community-form'\)\)saveVisibleCommunityDraft/);
 assert.match(src,/event\.target\.closest\('#community-form'\)\)saveVisibleCommunityDraft/);
 assert.match(src,/addEventListener\('beforeunload'/);
});
test('post-submission draft clearing happens AFTER confirmed backend success',()=>{
 const p=src.indexOf('if(event.target.id===\'community-form\')');
 const end=src.indexOf("if(event.target.id==='eatable-auth-form')",p);
 const block=src.slice(p,end);
 assert.ok(p>0&&end>p);
 const success=block.indexOf('committed=true;');
 const remove=block.indexOf('removeCommunityDraft(');
 assert.ok(success>=0&&remove>success);
 assert.match(block,/if\(error\)throw error;/);
});
test('no photo content is stored in browser drafts',()=>{
 const helper=readFileSync(new URL('../src/community-drafts.js',import.meta.url),'utf8');
 assert.ok(!helper.match(/['"]photo['"]\s*,/));
 assert.match(src,/snapshot\.photo/);
});
