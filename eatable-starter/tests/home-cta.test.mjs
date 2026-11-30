import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const src=readFileSync(new URL('../src/app.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../assets/append-to-styles.css',import.meta.url),'utf8');
const getFunction=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start))).trim();
const homeJoinFunction=getFunction('function homeJoin(){','function card(');
assert.ok(homeJoinFunction.includes('data-link'));assert.ok(homeJoinFunction.includes('state.user||!isCloudConfigured'));
const words={
 en:{title:'Your own space at the Eatable table',description:'Save recipes you love, organize your favorites and share dishes from your kitchen.',create:'Create a free account',signin:'Sign in',existing:'Already a member?'},
 it:{title:'Il tuo posto a tavola con Eatable',description:'Salva le ricette che ami, organizza i tuoi preferiti e condividi i piatti della tua cucina.',create:'Crea un account gratuito',signin:'Accedi',existing:'Hai già un account?'}
};
function view(user,lang,configured=true){
 const ctx={state:{user},isCloudConfigured:configured,esc:(x)=>x, hj:(x)=>words[lang][x],path:(route)=>`/${lang}/${route}`,language:()=>lang};
 vm.runInNewContext(homeJoinFunction,ctx);
 return vm.runInNewContext('homeJoin()',ctx);
}
assert.equal(view({id:'123'},'en'),'', 'signed in members should not see CTA');
assert.equal(view(null,'en',false),'', 'unconfigured auth should not promise signup');
let en=view(null,'en');assert.ok(en.includes('/en/account?mode=signup'));
assert.ok(en.includes('Create a free account'));
assert.ok(en.includes('href="/en/account"'));
assert.ok(en.includes('Sign in'));
let it=view(null,'it');assert.ok(it.includes('/it/account?mode=signup'));
assert.ok(it.includes('Crea un account gratuito'));
assert.ok(it.includes('Accedi'));
assert.ok(/homeJoin\(\)/.test(getFunction('function home(){','function pageHero(')), 'homepage should render CTA');
assert.ok(src.includes("authView:(['signup','reset'].includes(new URLSearchParams(location.search).get('mode'))"),'direct mode is selected from URL');
const modeFn = getFunction('const authRouteMode=(url)=>','const dt=');
// authRouteMode is defined before 'const dt', so evaluate only its definition.
const raw=modeFn.split('\n')[0];
let ctx={location:{href:'https://cookwitheatable.com/en'},URL};vm.runInNewContext(raw,ctx);
assert.equal(vm.runInNewContext("authRouteMode('https://cookwitheatable.com/en/account?mode=signup')",ctx),'signup');
assert.equal(vm.runInNewContext("authRouteMode('https://cookwitheatable.com/it/account')",ctx),'signin');
assert.equal(vm.runInNewContext("authRouteMode('https://cookwitheatable.com/en/recipes?mode=signup')",ctx),null);
assert.ok(src.includes('if(authMode)state.authView=authMode;state.cookingStep=null;'),'internal navigation must choose auth mode');
assert.ok(src.includes('if(authMode)state.authView=authMode;state.cookingStep=null;state.menuOpen=false;render()'),'back navigation must update auth mode');
assert.ok(css.includes('@media (max-width:610px)'),'mobile styles exist');
assert.ok(css.includes('.v36-nav-join{display:none}'),'mobile header prevents overflow');
assert.ok(src.includes('snapshotCommunityForm()') && src.includes('restoreCommunityForm(pendingCommunityForm)'),'v35 draft preservation stays present');
console.log('PASS 16 checks: EN/IT, member visibility, links, direct sign-up, navigation, responsive CSS, draft-safety regressions.');
