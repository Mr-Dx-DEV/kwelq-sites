import { guides, guideArticle, guideTerms, directory } from '../../kwelq-visual/guides.mjs';
import { escapeHtml as esc } from '../escape';
import { site } from '../site';
import { article, icon, link, url, type Pages } from '../ui';

const index=directory().replaceAll('href="/docs/','href="/');
const library=(body:string)=>'<div class="wrap kq-library">'+body+index+'</div>';
const finder=(term='')=>`<form class="finder" action="/search" role="search">
  ${icon('search')}<input name="q" value="${esc(term)}" type="search" maxlength="80" required aria-label="Search guides"
  ${term?'aria-describedby="query-summary"':''} placeholder="Search guides" autocomplete="off"><button>Search</button></form>`;
const title='Server planning guides';
const summary='Check compatibility, plan configuration changes and diagnose problems before updating a server.';
const home=article(title,summary,library(`<div class="kq-library-intro"><span>Kwelq Docs</span>
  <h1>${title}</h1><p>${summary}</p>${finder()}<small>Use topic keywords only. Avoid personal details.</small></div>`)+
  `<div class="wrap doc-paths"><section><h2>Working on an app?</h2><p>Learn how to describe a failing AI feature or handle duplicate events in an automation.</p>
    ${link(url('agency','/blog'),'Read the engineering notes ↗')}</section>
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
