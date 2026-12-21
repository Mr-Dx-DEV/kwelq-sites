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
  const demo=id==='automation'||id==='bug-fixing'?'retry':'restart';
  const repair=id==='bug-fixing'?`<h3>Have a confirmed bug?</h3>
    <p>Example repair budget · ${estimate(200)} · up to 6 hours. Covers one agreed fix, a repeat test and one revision. We quote larger changes separately.</p>`:'';
  return `<section class="offer-block"><h2>${name}</h2><strong>Example budget · ${usd>=300?'from ':''}${estimate(usd)} · up to ${hours} hours</strong>
    <p>${scope}</p>${repair}<p>Hours describe work time. We confirm the final price and delivery date after reviewing your brief.</p>
    ${link('/portfolio#'+demo,demo==='retry'?'See the duplicate signup test →':'See the restart test →')} · ${link('/services/maintenance#monthly-care','Compare monthly care →')}</section>`;
}

export const proof=`<h2>Two repairs you can verify</h2>
<p>We ran these tests locally with sample data. They show our method and its limits. Both examples are Kwelq demonstrations.</p>
<div class="kq-studies">
<article id="restart"><small>01 / Deployment</small><h3>A service fails after restart</h3>
<p>A sample app ran with a temporary setting. A fresh process lost the setting and its health check returned HTTP 503.</p>
<p>We moved the setting into the launch configuration and started two fresh processes. Both returned HTTP 200. This checks startup behavior on one machine. A live VPS still needs network and recovery tests.</p>
<details><summary>Repeat the test</summary><p>Start the service without its required setting. Check the health endpoint. Add the setting to the launch configuration, restart twice and check the endpoint after each restart.</p></details>
${request('cloud','Discuss a deployment')}</article>
<article id="retry"><small>02 / Automation</small><h3>One signup creates two contacts</h3>
<p>We simulated a lost reply after a signup was saved. Retrying the same event inserted a second contact in a local database.</p>
<p>We made the event ID unique and ignored repeat inserts. Two attempts produced one contact. A different event still created a new contact. A real CRM needs its own retry and concurrency tests.</p>
<details><summary>Repeat the test</summary><p>Save an event and discard the reply. Send the same ID again, count the records and compare with a fresh ID. Check that the retry preserves the original contact.</p></details>
${request('automation','Discuss a workflow')}</article></div>
<h2>Explore our own tools</h2>`;
