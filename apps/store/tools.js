(()=>{
 const root=document.querySelector('[data-planner]');
 if(root){
  const output=root.querySelector('#report'),save=root.querySelector('#download'),input=root.querySelector('#resources');
  const show=(s,valid=true)=>{output.textContent=s;save.disabled=!valid};
  const checks=[...root.querySelectorAll('input[type=checkbox]')];
  const update=()=>{
   const n=checks.filter(x=>x.checked).length;
   root.querySelector('progress').value=n;
   show(n+' of '+checks.length+' checks complete\n'+checks.map(x=>(x.checked?'[x] ':'[ ] ')+x.parentElement.textContent).join('\n'));
  };
  function solve(){
   const nodes=new Map(),inProgress=new Set(),done=new Set(),order=[];
   const valid=s=>/^[A-Za-z0-9_.-]{1,80}$/.test(s);
   try{
    for(const line of input.value.split(/\r?\n/).filter(s=>s.trim())){
     const [name,right,...extra]=line.split(':').map(s=>s.trim());
     const deps=right?right.split(',').map(s=>s.trim()):[];
     if(!valid(name)||extra.length||deps.some(x=>!valid(x)))throw Error('Use names with letters, digits, dots, underscores or hyphens. Separate dependencies with commas.');
     if(nodes.has(name))throw Error('Duplicate resource · '+name);
     nodes.set(name,deps);
    }
    if(!nodes.size||nodes.size>300)throw Error('Enter between 1 and 300 resources.');
    const visit=(n,path)=>{
     if(done.has(n))return;
     if(inProgress.has(n))throw Error('Dependency loop · '+[...path,n].join(' → '));
     if(!nodes.has(n))throw Error('Missing resource · '+n+' (required by '+path.at(-1)+')');
     inProgress.add(n);for(const d of nodes.get(n))visit(d,[...path,n]);
     inProgress.delete(n);done.add(n);order.push(n);
    };
    for(const n of nodes.keys())visit(n,[]);
    show('Suggested startup order\n'+order.map((n,i)=>(i+1)+'. '+n).join('\n'));
   }catch(e){show(e.message,false)}
  }
  if(input){
   input.oninput=()=>show('Build again to update the order.',false);
   root.querySelector('#compute').onclick=solve;solve();
  }else{checks.forEach(c=>c.onchange=update);update()}
  root.querySelector('#reset-tool').onclick=()=>{
   if(!confirm('Reset this tool to its starting values?'))return;
   if(input){input.value=input.defaultValue;solve()}else{checks.forEach(c=>c.checked=false);update()}
  };
  save.onclick=()=>{
   const a=document.createElement('a');a.download='kwelq-'+root.dataset.planner+'.txt';
   a.href=URL.createObjectURL(new Blob([output.textContent],{type:'text/plain'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
 }
 const cards=[...document.querySelectorAll('[data-tool]')];
 if(!cards.length)return;
 const saved=new Set();
 try{for(const name of JSON.parse(localStorage.getItem('kwelq.tools')||'[]'))saved.add(name)}catch{}
 function paint(){
  const list=[];
  for(const card of cards){
   const id=card.dataset.tool,on=saved.has(id),button=card.querySelector('[data-save-tool]');
   if(on)list.push(card.querySelector('h3').textContent);
   button.setAttribute('aria-pressed',String(on));button.textContent=on?'Saved ✓':'Save';
   button.onclick=()=>{
    if(on)saved.delete(id);else saved.add(id);
    try{localStorage.setItem('kwelq.tools',JSON.stringify([...saved]))}catch{}
    paint();
   };
  }
  document.querySelector('[data-saved]').textContent=list.length?'Saved · '+list.join(' · '):'No tools saved on this device.';
 }
 paint();
})();
