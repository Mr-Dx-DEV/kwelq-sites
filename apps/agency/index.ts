import {offer,proof} from './offers';
import {notes,nextStep} from './notes';
import { anchors, closing, serviceNames } from '../sections';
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
  '/services/finish-ai-project':article(serviceNames['finish-ai-project'],'Your prototype looks ready but login, saved data or deployment still fails. We can take over partial work and connect the missing pieces.',
    '<h2>Bring the project you already have</h2><p>For example, a founder has a working sign-in screen, but dashboard changes disappear after reload. We trace one action from the screen to the API and database and retest it in a separate session.</p><p>We can assess code written by hand or generated with Cursor, Lovable, Bolt, Replit or v0. We check your stack, ownership and access before committing to a rescue plan. A full rewrite is a separate decision.</p><p><a href="/blog/rescue-a-prototype">Try the save and reload example →</a></p>','code'),
  '/services/bug-fixing':article(serviceNames['bug-fixing'],'Bring a crash, failed build, broken form, slow query or regression in existing code. No AI or game framework required.',
    '<h2>Start with one failing step</h2><p>For developers and teams working in Python, JavaScript, PHP, Lua or another stack. Tell us the shortest reproduction, expected and actual results and the last working version. If the stack is unknown, describe the visible symptom.</p><p>For example, an API returns success but a form saves twice. We isolate the failing path, propose a narrow fix and test retries. Initial assessment is open to any stack. Feasibility and timing depend on the diagnosis.</p>','code'),
  '/services/ai':article(serviceNames.ai,'Build an AI feature or find out why an existing one fails.','<h2>Start with a failing example</h2><p>Describe what the model sees, what it returns and how a good answer differs. We can review retrieval, tool calls and prompts, then design a repeatable evaluation using synthetic examples.</p>','ai'),
  '/services/web':article(serviceNames.web,'Design responsive websites, dashboards and customer tools.','<h2>Start with a user journey</h2><p>Pick the task visitors need to complete. List the screens, data sources and integrations it crosses. Define success on mobile, desktop and keyboard before implementation.</p>','code'),
  '/services/cloud':article(serviceNames.cloud,'Deploy an app, troubleshoot Linux or Windows VPS, RDP, DNS, TLS and reverse proxy issues.','<h2>Map the current setup</h2><p>Identify the services that must stay available, the acceptable maintenance window and who can restore a backup. A migration plan should include a rehearsal and a rollback decision.</p>','cloud'),
  '/services/automation':article(serviceNames.automation,'Connect business tools and automate recurring tasks.','<h2>Trace a single run</h2><p>Which event starts the workflow? Identify the systems it should update, how duplicates are handled and where a person should intervene after an error.</p>','nodes'),
  '/services/games':article(serviceNames.games,'Scope scripts, server integrations and performance work.','<h2>Describe the player experience</h2><p>For authorized Lua and MySQL work, include the framework if known (FiveM uses options such as QBCore, Qbox and ESX, RedM options include VORP and RSG), versions, dependencies, rights to source assets, resource conflicts and steps to reproduce any slowdown. FiveM product sales require Tebex. This enquiry cannot place an order or unlock content.</p>'+buttons(link(url('store','/games/fivem'),'FiveM →'),link(url('store','/games/redm'),'RedM →'),link(url('store','/#games'),'All games →')),'game'),
  '/services/database':article(serviceNames.database,'Plan a database move, diagnose slow queries and rehearse recovery.','<h2>Plan around the data</h2><p>Tell us the engines, approximate data size and downtime window. Keep production data out of your message.</p>','server'),
  '/services/security':article(serviceNames.security,'Review access permissions, deployment settings and recovery gaps.','<h2>Identify the boundary</h2><p>Start with a list of systems you manage and the roles that need access. We agree on scope before reviewing settings.</p>','support'),
  '/services/maintenance':article(serviceNames.maintenance,'Compare monthly care plans for updates, backups, small fixes and release support.','<h2>Define the maintenance window</h2><p>Identify your platforms, working hours and who can approve a release. Agree on responsibilities before changing a live service.</p>','nodes'),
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
  <p>Start with a short outline. We will agree on scope and timing before work begins.</p>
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
          <p>Yes. Copy your draft and send it through <a href="https://requests.kwelq.com/enquiry">the project form</a>.</p></details>
        <details><summary>Where can I get help with existing work?</summary>
          <p>Reply in your original project thread. Include the step that failed, what you expected and what happened instead.</p></details>
        <a href="/agency/contact">Agency support ↗</a> · <a href="/support/agency">Help centre ↗</a>
      </section><section class="kq-next"><h2>See our work</h2><p>See how we repaired a login, a deployment and a duplicate lead problem in our own test projects.</p><a href="/portfolio">View portfolio ↗</a></section>
    </div>`);
const posts:Pages={...notes,
  '/blog/repair-brief':article('How to brief an AI repair','Turn an unreliable result into a test a developer can repeat.',
    '<h2>Keep the input small</h2><p>Replace customer records with made-up examples. Remove one part at a time until removing more would make the failure disappear.</p><h2>Write a pass condition</h2><p>For an assistant that invents stock levels, give it a catalogue with one missing quantity. A passing answer should flag the missing value. Keep a second example where the quantity is present.</p><h2>Repeat the test</h2><p>Run both examples several times and record which responses meet the condition. Include the model version and any tools it called.</p>','ai'),
  '/blog/workflows':article('What happens when a workflow runs twice?','Plan for retries before connecting an n8n workflow to live records.',
    '<h2>Follow one event</h2><p>Imagine a signup that creates a contact. If the destination saves the contact but its reply times out, a retry could create a duplicate.</p><h2>Give each event an identity</h2><p>Use a stable source event ID and check how the destination handles repeat writes. Try sending the same sample twice in a test environment. Confirm that one contact remains and that the second run has a clear outcome.</p>','nodes')
};
for(const [path,p] of Object.entries(posts))posts[path]={...p,body:p.body+nextStep(path)};
const deliverables:Record<string,string>={
 ai:'A small set of repeatable examples, a proposed fix and a comparison of the results.',
 web:'A responsive implementation plan, a walkthrough of the main task and a browser test checklist.',
 automation:'A workflow map, test events and a recovery plan for interrupted runs.',
 cloud:'A deployment plan, configuration notes and a rollback checklist.',
 games:'A resource specification, dependency list and in-game acceptance checklist.',
 'finish-ai-project':'An inventory of unfinished features, scoped implementation, acceptance tests and a launch and handover checklist.',
 'bug-fixing':'Reproduction steps, cause or findings, an agreed patch where feasible, regression tests and handover notes.',
 consulting:'A decision summary with alternatives, risks and a practical next step.',
 database:'A migration sequence, comparison queries and a rehearsed recovery checklist.',
 security:'A prioritized hardening checklist with ownership and verification steps.',
 maintenance:'An update calendar, health checks and a release log template.'
};
const showcases=`<div class="kq-studies">
<article><small>01 / Kwelq Store</small><h2>From a game to its own site</h2><p>A visitor can explore illustrated game worlds, filter the directory and open the site for FiveM, RedM or Minecraft. Upcoming games are marked. The gallery supports keyboard navigation and reduced motion.</p><a href="https://store.kwelq.com/#games">Try the game directory ↗</a></article>
<article><small>02 / Browser utility</small><h2>Make dependencies visible</h2><p>Our resource planner reads a local list, orders dependencies and flags missing references or loops before a server change. The input stays on the device.</p><a href="https://fivem.kwelq.com/tools/load-order">Try the planner ↗</a></article>
<article><small>03 / Kwelq Support</small><h2>From a question to a guide</h2><p>Search billing and setup guidance, narrow down the problem and open a support ticket when an article is not enough.</p><a href="https://support.kwelq.com/">Explore support ↗</a></article></div>`;
const brief='https://requests.kwelq.com/enquiry#';
const choices=[
 ['finish-ai-project','Finish my AI-built app'],['bug-fixing','Fix a bug in existing code'],['web','Build a site, app or API'],['cloud','Deploy or fix a server'],
 ['ai','Repair an AI feature'],['automation','Automate a workflow'],['games','Customize a game server'],['maintenance','Maintain an existing project'],['unsure','Help me identify the problem']
] as const;
const picker='<div class="pick-help" aria-label="Choose a project need">'+choices.map(([id,label])=>link(id==='games'?url('store','/#games'):brief+id,label+' ↗')).join('')+'</div>';
const topics=Object.fromEntries(Object.entries(services).map(([path,p])=>[path.slice('/services/'.length),p.title]));
const pages:Pages={
  '/services':article('Services','Choose the part of your project you want to build, fix or review.',picker+'<section class="service-finder" hidden><label for="service-filter">Find a service</label><input type="search" id="service-filter" placeholder="Try database, bug or VPS" maxlength="80" autocomplete="off"><p role="status"></p></section>'+directory(services)+expertise+completion),
  ...Object.fromEntries(Object.entries(services).map(([key,p])=>{
    const service=key.slice('/services/'.length);
    const start=link(service==='games'?url('store','/#games'):'https://requests.kwelq.com/enquiry#'+service,service==='games'?'Choose your game ↗':'Request a quote ↗','button');
    const quote=link('/quote#brief-'+key.slice('/services/'.length),'Prepare a brief ↗');
    const extra=key==='/services/ai'?completion:['/services/cloud','/services/games'].includes(key)?expertise:'';
    return [key,{...p,body:processExample(key)+p.body+offer(service)+'<h2>What we can deliver</h2><p>'+esc(deliverables[service]!)+'</p><h2>What to send</h2><p>Describe your goal, current setup, expected result and timing. Redact personal data and secrets. Keep source archives and access credentials private.</p><details><summary>What does it cost?</summary><p>Requesting a quote is free. Scope, complexity, testing and deployment determine the price. If technical investigation requires paid time, we agree on fees first and reuse the findings in the fix.</p></details><details><summary>What happens next?</summary><p>We review the brief, ask for missing details and confirm scope, exclusions and timing. Third-party costs, extra features and ongoing support need separate agreement. Support follows agreed hours.</p></details>'+buttons(start,quote,link('/services','All services'))+extra}];
  })),
  '/about':article('About Kwelq','Kwelq is a technology agency for software development, project repair and infrastructure.',
    '<h2>How we approach a project</h2><p>Start with the task a person needs to complete. Agree on an example that shows what success looks like. Test the smallest useful change against it, then document how to operate and maintain the result.</p><h2>Kwelq Store</h2><p>Explore the game directory and free server planning tools. Paid checkout is unavailable.</p>'+buttons(link(url('store'),'Visit Kwelq Store ↗','button'),link('/legal','Legal information'))),
  '/portfolio':article('Portfolio','See the tests behind three repairs and try three Kwelq tools.',proof+showcases+buttons(link('/services','Explore services ↗'),link('https://requests.kwelq.com/enquiry','Discuss a project ↗','button'))),
  '/blog':article('Blog & resources','Practical notes on software projects, repairs and automation.',directory(posts)+buttons(link(url('docs'),'Read the documentation ↗'))),...posts,
  '/quote':article('Project brief guide','Use this guide to describe the task, the problem and the result you need. Send your finished outline through the project form.',
    enquiry({...topics,finish:'Finish an AI-started site or app'})+
    '<aside class="kq-next"><h2>Existing projects</h2><p>Reply in the original project thread for help with work already under way.</p><a href="/contact">Contact options ↗</a></aside>'),
  '/contact':article('Contact Kwelq','Email Kwelq about website support, privacy or content. Start a project or request a call.',anchors(contact)),
  '/privacy':article('Privacy','How information moves through Kwelq Agency, Store, Docs, Support and client accounts. Updated 23 December 2026.',
    '<h2>Visiting and searching</h2><p>Cloudflare handles web requests to serve and protect these sites. A request includes your IP address, browser headers and the address you visit. Search and filter terms in a URL travel with the request and may appear in browser history and hosting logs. Keep names, account details and private links out of searches.</p>'+
    '<h2>Language and currency</h2><p>English and USD are the defaults. If you choose other settings, a preference cookie stores the two codes for up to 180 days across kwelq.com and its subdomains. Reset clears it. Other currencies use estimated rates. Your browser can request a public USD rate table from jsDelivr, which receives network information such as your IP address. Your amount stays on this page. If you open Google Translate, Google receives the public page address without any search terms or fragments. Browser translation may download a language pack.</p>'+
    '<h2>What stays in your browser</h2><p>When you choose an appearance, this site saves that preference under <code>kwelq.appearance</code> in local storage. Clear site data for each host to remove it. We count views by day, site and public page path. These totals contain no visitor ID, IP address, search term or query string. We do not use tracking cookies. The counter skips browsers that send a Do Not Track or Global Privacy Control signal.</p>'+
    '<p>Draft worksheets stay on the page. The request forms submit only after confirmation. To recover a receipt after reload, the form keeps a random retry identifier, reference and submission time in this tab for up to an hour. Leave out personal information and clear your draft when finished. Your browser may restore form fields. The sites do not open an account, accept uploads or create a customer record from these drafts.</p>'+
    '<h2>Project enquiries, order requests and support tickets</h2><p>When you submit a form on requests.kwelq.com, we store your email, subject, message, reference and time in Cloudflare D1 so the owner can respond and track the request. For game requests we also keep the selected game, request type, service or category, framework or edition, and any version, server stage or timeline you provide. Cloudflare Turnstile checks for automated submissions. An owner-issued private code gives access to the case title, messages, meeting time and status for up to 48 hours. Protect the code. Shared messages are stored with the case. Only send information needed to handle your request. Leave out credentials and payment details. Request history and revisions, including your email address, remain in our records when a request is archived. Saved entries are not edited, so a correction is added as a new entry. If you ask us to delete your details, we can erase these records as described under Your choices.</p>'+
    '<h2>Developer applications</h2><p>When you apply to work with us at requests.kwelq.com/developers, we store your name, email address, the types of work, games and skills you choose, your experience, availability, rate and time zone, your description, and any CV, portfolio, WhatsApp, phone, Discord or social media details you add, in Cloudflare D1. Only the Kwelq owner can read applications. We use them to choose people for work and to contact you about it, by email first. Your CV stays with the service you link to, so you can remove or change it there. We also keep our own notes and the status of your application. Cloudflare Turnstile checks for automated submissions. Applications are kept until we delete them or you ask us to.</p>'+
    '<h2>Client accounts</h2><p>You can sign in at client.kwelq.com with your email address. We send an eight-digit code through Brevo, our email provider. It works for 10 minutes and there is no password. The first time you verify your address, we create an account. The account holds a protected fingerprint of your email address, the dates it was created and verified, and a name if you add one. Requests you send or link to the account keep your email address, messages and status as described above. Cloudflare Turnstile checks the sign-in form, and each attempt keeps a protected fingerprint of your IP address to limit abuse. Two necessary cookies support sign-in and last up to 30 minutes. Accounts do not expire automatically, and saved requests are kept until they are erased on request. To ask about your account or its data, email <strong>support@kwelq.com</strong> from the address you sign in with.</p>'+
    '<h2>Feedback and local tools</h2><p>Guide votes are grouped by page and day. When you send a review at requests.kwelq.com/review, we store the name to show, your country, rating, review, email address and the note that helps us find your order. We check that you are a customer. After approval, our sites show the name, country, product or service, rating, review and any reply from us. Your email address and note stay private. You can withdraw a review by writing to <strong>support@kwelq.com</strong> from the same address, or in your case if you sent it there. The Store keeps saved tool data and your slideshow pause preference (<code>kq.pause</code>) in browser storage. Clear site data to remove them. Resource lists and checklists run on your device.</p><h2>Email and retention</h2><p>Email is separate from the site. If you write to us, your address, message and any attachments pass through mail providers so we can read and respond to your request. Mail sent to <strong>support@kwelq.com</strong> is also copied to the private console we use to reply. The copy holds your address, name, subject, message text and attachment names, in Cloudflare D1. Replies from the console are sent through Brevo and kept with the conversation. These copies are not deleted automatically, but we can erase them on request. Messages can remain in mailboxes and backups. Hosting and mail providers may keep technical records for operations and security. The site code keeps no search database.</p>'+
    '<h2>Your choices</h2><p>To ask about access, correction or deletion, email <strong>support@kwelq.com</strong> with the site and approximate date. Write from the address the records use, because we need to verify the request. When we erase your details, we remove the requests, orders, case messages, reviews, meetings, developer applications and support mail stored under your address in our private console. A client account is removed separately. We may keep order records we need for accounts or tax, and a block on an address that was used for abuse. We also keep the time of the erasure and the number of records removed, without your address. Copies in mailboxes, email provider logs and backups are not removed by this step. Leave out sensitive information. Following a link to another service takes you to its own privacy practices.</p>'+link('/contact','Contact Kwelq →')),
  '/legal':article('Legal information','Kwelq publishes these four informational sites under the Kwelq name. Updated 21 December 2026.',
    '<h2>Scope</h2><p>Kwelq Agency describes services, Kwelq Store illustrates game categories, Kwelq Docs provides guides and Kwelq Support explains where to get help. These pages do not take orders, collect payment or deliver products.</p>'+
    '<h2>Credits and rights</h2><p>Game and service names identify topics and belong to their respective owners. Their appearance does not imply sponsorship, partnership or endorsement. Kwelq is independent of Rockstar Games and Cfx.re.</p>'+
    '<p>Circle Flags by HatScripts is provided under the MIT License. Currency estimates use the open exchange rates published by Fawaz Ahmed. The original price and transaction currency take precedence.</p>'+
    '<p>DM Sans and Barlow Condensed are distributed under the SIL Open Font License. The site software includes Hono and Zod under the MIT License. The respective notices accompany the files.</p>'+
    '<h2>Report a concern</h2><p>For a content correction or rights concern, send the page address, a description and your connection to the material to <strong>support@kwelq.com</strong>. Do not attach identity documents or private project files.</p>'+buttons(link('/privacy','Privacy'),link('/terms','Terms'))),
  '/terms':article('Terms of use','These terms cover browsing the four Kwelq sites. Updated 23 December 2026.',
    '<h2>Using the examples</h2><p>Service descriptions, code and guides are for information. Check an example against your own environment and permissions before using it. Respect the rights of authors and the licences that accompany third-party materials.</p>'+
    '<h2>Service availability</h2><p>Send project enquiries, meeting requests, product requests and support tickets through requests.kwelq.com. Meetings require confirmation. Eligible customers may share feedback from a private case. Developers can apply at requests.kwelq.com/developers. An application is not a job offer or a contract. A request does not place a paid order. Do not enter sensitive information, upload files, interfere with other visitors or try to bypass access controls.</p>'+
    '<h2>Orders and other services</h2><p>No purchase, subscription or service agreement is made here. For an existing purchase, consult the receipt and the original seller or payment provider for support and refund terms. These pages do not change existing agreements or mandatory consumer rights. External services set their own terms.</p>'+
    buttons(link(url('support','/orders'),'Existing order help ↗'),link('/contact','Contact Kwelq')))
};
export default site('agency',article('Finish AI-built projects and fix existing code','Complete an unfinished website or app, diagnose a bug or deploy existing software with Kwelq.',
  `<div class="studio">${ribbons}<section class="hero wrap"><div><span class="overline">Kwelq / Technology agency</span>
  <h1>Finish your AI-built website or app.<br><em>Fix broken code.</em></h1>
  <p class="lead">Stuck on login, missing data or a failed launch? We diagnose the issue, repair your code and deploy your app to a VPS. Monthly care is available after launch.</p>
  ${buttons(link('https://requests.kwelq.com/enquiry','Get help with my project ↗','button'),link(brief+'cloud','Deploy my app ↗'))}
  <nav class="problem-links" aria-label="Quick project help">${picker}<a href="https://requests.kwelq.com/ticket">Get support ↗</a></nav></div>${sculpture}</section></div>`+
  '<section class="wrap"><h2>What do you need?</h2>'+picker+
  '<div class="kq-cards quote-options"><article><small>01 / Diagnosis</small><h3>Find the cause</h3><p>Show us one broken action. Get a test result and a plan for the repair.</p><a href="/services/bug-fixing">See diagnostic scope →</a></article>'+
  '<article><small>02 / Deployment</small><h3>Get your app online</h3><p>Move one app to a VPS and check that it comes back after a restart.</p><a href="/portfolio#restart">See the deployment test →</a></article>'+
  '<article><small>03 / After launch</small><h3>Keep it running</h3><p>Choose monthly support for updates, backups and small fixes.</p><a href="/services/maintenance#monthly-care">Compare monthly plans →</a></article></div></section><section class="practice wrap"><div><span class="overline">Expertise</span><h2>Services</h2>'+link('/services','All services ↗')+
    '<div class="sequence" aria-hidden="true">'+Object.values(services).map(p=>icon(p.icon)).join('')+'</div>'+'</div>'+directory(services)+'</section>'+
  expertise+completion+journey+help+closing('agency')),pages);
