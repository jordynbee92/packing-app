const {chromium}=require('playwright');const fs=require('fs');
const seed=JSON.parse(fs.readFileSync(__dirname+'/../seed.json'));
const D={};let n=0,bi=0;for(const[k,[nm,its]]of Object.entries(seed)){D['bags/'+k]={name:nm,order:++bi};for(const i of its)D['items/i'+(++n)]={name:i,bag:k,order:n,when:/Passport|Neck|Lounge/.test(i)?'fly':'any'}}
D['trip/current']={mode:'fly',packed:{}};
function mock(D){const saved=sessionStorage.getItem('D');if(saved)D=JSON.parse(saved);const L=[];window.D=()=>D;window.fail=false;const m={fromCache:false};
const doc=p=>({id:p.split('/').pop(),exists:p in D,data:()=>D[p]&&structuredClone(D[p]),metadata:m});
const q=c=>{const docs=Object.keys(D).filter(p=>p.startsWith(c+'/')).map(doc);return{docs,empty:!docs.length,metadata:m}};
const fire=()=>{sessionStorage.setItem('D',JSON.stringify(D));L.forEach(f=>f())};
const mg=(a,b)=>{for(const k in b)b[k]&&typeof b[k]=='object'?mg(a[k]??={},b[k]):a[k]=b[k]};
const w=async f=>{await new Promise(r=>setTimeout(r,30));if(window.fail)throw{code:'unavailable'};f();fire()};
const sub=g=>n=>{const f=()=>n(g());L.push(f);setTimeout(f,20)};
const ref=p=>({set:d=>w(()=>D[p]=structuredClone(d)),update:d=>w(()=>{if(!D[p])throw{code:'invalid_argument'};mg(D[p],d)}),delete:()=>w(()=>delete D[p]),onSnapshot:sub(()=>doc(p))});
window.claude={use:async()=>({doc:ref,collection:c=>({add:d=>ref(c+'/x'+Math.random().toString(36).slice(2)).set(d),onSnapshot:sub(()=>q(c))})})}}
(async()=>{const b=await chromium.launch();const pg=await b.newPage({viewport:{width:390,height:844}});
const errs=[];pg.on('pageerror',e=>errs.push(e.message));await pg.addInitScript(mock,D);
const ok=(l,c)=>{console.log(c?'ok  ':'FAIL',l);if(!c)process.exitCode=1};const sum=()=>pg.textContent('#sum');const w=()=>pg.waitForTimeout(500);
await pg.goto('file://'+require('path').resolve(__dirname,'../index.html'));await w();
ok('40 '+await sum(),(await sum())=='0 of 40 packed');
for(const t of['Work badge','Shoes','Gi','Cameras','Passport'])await pg.click(`li label:has-text("${t}")`);await w();
ok(await sum(),(await sum()).startsWith('5 of 40'));
await pg.reload();await w();ok('persist',(await sum()).startsWith('5 of 40'));
await pg.click('label:has(#m-drive)');await w();ok(await sum(),(await sum())=='4 of 37 packed, 3 flying-only left out');ok('no passport',!await pg.locator('li:has-text("Passport")').count());

await pg.click('#hide');ok('hide',!await pg.locator('li:has-text("Shoes")').count());await pg.click('#hide');
await pg.click('#clear');await w();ok('clear',(await sum()).startsWith('0 of 37')&&!Object.keys(await pg.evaluate(()=>D()['trip/current'].packed)).length);
await pg.click('#undo');await w();ok('undo',(await sum()).startsWith('4 of 37'));await pg.click('#clear');await w();
await pg.fill('#add-camera','Tripod <b>');await pg.keyboard.press('Enter');await w();ok('add',await pg.locator('li:has-text("Tripod <b>")').count()==1);
await pg.click('#edit');await pg.click('li button:has-text("Tripod")');await pg.fill('#f-name','Tripod');await pg.selectOption('#f-when','fly');await pg.selectOption('#f-bag','other');await pg.click('[value=save]');await w();
ok('edited',(await pg.textContent('.bag:nth-child(3) ul')).includes('TripodFlying only'));
await pg.click('li button:has-text("Tripod")');await pg.click('#del');await w();ok('deleted',!await pg.locator('li:has-text("Tripod")').count());await pg.click('#undo');await w();ok('undelete',await pg.locator('li:has-text("Tripod")').count()==1);
await pg.click('#newbag');await pg.fill('#f-name','Backpack');await pg.click('[value=save]');await w();ok('bag',await pg.locator('.bag').count()==4);
await pg.click('.bag:nth-child(1) .ren');await pg.click('#del');ok('guard',await pg.locator('.bag').count()==4);
await pg.click('.bag:nth-child(4) .ren');await pg.click('#del');await w();ok('bag gone',await pg.locator('.bag').count()==3);
await pg.click('#edit');await pg.evaluate(()=>window.fail=true);await pg.click('li label:has-text("Shoes")');await w();ok('stuck '+await sum(),(await sum()).includes('saved yet'));
await pg.evaluate(()=>{window.fail=false;dispatchEvent(new Event('online'))});await w();ok('recover',(await sum()).startsWith('1 of'));
await pg.setViewportSize({width:360,height:740});ok('no sideways',await pg.evaluate(()=>document.documentElement.scrollWidth<=360));
await pg.emulateMedia({colorScheme:'dark'});await pg.setViewportSize({width:1100,height:900});await pg.click('label:has(#m-fly)');await w();
ok('no page errors',!errs.length);await b.close()})()
