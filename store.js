// Saves the list on this device. It offers the few database calls that index.html uses
// (doc, collection, get-by-snapshot, set, update, delete, add), so a synced store can replace this file.
window.packingStore={async open(){
  const KEY='packing-data',subs=new Set;
  const read=()=>JSON.parse(localStorage.getItem(KEY)||'null');
  let data=read();
  if(!data){
    const r=await fetch('seed.json');if(!r.ok)throw new Error('seed '+r.status);
    const seed=await r.json();
    data={'trip/current':{mode:'fly',packed:{}}};let b=0,n=0;
    for(const[id,[name,list]]of Object.entries(seed.bags)){
      data['bags/'+id]={name,order:++b};
      for(const item of list)data['items/i'+ ++n]={name:item,bag:id,order:n,when:seed.when[item]||'any'};
    }
    localStorage.setItem(KEY,JSON.stringify(data));
  }
  navigator.storage?.persist?.().catch(()=>{});
  const tell=()=>subs.forEach(f=>f());
  addEventListener('storage',e=>{if(e.key===KEY||e.key===null){data=read()||data;tell()}});
  // Read again before each write, so two open windows don't overwrite each other.
  const write=async change=>{const next=read()||structuredClone(data);change(next);localStorage.setItem(KEY,JSON.stringify(next));data=next;tell()};
  const isObj=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const merge=(a,b)=>{for(const k in b)if(isObj(b[k])){if(!isObj(a[k]))a[k]={};merge(a[k],b[k])}else a[k]=b[k]};
  const metadata={fromCache:false,hasPendingWrites:false};
  const snap=p=>{const v=data[p];return{id:p.split('/').pop(),exists:v!==undefined,data:()=>v&&structuredClone(v),metadata}};
  const watch=get=>next=>{const f=()=>next(get());subs.add(f);queueMicrotask(f);return()=>subs.delete(f)};
  const doc=p=>({
    set:v=>write(d=>{d[p]=structuredClone(v)}),
    update:v=>write(d=>{if(!d[p])throw new Error('missing '+p);merge(d[p],v)}),
    delete:()=>write(d=>{delete d[p]}),
    onSnapshot:watch(()=>snap(p))});
  const collection=c=>({
    add:async v=>{const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8);await doc(c+'/'+id).set(v);return id},
    onSnapshot:watch(()=>{const docs=Object.keys(data).filter(p=>p.startsWith(c+'/')).map(snap);return{docs,empty:!docs.length,metadata}})});
  return{doc,collection};
}};
