import { icon, switcher, type Pages } from '../ui';
import { escapeHtml as esc } from '../escape';

// Each study traces one example from input to a checkable outcome.
const projects=[
  ['Finish app','finish-ai-project',[
    ['Audit','List screens, data sources and missing actions.'],['Connect','Wire one signed-in action to persistent storage.'],['Test','Reload and confirm that the saved result survives.']
  ]],
  ['Fix bugs','bug-fixing',[
    ['Reproduce','Create a minimal failing example.'],['Patch','Change only the behavior that caused the failure.'],['Retest','Check the original case and neighboring inputs.']
  ]],
  ['Web apps','web',[
    ['Booking form','A visitor picks a time for a call.'],
    ['Check availability','Check that the slot is still open.'],
    ['Confirm slot','Show the time in the visitor’s time zone.']
  ]],
  ['AI repair','ai',[
    ['Wrong answer','Flag an answer that invents a stock level.'],
    ['Check sources','Look for the missing quantity in the catalogue.'],
    ['Repeat test','Check that the answer now flags missing data.']
  ]],
  ['Automation','automation',[
    ['New signup','Start with one sample signup.'],
    ['Check duplicates','Check for a matching contact before saving.'],
    ['Add contact','Replay the signup and verify there is one record.']
  ]],
  ['Cloud','cloud',[
    ['Back up data','Take a backup before moving a database.'],
    ['Rehearse migration','Test the move on an isolated copy.'],
    ['Check recovery','Restore the backup and compare records.']
  ]],
  ['Games','games',[
    ['Player action','Reproduce a delay when opening an inventory.'],
    ['Trace server load','Find which resource slows the response.'],
    ['Retest in game','Repeat the action under the same load.']
  ]],
  ['Database','database',[
    ['Map tables','List tables and dependencies.'],['Rehearse','Restore a copy and run the change.'],['Compare','Compare row counts and key reports.']
  ]],
  ['Security','security',[
    ['Inventory','List systems and roles.'],['Review access','Check privileges against responsibilities.'],['Verify','Record the decisions and retest controls.']
  ]],
  ['Maintenance','maintenance',[
    ['Baseline','Record the current health checks.'],['Update','Test the update on a copy.'],['Monitor','Check the same measures after release.']
  ]],
  ['Consulting','consulting',[
    ['Define the issue','Identify the step where a task fails.'],
    ['Compare options','Weigh the risks of each proposed fix.'],
    ['Verify the fix','Repeat the original task and check the result.']
  ]]
] as const;
const walkthrough=`<div class="walkthrough" hidden>
  <button type="button">View steps →</button>
  <span role="status" aria-atomic="true"></span></div>`;
export function processExample(path:string){
  const item=projects.find(([,slug])=>path==='/services/'+slug);
  if(!item) throw Error('Missing service example');
  return '<figure class="process"><figcaption>Illustrated workflow</figcaption><ol>'+
    item[2].map(([label,note],i)=>'<li data-step="'+esc(note)+'"><span>0'+(i+1)+'</span>'+esc(label)+'</li>').join('')+'</ol>'+walkthrough+'</figure>';
}
export const sculpture = `<div class="sculpture" data-switch="0" data-columns="3">
  <div class="drawing"><img src="/agency.webp" width="1254" height="1254" alt="" loading="lazy"><canvas width="1100" height="840" hidden aria-hidden="true"></canvas></div>
  <div class="selector"><p class="kq-demo-label">Illustrated workflows</p>${switcher('Explore a service',projects.map(s=>s[0]))}
  <div aria-live="polite">${projects.map(([title,path,steps],i)=>
    '<div data-panel'+(i?' hidden':'')+'><a class="flow" href="/services/'+path+'" title="'+esc('View '+title)+'">'+
    steps.map(([label,note])=>'<span data-step="'+esc(note)+'">'+esc(label)+'</span>').join('')+icon('arrow')+'</a></div>').join('')}</div>
  ${walkthrough}</div></div>`;
export function directory(items:Pages){
  return '<div class="directory">'+Object.entries(items).map(([path,p],i)=>
    `<a href="${path}"><small>${String(i+1).padStart(2,'0')}</small>${icon(p.icon)}<strong>${esc(p.title)}</strong><p>${esc(p.summary)}</p>${icon('arrow')}</a>`
  ).join('')+'</div>';
}
