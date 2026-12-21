import { guides, guideArticle, guideTerms, directory } from '../../kwelq-visual/guides.mjs';
import { escapeHtml as esc } from '../escape';
import { site } from '../site';
import { article, icon, link, url, type Pages } from '../ui';

const index=directory().replaceAll('href="/docs/','href="/');
const library=(body:string)=>'<div class="wrap kq-library">'+body+index+'</div>';
const finder=(term='')=>`<form class="finder" action="/search" role="search">
  ${icon('search')}<input name="q" value="${esc(term)}" type="search" maxlength="80" required aria-label="Search guides"
  ${term?'aria-describedby="query-summary"':''} placeholder="Search guides" autocomplete="off"><button>Search</button></form>`;
const title='App and server guides';
const summary='Check compatibility, plan configuration changes and diagnose problems before updating a server.';
const home=article(title,summary,library(`<div class="kq-library-intro"><span>Kwelq Docs</span>
  <h1>${title}</h1><p>${summary}</p>${finder()}<small>Use topic keywords only. Avoid personal details.</small></div>`)+
  `<div class="wrap doc-paths"><section><h2>Working on an app?</h2><p>Learn how to describe a failing AI feature or handle duplicate events in an automation.</p>
    ${link('/project-recovery','Recover a prototype')} · ${link('/code-diagnosis','Diagnose a bug')} · ${link('/deployment','Deploy and roll back')} · ${link('/automation','Handle workflow retries')}</section>
  <section><h2>Looking for a resource?</h2><p>Use the two free planning tools without an installation. For an existing purchase, use your receipt and product support guidance.</p>
    ${link('/products','Free tools and setup →')} ${link(url('support','/products'),'Find Kwelq Store help ↗')}</section></div>`);
const pages:Pages={};
const terms:Record<string,string>={};
guides.forEach((row,i)=>{
  const [slug,name,description]=row as [string,string,string,string[]];
  terms['/'+slug]=guideTerms(i);
  const adjacent=(offset:number)=>{
    const target=guides[i+offset];
    return target?link('/'+target[0],(offset<0?'← Previous · ':'Next · ')+target[1]):'';
  };
  const body=guideArticle(i,adjacent(-1)+adjacent(1)).replaceAll('href="/docs/','href="/').replace('/agency/contact',url('agency','/contact'));
  const rail=guides.map(([key,label],j)=>link('/'+key,String(j+1).padStart(2,'0')+'   '+label,j===i?'current':'')).join('');
  pages['/'+slug]=article(name,description,`<div class="wrap guide-layout">
    <aside>${finder()}<details class="guide-toggle"><summary>Guide navigation</summary>
    <nav aria-label="Server planning guides">${rail}</nav></details></aside>
    <div class="guide-content">${body}</div></div>`);
});
pages['/products']=article('Working with an existing resource','Use the two free planning tools without an installation.',
  `<article class="wrap kq-guide"><nav class="guide-crumb" aria-label="Breadcrumb">${link('/','All guides')} / <span aria-current="page">Products</span></nav>
    <h1>Working with an existing resource</h1><p>Use the two free planning tools without an installation. Installation commands and product-specific requirements remain unavailable.</p>
    <h2>Try the resource load planner</h2><p>Open the <a href="https://store.kwelq.com/tools/load-order">load-order planner</a> in a modern browser. Use the sample first. A line such as <code>garage: core, maps</code> means both core and maps must load before garage. Give each resource its own line. A missing name or a cycle must be fixed before the planner can produce an order.</p><h2>Run a release checklist</h2><p>Open the <a href="https://store.kwelq.com/tools/launch-checklist">launch checklist</a> on desktop or mobile. Check each item only after testing it. Export the text report before leaving. Refreshing clears the working copy.</p><h2>Check the version and dependencies</h2><ol>
      <li>Find the release and version on your original listing. Use the author’s instructions for that version.</li>
      <li>${link('/compatibility','Compare dependencies')} before changing a server. Pause if the framework or start order is undocumented.</li>
      <li>${link('/installation','Plan a test installation')} with a restore point. Record a failure in the ${link('/troubleshooting#worksheet','troubleshooting worksheet')}.</li>
    </ol>
    <nav class="guide-jumps" aria-label="Help options">${link(url('support','/products'),'Product assistance ↗')}${link(url('support','/orders'),'Existing order help ↗')}</nav></article>`);
terms['/products']='load order resources dependency planner checklist tools release export product resource release dependencies downloads manual instructions order purchase';
const playbooks=[
 ['project-recovery','Recover an unfinished app','finish-ai-project','Capture the project version, runtime and lockfile. Start a disposable copy with example data. Choose one task, such as saving a dashboard change.','Verify the action in a new session. A missing save call means the screen is incomplete. If a call succeeded, compare the storage target and list query.','Keep the last usable build and compare a fresh sign-in, save and reload before replacing it.'],
 ['deployment','Deployment and rollback','cloud','Record the runtime and package manager versions, build command, public origin and proxy path. Compare names of required settings without exposing their values.','Check the same asset and application route through staging. A working asset with a failed route points to routing or application setup. Confirm startup and health checks.','Retain the prior artifact and configuration. Revert traffic on a failed health check. Verify new writes still work before reopening.'],
 ['code-diagnosis','Diagnose a code failure','bug-fixing','Write down the first failing version and the last working one. Use a minimal test with one input and one expected result.','Change one variable at a time. Check an empty value, a valid value and an invalid one. Confirm a rejected input leaves stored state unchanged.','Run the same checks against the patch and the previous release. Record any remaining differences.'],
 ['automation','Handle duplicate workflow events','automation','Record the workflow revision, trigger and stable event identifier. Use a test destination and pause external actions.','Submit the same event twice. Keep one durable record per source and identifier. A repeat should reuse the first outcome. Track failed steps separately.','Replay the failed step in isolation, confirm a single outcome, then restore the previous workflow version if the new one sends twice.']
] as const;
for(const [slug,name,service,start,check,recover] of playbooks){
 const path='/'+slug;
 terms[path]=[start,check,recover,service,'version rollback troubleshooting'].join(' ');
 pages[path]=article(name,start,'<article class="wrap copy"><nav aria-label="Breadcrumb">'+link('/','Docs')+' / '+name+'</nav><h1>'+name+'</h1><p>Guide v1.0 · 21 December 2026 · Platform independent</p><h2>Prepare a test copy</h2><p>'+start+'</p><h2>Diagnose and verify</h2><p>'+check+'</p><h2>Upgrade or roll back</h2><p>'+recover+'</p><details><summary>Version history</summary><p>1.0 · Initial workflow and recovery checks. Check exact version requirements with your vendor.</p></details></article>');
}
for(const [path,page] of Object.entries(pages)){
 const service=playbooks.find(([slug])=>'/'+slug===path)?.[2]??'games';
 page.body+='<nav class="wrap guide-actions" aria-label="Guide actions">'+link('https://requests.kwelq.com/enquiry#'+service,'Still need help? Request a quote ↗')+link('https://requests.kwelq.com/ticket#installation','Existing installation support ↗')+'<button type="button" hidden data-copy-guide>Copy guide link</button><span role="status"></span></nav>';
}
export default site('docs',home,pages,{
  paths:[],searchText:path=>terms[path]??'',async render(){return null},
  search(term,hits){
    const results=hits.map(path=>'<p>'+link(path,pages[path]!.title)+'<small>'+esc(pages[path]!.summary)+'</small></p>').join('')||'<p>No matches. Try a topic like compatibility, rollback or crash. You can also browse all guides.</p>';
    return article('Search guides','Find a server planning guide by topic.',library(`<div>${finder(term)}
      <section class="kq-results" aria-label="Guide results"><h1>Search results</h1>
      <p id="query-summary" class="kq-query" role="status">${hits.length} result${hits.length===1?'':'s'} for “<bdi>${esc(term)}</bdi>”</p>
      ${results}</section></div>`));
  }
});
