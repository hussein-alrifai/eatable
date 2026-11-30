import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../assets/append-to-styles-v37.css',import.meta.url),'utf8');
function extract(start,end){const i=src.indexOf(start);assert.ok(i>=0,start);const j=src.indexOf(end,i+start.length);assert.ok(j>i,end);return src.slice(i,j).trim();}
const memberFunc=extract('function homeJoin(){','function homeFoodImage(');
const words={en:{title:'Keep your favorite recipes together.',description:'Save recipes, organize collections and share your own.',create:'Create account',signin:'Sign in'},it:{title:'Le tue ricette preferite, tutte insieme.',description:'Salva le ricette, crea raccolte e condividi le tue.',create:'Crea un account',signin:'Accedi'}};
function membership(user,language='en',configured=true){
 const c={state:{user},isCloudConfigured:configured,esc:x=>x,hj:key=>words[language][key],path:route=>`/${language}/${route}`};
 vm.runInNewContext(memberFunc,c);
 return vm.runInNewContext('homeJoin()',c);
}
assert.equal(membership({id:'abc'}),'');
assert.equal(membership(null,'en',false),'');
for(const lang of ['en','it']){
 const html=membership(null,lang);
 assert.ok(html.includes(`/${lang}/account?mode=signup`));
 assert.ok(html.includes(`/${lang}/account"`));
 assert.ok(html.includes(words[lang].title));
 assert.ok(html.includes(words[lang].description));
 assert.ok(html.includes('v37-member-band'));
 assert.ok(html.includes('data-link'));
 assert.ok(!/[✦🛒🥗🧆🫓]/u.test(html));
}
const home=extract('function home(){','function pageHero(');
assert.ok(home.includes('${homeJoin()}'));
assert.ok(home.indexOf('</section>${homeJoin()}')>=0,'join should appear after, not inside, hero section');
assert.ok(!home.includes('v36-join'));
assert.ok(!home.includes('🥗')&&!home.includes('🧆')&&!home.includes('🫓'));
assert.ok(home.includes('v37-heritage-art'));
assert.ok(home.includes('v37-cuisine-tile'));
assert.ok(home.includes('card(r,null,true)'));
assert.ok(home.includes('${heroInput()}'));
const header=extract('function header(active){','function footer(){');
for(const x of ['🛒','✦','♧'])assert.ok(!header.includes(x));
assert.ok(header.includes('v37-nav-create'));
assert.ok(header.includes('v37-mobile-panel'));
assert.ok(header.includes('v37-menu-lines'));
assert.ok(src.includes("authView:(['signup','reset'].includes(new URLSearchParams(location.search).get('mode'))"),'auth route unaffected');
assert.ok(src.includes('restoreCommunityForm(pendingCommunityForm)'),'v35 draft protection intact');
assert.ok(src.includes('shoppingLinesFromSelection'),'v34 recipe-detail support intact');
assert.ok(src.includes("class=\"${active==='home'?'v37-home':''}\""),'CSS limited to homepage');
assert.ok(css.includes('@media (max-width:680px)'));
assert.ok(css.includes('v37-member-inner'));
assert.ok(css.includes('v37-heritage-frame'));
assert.ok(!/\.v36-join/.test(css));
console.log('PASS 27 v37 assertions: EN/IT, guest/member, navigation, homepage hierarchy, subdued visual design, v34/v35 regressions.');
