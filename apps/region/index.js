/* global KQ_REGION_DATA */
(() => {
  'use strict';
  const {flags,labels,rates:baseline}=KQ_REGION_DATA;
  const regions={en:'us',bn:'bd',es:'es',hi:'in',ar:'sa',fr:'fr',de:'de',pt:'br',ja:'jp','zh-CN':'cn',ru:'ru'};
  const dialog=document.querySelector('#region'),trigger=document.querySelector('.region-toggle');
  if (!dialog?.showModal || !trigger) return;
  const get=s=>dialog.querySelector(s);
  const language=get('#region-language'),currency=get('#region-currency'),amount=get('#region-amount');
  const more=get('.region-more'),google=get('#region-google'),external=more.querySelector('a');
  const nativeNames=new Map();
  const names=new Intl.DisplayNames('en',{type:'language'});
  const native=code=>{
    if (!nativeNames.has(code)) {
      try { nativeNames.set(code,new Intl.DisplayNames(code,{type:'language'}).of(code)); }
      catch { nativeNames.set(code,code); }
    }
    return nativeNames.get(code);
  };
  const choices=['en',...labels.languages];
  const currencies=Object.keys(baseline.rates);
  const valid=(l,c)=>choices.includes(l)&&currencies.includes(c);
  const defaults=['en','USD'];
  const key='__Secure-kwelq-region';
  const shared=['kwelq.com','store.kwelq.com','docs.kwelq.com','support.kwelq.com'].includes(location.hostname)&&location.protocol==='https:';
  function read(){
    try{
      const value=shared?document.cookie.split(/;\s*/).find(s=>s.startsWith(key+'='))?.slice(key.length+1):localStorage.getItem(key);
      const pair=value?.split('.');
      if(pair?.length===2&&valid(...pair))return pair;
    }catch{ /* Storage may be blocked. */ }
    return defaults;
  }
  function save(l,c){
    if(!valid(l,c))return;
    const value=l==='en'&&c==='USD'?'':l+'.'+c;
    try {
      if(shared)document.cookie=key+'='+value+'; Path=/; Domain=kwelq.com; Secure; SameSite=Lax; Max-Age='+(value?15552000:0);
      else if(value)localStorage.setItem(key,value);
      else localStorage.removeItem(key);
    }catch{ /* Keep the current page usable. */ }
  }
  function flag(node,code){
    // The only markup source here is the fixed set of local, audited flag SVGs.
    node.innerHTML=flags[regions[code]];
  }
  for(const code of choices)language.add(new Option(native(code)+(code==='en'?'':' · '+names.of(code)),code));
  const moneyNames=new Intl.DisplayNames('en',{type:'currency'});
  const popular=['USD','BDT','EUR','GBP','INR','CAD','AUD','JPY','CNY','SAR','AED'];
  for(const code of new Set([...popular,...currencies])){
    if(currencies.includes(code))currency.add(new Option(code+' · '+moneyNames.of(code),code));
  }

  // Google is a separate navigation. Never forward arbitrary paths, queries, hashes or text.
  more.hidden=!more.dataset.page;
  const languages='ab ace ach af sq alz am ar hy as awa ay az ban bm ba eu btx bts bbc be bem bn bew bho bik bs br bg bua yue ca ceb ny zh-CN zh-TW cv co crh hr cs da din dv doi dov nl dz en eo et ee fj fil fi fr fr-CA fy ff gaa gl lg ka de el gn gu ht cnh ha haw he hil hi hmn hu hrx is ig ilo id ga it ja jv kn pam kk km cgg rw ktu gom ko kri ku ckb ky lo ltg la lv lij li ln lt lmo luo lb mk mai mak mg ms ms-Arab ml mt mi mr chm mni-Mtei min lus mn my nr new ne nso no nus oc or om pag pap ps fa pl pt pt-PT pt-BR pa pa-Arab qu rom ro rn ru sm sg sa gd sr st crs shn sn scn szl sd si sk sl so es su sw ss sv tg ta tt te tet th ti ts tn tr tk ak uk ur ug uz vi cy xh yi yo yua zu'.split(' ').filter(x=>x!=='en');
  function link(){
    if(more.hidden||!languages.includes(google.value))return;
    const url=new URL('https://translate.google.com/translate');
    url.search=new URLSearchParams({sl:'en',tl:google.value,u:more.dataset.page});
    external.href=url.href;
  }
  function prepareGoogle(){
    if(more.hidden)return;
    if(!google.options.length){
      const sorted=languages.map(code=>[names.of(code)||code,code]).sort(([a],[b])=>a.localeCompare(b,'en'));
      for(const [name,code] of sorted){
        const self=native(code);
        google.add(new Option(self===code||self===name?name:name+' · '+self,code));
      }
    }
    google.value=language.value==='en'?'bn':language.value;
    link();
  }
  google.addEventListener('change',link);

  let [active,unit]=read(),rates=baseline;
  let requested=false;
  async function refreshRates(){
    if(requested)return;
    requested=true;
    try {
      const r=await fetch('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json',{
        credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(5000)
      });
      if(!r.ok)return;
      const {usd,date}=await r.json();
      if(!/^\d{4}-\d\d-\d\d$/.test(date)||date<=baseline.date||usd?.usd!==1||
        !Number.isFinite(Date.parse(date))||Date.parse(date)>Date.now()+86400000)return;
      const next={};
      for(const code of currencies){
        const value=usd[code.toLowerCase()];
        if(!Number.isFinite(value)||value<=0||value>1e10)continue;
        next[code]=value;
      }
      if(!next[unit]||!next[currency.value])return;
      rates={date,rates:next};
      previewMoney();prices();
    }catch{ /* The bundled rates always show their actual date. */ }
  }
  const entries=[];
  const textNodeWalker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let node=textNodeWalker.nextNode();node;node=textNodeWalker.nextNode()){
    const parent=node.parentElement,source=node.data.trim();
    if(!source||!/[a-z]/i.test(source)||parent.closest('svg,script,style,pre,code,kbd,textarea,output,[translate=no],.brand,[contenteditable],[data-reviews],[data-editions]'))continue;
    entries.push({node,source,original:node.data});
  }
  const dialogLabels=[...dialog.querySelectorAll('h2,label[for],button,summary,a,.region-more p')].map(el=>[el,el.textContent]);
  const attributes=[...document.querySelectorAll('[aria-label],[placeholder]')].flatMap(el=>
    ['aria-label','placeholder'].filter(a=>el.hasAttribute(a)).map(a=>[el,a,el.getAttribute(a)]));
  function localize(text){
    const base=text.replace(/ ↗$/,'');
    const row=Object.hasOwn(labels.strings,base)&&labels.strings[base];
    const label=row?.[labels.languages.indexOf(active)];
    return label?label+text.slice(base.length):text;
  }
  let generation=0;
  function renderLanguage(){
    generation++;
    document.documentElement.lang=active;
    document.documentElement.dir=active==='ar'?'rtl':'ltr';
    for(const e of entries){
      if(e.last!==undefined&&e.node.data!==e.last)continue;
      e.last=e.original.replace(e.source,()=>localize(e.source));
      if(e.node.data!==e.last)e.node.data=e.last;
    }
    for(const [el,original] of dialogLabels)el.textContent=localize(original);
    for(const [el,attr,value] of attributes){
      if(Object.hasOwn(labels.strings,value))el.setAttribute(attr,localize(value));
    }
    renderTrigger();
  }
  function renderTrigger(){
    trigger.title=localize('Language & currency')+' · '+native(active)+' · '+unit;
    trigger.setAttribute('aria-label',trigger.title);
    trigger.querySelector('.region-code').textContent=unit;
    flag(trigger.querySelector('.region-flag'),active);
  }

  // Optional browser translation runs only on static copy, never on inputs or live updates.
  const device=document.createElement('button');
  device.type='button';
  device.className='region-device';
  device.textContent='Translate remaining text on this device';
  get('.region-help').after(device);
  device.addEventListener('click',async()=>{
    const selected=language.value;
    if(selected==='en'||!window.Translator)return;
    let session;
    device.disabled=true;
    try {
      const pending=window.Translator.create({sourceLanguage:'en',targetLanguage:selected});
      apply();
      const id=generation;
      session=await pending;
      const cache=new Map();
      for(const e of entries){
        if(id!==generation)return;
        if(e.last!==e.original||e.node.data!==e.last||!e.node.isConnected||
          e.node.parentElement.closest('form,select,[role=status],.finder')||/@|https?:|^Kwelq/.test(e.source))continue;
        if(!cache.has(e.source))cache.set(e.source,await session.translate(e.source));
        if(id!==generation)return;
        if(e.node.data===e.last){
          e.last=e.original.replace(e.source,()=>cache.get(e.source));
          e.node.data=e.last;
        }
      }
    }catch{
      if(active===selected){
        if(!dialog.open)dialog.showModal();
        get('.region-help').textContent='Device translation is unavailable. Use Google Translate for a public page.';
      }
    }finally{session?.destroy();device.disabled=false}
  });
  async function previewLanguage(){
    const selected=language.value;
    flag(get('.region-flag'),selected);
    const help=get('.region-help');
    help.textContent=selected==='en'?'English is the default on all four sites.':localize('Menus and key headings change here. For the full public page, use Google Translate below.');
    device.hidden=true;
    if(more.hidden&&selected!=='en')help.textContent='Menus and key headings change here. Other text may stay in English.';
    if(selected==='en'||!window.Translator?.availability)return;
    try{
      const state=await window.Translator.availability({sourceLanguage:'en',targetLanguage:selected});
      if(selected!==language.value||!['available','downloadable','downloading'].includes(state))return;
      device.hidden=false;
      device.textContent=state==='available'?'Apply and translate on device':'Apply and download browser language pack';
    }catch{ /* Use built-in labels. */ }
  }
  const format=(n,l,c)=>new Intl.NumberFormat(l,{style:'currency',currency:c,currencyDisplay:c==='USD'?'narrowSymbol':'code'}).format(n);
  const table=c=>rates.rates[c]?rates:baseline;
  const dateLabel=c=>new Intl.DateTimeFormat(active,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(table(c).date+'T00:00:00Z'));
  function previewMoney(){
    const c=currency.value,n=amount.valueAsNumber;
    const isUSD=c==='USD';
    if(!isUSD)refreshRates();
    get('output').textContent=amount.validity.valid&&Number.isFinite(n)?(isUSD?'':'≈ ')+format(n*table(c).rates[c],language.value,c):'—';
    get('.region-rate').textContent=isUSD?localize('Prices are based on US dollars.'):localize('Estimated rate')+' · '+dateLabel(c)+' · '+localize('Payment currency stays unchanged.');
  }
  function prices(){
    for(const el of document.querySelectorAll('[data-usd-cents]')){
      const cents=Number(el.dataset.usdCents);
      if(!Number.isSafeInteger(cents)||cents<0)continue;
      const original=format(cents/100,'en','USD')+' USD';
      el.textContent=unit==='USD'?original:'≈ '+format(cents/100*table(unit).rates[unit],active,unit);
      el.title=unit==='USD'?original:original+' · Estimate · '+dateLabel(unit);
      el.dir='auto';
    }
  }
  function apply(){
    if(!valid(language.value,currency.value))return;
    const changed=language.value!==active;
    active=language.value;unit=currency.value;
    save(active,unit);
    if(changed)renderLanguage();
    else renderTrigger();
    prices();dialog.close();
  }
  function preview(){
    previewLanguage();previewMoney();prepareGoogle();
  }
  trigger.addEventListener('click',()=>{
    language.value=active;currency.value=unit;amount.value='1';
    more.open=false;
    preview();dialog.showModal();dialog.scrollTop=0;
  });
  language.addEventListener('change',preview);
  currency.addEventListener('change',previewMoney);
  amount.addEventListener('input',previewMoney);
  get('.region-save').addEventListener('click',apply);
  get('.region-reset').addEventListener('click',()=>{
    language.value='en';currency.value='USD';amount.value='1';apply();
  });
  get('.region-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{
    if(event.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();
  });
  window.addEventListener('pageshow',event=>{
    if(!event.persisted)return;
    [active,unit]=read();renderLanguage();prices();
  });
  currency.value=unit;language.value=active;
  renderLanguage();prices();trigger.hidden=false;
  if(unit!=='USD'&&document.querySelector('[data-usd-cents]'))refreshRates();
})();
