import {article,link,icon} from '../ui';

const items=[
 ['load-order','Resource load planner','Order resources by their dependencies. Flag missing names and circular references before testing.','Map dependencies','nodes'],
 ['launch-checklist','Server launch checklist','Check backups, access, staging and recovery. Export a plain-text handover for the release.','Plan a release','server']
] as const;
export const tools=`<section class="wrap kq-tools" id="tools"><div class="tool-head"><div><span class="n3-kicker">Free browser tools</span><h2>Prepare your server</h2></div>
<a href="https://docs.kwelq.com/products">Quick start ↗</a></div>
<div class="tool-grid">${items.map(([slug,title,body,action,glyph],i)=>
 `<article data-tool="${slug}"><div class="tool-art" aria-hidden="true">${icon(glyph)}<span>${i?'✓ Backup   /   ✓ Staging   /   03':'core  →  maps  →  garage'}</span></div>
 <div><small>FREE &nbsp; / &nbsp; V1.0</small><h3>${title}</h3><p>${body}</p>
 <a href="/tools/${slug}">${action} ↗</a><button type="button" data-save-tool aria-pressed="false">Save</button></div></article>`).join('')}</div>
 <details class="tool-compare"><summary>Compare tools &amp; see saved items</summary>
 <p data-saved>No tools saved on this device.</p><p><b>Resource load planner</b> · Input a resource list. Get a suggested startup order.</p><p><b>Server launch checklist</b> · Tick completed tasks. Get a release report.</p>
 <p>Both run in current desktop and mobile browsers. No sign-in, download or server connection is needed. Use the exported plans for your own projects.</p></details></section>`;
const steps=['Record the current version and configuration','Check dependencies and licences','Test a backup restore away from production','Confirm minimum access and remove temporary permissions','Rehearse the update on a test server','Verify startup, logs and key player actions','Document the rollback steps and decision owner','Plan a maintenance window and a post-release check'];
export const planners=items.map(([slug,title,description],i)=>{
 const widget=i?`<fieldset><legend>Pre-release checks</legend>${steps.map(s=>'<label><input type="checkbox">'+s+'</label>').join('')}</fieldset>
 <progress aria-label="Release readiness" max="${steps.length}" value="0"></progress>`:
 `<label for="resources">One resource per line. Use a colon before its dependencies.</label>
 <textarea id="resources" rows="7" maxlength="12000" spellcheck="false" autocomplete="off">garage: core, maps
maps: core
core</textarea><button type="button" class="button" id="compute">Build order</button>`;
 const content=`<section class="wrap kq-planner" data-planner="${slug}">${link('/#tools','← Server tools')}<h1>${title}</h1><p>${description}</p>
 <p>Version 1.0 · Free to use · Current browsers</p><div class="tool-panel">${widget}
 <pre role="status" id="report"></pre><div class="tool-actions"><button type="button" id="download" disabled>Export text</button><button type="button" id="reset-tool">Reset</button></div></div>
 <p>Input stays in this tab. Export before leaving. Verify the result in your own environment. This tool never changes your server.</p>
 <noscript>Enable JavaScript to run the planner.</noscript><div class="tool-actions">${link('https://docs.kwelq.com/products','Instructions ↗')}${link('https://requests.kwelq.com/ticket#'+encodeURIComponent(title),'Get help ↗')}</div></section>`;
 return ['/tools/'+slug,article(title,description,content)] as const;
});
