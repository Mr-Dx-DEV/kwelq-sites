import {link} from '../ui';

const estimate=(usd:number)=>`<span translate="no" data-usd-cents="${usd*100}">$${usd} USD</span>`;
const request=(id:string,label:string)=>link('https://requests.kwelq.com/enquiry#'+id,label+' ↗');
const packages={
  'finish-ai-project':['Recovery sprint',500,14,'Finish a group of related features after a code review. We test the agreed user journey on staging and walk you through it. A rewrite needs a separate quote.'],
  'bug-fixing':['Diagnostic',60,1.5,'Investigate one reproducible issue. Get the test results, the likely cause and a quote for the next step. Repairs and data recovery cost extra.'],
  cloud:['VPS deployment',200,6,'Deploy one app to one environment, verify a restart and provide rollback steps. Includes one revision. Hosting, multi-server setups and large migrations cost extra.'],
  automation:['Automation',300,8,'Connect two systems in one workflow, log errors and hand over a test run. API fees and additional integrations cost extra.']
} as const;

const care=[
  ['Care',150,3,'For a stable app. We check its health, handle small fixes and send a monthly report.'],
  ['Care Plus',280,6,'For an app that changes regularly. Includes Care, backup verification, scheduled updates and a monthly review call.'],
  ['Managed',450,10,'For frequent releases. Includes Care Plus, staging tests, a risk list and priority replies during agreed hours.']
] as const;
export const plans=`<section id="monthly-care" class="offer-block"><h2>Monthly care for one app</h2>
<p>These monthly estimates cover one app. Choose a plan and tell us what needs attention. We confirm the fee and start date in writing.</p>
<div class="kq-cards quote-options">${care.map(([label,usd,hours,scope])=>`<article>
<small>${hours} hours / month</small><h3>${label}</h3><strong>${estimate(usd)} / month</strong>
<p>${scope}</p>${request('maintenance/'+label.toLowerCase().replace(' ','-'),'Ask about '+label)}</article>`).join('')}</div>
<details><summary>What happens at renewal?</summary><p>We review hours used and remaining risks before renewal. Your agreement covers response times, unused hours, cancellation and extra work. New modules, third-party fees and 24-hour emergency coverage are outside these plans. An enquiry starts no subscription or automatic charge.</p></details></section>`;

export function offer(id:string){
  if(id==='maintenance')return plans;
  if(!Object.hasOwn(packages,id))return '';
  const [name,usd,hours,scope]=packages[id as keyof typeof packages];
  const [demo,label]=({
    'finish-ai-project':['recovery','See the recovery test →'],
    'bug-fixing':['recovery','See the recovery test →'],
    cloud:['restart','See the deployment test →'],
    automation:['retry','See the duplicate lead test →']
  } as const)[id as keyof typeof packages];
  const repair=id==='bug-fixing'?`<h3>Have a confirmed bug?</h3>
    <p>Example repair budget · ${estimate(200)} · up to 6 hours. Covers one agreed fix, a repeat test and one revision. We quote larger changes separately.</p>`:'';
  return `<section class="offer-block"><h2>${name}</h2><strong>Example budget · ${usd>=300?'from ':''}${estimate(usd)} · up to ${hours} hours</strong>
    <p>${scope}</p>${repair}<p>Hours describe work time. We confirm the final price and delivery date after reviewing your brief.</p>
    ${link('/portfolio#'+demo,label)} · ${link('/services/maintenance#monthly-care','Compare monthly care →')}</section>`;
}

export const proof=`<h2>Three repairs, tested before and after</h2>
<p>We built these sample projects with known faults, repaired them and ran the same tests before and after. They are Kwelq demonstrations with made-up data, not client work.</p>
<div class="kq-studies">
<article id="recovery"><small>01 / Project recovery</small><h3>Login and data problems in a small web app</h3>
<p>The app looked finished, but only 3 of 8 acceptance checks passed. Restarting it logged people out, an email typed with different capital letters was refused, and one user could open another user's note. When the AI service failed, the whole app stopped.</p>
<p>We repaired the login, limited each note to its owner and handled AI service failures. All 8 checks passed on the same test. If the AI service hangs, the user now gets a clear message in about 3 seconds.</p>
<details><summary>What this does not show</summary><p>This is a small sample with planted faults, tested on one machine. A real project starts with a review, because its faults are not known in advance.</p></details>
${request('finish-ai-project','Discuss a recovery')}</article>
<article id="restart"><small>02 / Deployment</small><h3>The app runs, but no order can be saved</h3>
<p>A database address copied from a laptop pointed the app at its own container. The home page answered HTTP 200 while saving an order returned HTTP 503.</p>
<p>We corrected one line, then added a health check, automatic restart and permanent storage. The app recovered from a restart, a crash and a database outage, and rolled back to its earlier version. The saved orders were still there each time.</p>
<details><summary>What this does not show</summary><p>We used Docker on one test machine. Domain, HTTPS, firewall and load were not tested. Both releases held the same code, so the rollback had no database change to undo.</p></details>
${request('cloud','Discuss a deployment')}</article>
<article id="retry"><small>03 / Automation</small><h3>One lead creates several CRM records</h3>
<p>An n8n workflow created 2 records when the same event arrived twice, and 3 when the CRM saved the lead but replied too late. When the CRM stayed down, the lead was lost.</p>
<p>The repaired workflow left 1 record in each of those tests. During the outage it kept the lead in a queue and sent it once the CRM was back.</p>
<details><summary>What this does not show</summary><p>The n8n workflows are real, but the CRM was a stand-in we wrote so that delays and outages could be repeated. The repair needs a CRM that can create or update a contact by a unique ID.</p></details>
${request('automation','Discuss a workflow')}</article></div>
<h2>Explore our own tools</h2>`;
