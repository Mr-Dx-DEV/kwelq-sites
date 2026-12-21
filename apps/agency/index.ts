import { anchors, closing, reviews, serviceNames } from '../sections';
import { contact } from '../../kwelq-visual/contact.mjs';
import { ribbons } from '../../kwelq-visual/ribbons.mjs';
import { areas } from '../../kwelq-visual/services.mjs';
import { escapeHtml as esc } from '../escape';
import { site } from '../site';
import { article, buttons, icon, link, url, type Pages } from '../ui';
import { enquiry } from './enquiry';
import { directory, sculpture, processExample } from './art';
import { serviceRoutes } from '../providers';

const services:Pages={
  '/services/ai':article(serviceNames.ai,'Build an AI feature or find out why an existing one fails.','<h2>Start with a failing example</h2><p>Describe what the model sees, what it returns and how a good answer differs. We can review retrieval, tool calls and prompts, then design a repeatable evaluation using synthetic examples.</p>','ai'),
  '/services/web':article(serviceNames.web,'Design responsive websites, dashboards and customer tools.','<h2>Start with a user journey</h2><p>Pick the task visitors need to complete. List the screens, data sources and integrations it crosses. Define success on mobile, desktop and keyboard before implementation.</p>','code'),
  '/services/cloud':article(serviceNames.cloud,'Deploy a site to a VPS, plan a migration or investigate reliability issues.','<h2>Map the current setup</h2><p>Identify the services that must stay available, the acceptable maintenance window and who can restore a backup. A migration plan should include a rehearsal and a rollback decision.</p>','cloud'),
  '/services/automation':article(serviceNames.automation,'Connect business tools and automate recurring tasks.','<h2>Trace a single run</h2><p>Which event starts the workflow? Identify the systems it should update, how duplicates are handled and where a person should intervene after an error.</p>','nodes'),
  '/services/games':article(serviceNames.games,'Scope scripts, server integrations and performance work.','<h2>Describe the player experience</h2><p>Include the framework version, dependencies, rights to source assets and steps to reproduce any slowdown. FiveM product sales require Tebex. This enquiry cannot place an order or unlock content.</p>'+link(url('store'),'Explore Kwelq Store →'),'game'),
  '/services/consulting':article(serviceNames.consulting,'Review technical decisions or get remote help diagnosing software problems.','<h2>Define the decision</h2><p>Describe the choices you are weighing, constraints and symptoms. A useful review ends with a prioritized set of checks and a way to confirm the fix.</p>','support'),
};
if(Object.keys(services).length!==Object.keys(serviceRoutes).length ||
  Object.keys(serviceRoutes).some(k=>!services['/services/'+k])) throw Error('Review service classifications');
const expertise=`<section class="wrap kq-expertise" id="server-work"><div>
  <span class="overline">Technical services</span><h2>Game servers &amp; infrastructure</h2>
  <a href="/contact#meeting">Meeting guidance ↗</a></div><div class="kq-specialties">`+
  areas.map(([name,scope,stack],i)=>`<details${i?'':' open'}><summary><span>0${i+1}</span>
    <strong>${esc(name!)}</strong></summary><p>${esc(scope!)}</p><small>${esc(stack!)}</small></details>`).join('')+'</div></section>';
const completion='<section class="wrap kq-enquiry"><div><small>Project completion</small><h2>Started a site or app with AI?</h2><p>List what works, one bug you can reproduce and the features you still need. Include how you would test the result.</p></div><a href="/quote#brief-finish" class="button">Project brief guide ↗</a></section>';
const journey=`<section class="wrap agency-journey" aria-labelledby="journey">
  <div><span class="overline">Working together</span>
  <h2 id="journey">From brief to handover</h2>
  <p>New enquiries are closed. You can still see what to prepare.</p>
  <a href="/quote">Project brief guide ↗</a></div>
  <ol>
    <li><h3>Describe the problem</h3><p>Share the goal, what’s working and where you’re stuck. A service category is optional.</p></li>
    <li><h3>Agree on the work</h3><p>Confirm scope, price and delivery dates before work begins.</p></li>
    <li><h3>Build, test and hand over</h3><p>Review the result against the agreed scope. Confirm any release separately and use your project thread for agreed follow-up support.</p></li>
  </ol></section>`;
const help=anchors(`
    <div class="wrap kq-help">
      <section><h2>Before you start</h2>
        <details><summary>What belongs in a project brief?</summary>
          <p>Describe who will use the project, what they need to do and how you’ll know it works. Leave out passwords, client data and private links.</p></details>
        <details><summary>Can I send my brief now?</summary>
          <p>No. The brief is a local draft. Copy it before you leave the page.</p></details>
        <details><summary>Where can I get help with existing work?</summary>
          <p>Reply in your original project thread. Include the step that failed, what you expected and what happened instead.</p></details>
        <a href="/agency/contact">Agency support ↗</a> · <a href="/support/agency">Help centre ↗</a>
      </section>${reviews()}
    </div>`);
const posts:Pages={
  '/blog/repair-brief':article('How to brief an AI repair','Turn an unreliable result into a test a developer can repeat.',
    '<h2>Keep the input small</h2><p>Replace customer records with made-up examples. Remove one part at a time until removing more would make the failure disappear.</p><h2>Write a pass condition</h2><p>For an assistant that invents stock levels, give it a catalogue with one missing quantity. A passing answer should flag the missing value. Keep a second example where the quantity is present.</p><h2>Repeat the test</h2><p>Run both examples several times and record which responses meet the condition. Include the model version and any tools it called.</p>','ai'),
  '/blog/workflows':article('What happens when a workflow runs twice?','Plan for retries before connecting an n8n workflow to live records.',
    '<h2>Follow one event</h2><p>Imagine a signup that creates a contact. If the destination saves the contact but its reply times out, a retry could create a duplicate.</p><h2>Give each event an identity</h2><p>Use a stable source event ID and check how the destination handles repeat writes. Try sending the same sample twice in a test environment. Confirm that one contact remains and that the second run has a clear outcome.</p>','nodes')
};
const topics=Object.fromEntries(Object.entries(services).map(([path,p])=>[path.slice('/services/'.length),p.title]));
const pages:Pages={
  '/services':article('Services','Choose the part of your project you want to build, fix or review.',directory(services)+expertise+completion),
  ...Object.fromEntries(Object.entries(services).map(([key,p])=>{
    const quote=link('/quote#brief-'+key.slice('/services/'.length),'Project brief guide ↗','button');
    const extra=key==='/services/ai'?completion:['/services/cloud','/services/games'].includes(key)?expertise:'';
    return [key,{...p,body:processExample(key)+p.body+buttons(quote,link('/services','All services'))+extra}];
  })),
  '/about':article('About Kwelq','Kwelq is a technology agency for software development, project repair and infrastructure.',
    '<h2>How we approach a project</h2><p>Start with the task a person needs to complete. Agree on an example that shows what success looks like. Test the smallest useful change against it, then document how to operate and maintain the result.</p><h2>Kwelq Store</h2><p>Explore game categories in the Kwelq Store showcase. Listings, purchases and downloads are closed.</p>'+buttons(link(url('store'),'Visit Kwelq Store ↗','button'),link('/legal','Legal information'))),
  '/portfolio':article('Portfolio','No client case studies are published.',link('/services','Explore services ↗')),
  '/blog':article('Blog & resources','Practical notes on software projects, repairs and automation.',directory(posts)+buttons(link(url('docs'),'Read the documentation ↗'))),...posts,
  '/quote':article('Project brief guide','Use this guide to describe the task, the problem and the result you need. New enquiries are closed.',
    enquiry({...topics,finish:'Finish an AI-started site or app'})+
    '<aside class="kq-next"><h2>Existing projects</h2><p>Reply in the original project thread for help with work already under way.</p><a href="/contact">Contact options ↗</a></aside>'),
  '/contact':article('Contact Kwelq','Email Kwelq about website support, privacy or content. Booking and project intake are closed.',anchors(contact)),
  '/privacy':article('Privacy','How information moves through Kwelq Agency, Store, Docs and Support. Updated 21 December 2026.',
    '<h2>Visiting and searching</h2><p>Cloudflare handles web requests to serve and protect these sites. A request includes your IP address, browser headers and the address you visit. Search and filter terms in a URL travel with the request and may appear in browser history and hosting logs. Keep names, account details and private links out of searches.</p>'+
    '<h2>What stays in your browser</h2><p>When you choose an appearance, this site saves that preference under <code>kwelq.appearance</code> in local storage. Clear site data for each host to remove it. We count views by day, site and public page path. These totals contain no visitor ID, IP address, search term or query string. We do not use tracking cookies. The counter skips browsers that send a Do Not Track or Global Privacy Control signal.</p>'+
    '<p>Project briefs and support notes stay on the page. Leave out personal information and clear your draft when finished. Your browser may restore form fields. The sites do not open an account, accept uploads or create a customer record from these drafts.</p>'+
    '<h2>Order requests and support tickets</h2><p>When you submit a form on requests.kwelq.com, we store your email, subject, message, reference and time in Cloudflare D1 so the owner can respond and track the request. Cloudflare Turnstile checks for automated submissions. Only send information needed for support. Leave out credentials and payment details. Request history and revisions remain in the private console when archived. Contact support about corrections or removal.</p><h2>Email and retention</h2><p>Email is separate from the site. If you write to us, your address, message and any attachments pass through mail providers so we can read and respond to your request. Messages can remain in mailboxes and backups. Hosting and mail providers may keep technical records for operations and security. The site code keeps no search database.</p>'+
    '<h2>Your choices</h2><p>To ask about access, correction or deletion, email <strong>support@kwelq.com</strong> with the site and approximate date. Leave out sensitive information. We may need to verify the request. Following a link to another service takes you to its own privacy practices.</p>'+link('/contact','Contact Kwelq →')),
  '/legal':article('Legal information','Kwelq publishes these four informational sites under the Kwelq name. Updated 20 December 2026.',
    '<h2>Scope</h2><p>Kwelq Agency describes services, Kwelq Store illustrates game categories, Kwelq Docs provides guides and Kwelq Support explains where to get help. These pages do not take orders, collect payment or deliver products.</p>'+
    '<h2>Credits and rights</h2><p>Game and service names identify topics and belong to their respective owners. Their appearance does not imply sponsorship, partnership or endorsement. Kwelq is independent of Rockstar Games and Cfx.re.</p>'+
    '<p>DM Sans and Barlow Condensed are distributed under the SIL Open Font License. The site software includes Hono and Zod under the MIT License. The respective notices accompany the files.</p>'+
    '<h2>Report a concern</h2><p>For a content correction or rights concern, send the page address, a description and your connection to the material to <strong>support@kwelq.com</strong>. Do not attach identity documents or private project files.</p>'+buttons(link('/privacy','Privacy'),link('/terms','Terms'))),
  '/terms':article('Terms of use','These terms cover browsing the four Kwelq sites. Updated 20 December 2026.',
    '<h2>Using the examples</h2><p>Service descriptions, code and guides are for information. Check an example against your own environment and permissions before using it. Respect the rights of authors and the licences that accompany third-party materials.</p>'+
    '<h2>Service availability</h2><p>These sites do not accept quote requests, meeting bookings, job applications or reviews. Order requests and support tickets are sent through requests.kwelq.com. A request does not place a paid order. Do not enter sensitive information, upload files, interfere with other visitors or try to bypass access controls.</p>'+
    '<h2>Orders and other services</h2><p>No purchase, subscription or service agreement is made here. For an existing purchase, consult the receipt and the original seller or payment provider for support and refund terms. These pages do not change existing agreements or mandatory consumer rights. External services set their own terms.</p>'+
    buttons(link(url('support','/orders'),'Existing order help ↗'),link('/contact','Contact Kwelq')))
};
export default site('agency',article('Software development & repair','Web, AI, cloud and automation services from Kwelq.',
  `<div class="studio">${ribbons}<section class="hero wrap"><div><span class="overline">Kwelq / Technology agency</span>
  <h1><span>Software,</span><br><em>built to fit.</em></h1>
  <p class="lead">Build a web app, finish a project you started with AI or fix a server issue. Start with the problem you want to solve.</p>
  ${buttons(link('/services','Explore services ↗','button'),link('/contact#meeting','Meeting guidance ↗'))}</div>${sculpture}</section></div>`+
  '<section class="practice wrap"><div><span class="overline">Expertise</span><h2>Services</h2>'+link('/services','All services ↗')+
    '<div class="sequence" aria-hidden="true">'+Object.values(services).map(p=>icon(p.icon)).join('')+'</div>'+'</div>'+directory(services)+'</section>'+
  expertise+completion+journey+help+closing('agency')),pages);
