import {escapeHtml as esc} from '../escape';
import {link} from '../ui';

// The owner's freelance services, with the pictures made for them. Each one stands on the service page it belongs to.
type Gig={title:string,card:string,pictures:[string,string][],heading:string,intro:string,fixes:[string,string][],levels?:[string,string][],works?:string};
const gigs:Record<string,Gig>={
  'finish-ai-project':{title:'Fix and finish AI-built projects',card:'Bugs, login, database and launch problems in apps made with Lovable, Bolt, Replit, Cursor or Claude.',
    pictures:[['sv-ai-project','Fix and finish an unfinished AI project: debug, finish and deploy'],['sv-ai-scope','Six areas we repair: interface, database, login, APIs, builds and code cleanup']],
    heading:'What we can fix',intro:'We look for the cause first, then change only what needs changing. Every agreed fix is tested and written down.',
    fixes:[['Interface bugs','Broken components, React and TypeScript errors and blank screens.'],['Supabase and database','Access rules, failing queries, schema mismatches, Firebase and MySQL.'],['Login and accounts','Sign-up, OAuth redirects, sessions and protected pages.'],['APIs and backend','REST endpoints, webhooks, CORS and outside services.'],['Builds and hosting','Failing production builds, environment variables and hosting settings.'],['Code cleanup','Tangled generated code turned into something you can maintain.']],
    levels:[['Quick bug fix','One specific bug or error in your site or app.'],['App rescue','Up to three agreed issues in the code, database, API or login.'],['Launch ready','Harder faults, the agreed missing features, a test and the deployment.']],
    works:'Lovable · Bolt · Replit · Supabase · Cursor · Claude · ChatGPT · Codex · React · Next.js · Node'},
  consulting:{title:'VPS, RDP and server repair',card:'Remote help for Windows and Linux servers: connections, firewall, DNS, databases and slow machines.',
    pictures:[['sv-server-repair','Fix VPS, RDP and server issues on Windows and Linux'],['sv-server-scope','Six areas we support: VPS, remote access, Windows and Linux, network, database and performance']],
    heading:'Remote server support',intro:'Send the error and a short description. We confirm the scope before anyone touches the server.',
    fixes:[['VPS setup and repair','Broken services, startup errors and unstable settings.'],['RDP and remote access','Failed logins, blocked ports and permissions.'],['Windows and Linux','Windows Server, Ubuntu, packages and services.'],['Network, DNS and firewall','DNS records, firewall rules and port forwarding.'],['Database and hosting','MySQL, PostgreSQL, web stacks and app dependencies.'],['Performance','High CPU or memory use and poor stability.']],
    levels:[['Quick IT fix','One clear fault on one machine.'],['Server rescue','Several related faults that keep a server from working.'],['Advanced support','Larger repairs, a new setup or performance work.']],
    works:'Windows Server · Ubuntu · Linux · RDP · MySQL · Nginx · DNS'},
  cloud:{title:'Deploy your website, app or AI project',card:'From your code to a live address, with domain, database, Docker, Nginx and SSL set up.',
    pictures:[['sv-deploy','Deploy your website, app or AI project to a VPS or the cloud'],['sv-deploy-steps','From code to live: build, deploy and test'],['sv-deploy-scope','VPS, cloud, database, DNS and SSL']],
    heading:'What a deployment covers',intro:'Bring a repository or a project folder. We put it online and check it with you.',
    fixes:[['VPS or cloud','Prepare the server and run the app on it.'],['Docker and Nginx','Containers, reverse proxy and automatic restart.'],['Domain and DNS','Point your domain at the app.'],['SSL','HTTPS that renews by itself.'],['Database','Create it, connect it and move your data.'],['Check after launch','Test the live address and hand over notes.']],
    works:'GitHub · Docker · Nginx · Linux and Windows VPS · Cloudflare'},
  automation:{title:'Build and fix n8n workflows',card:'AI agents, Gmail, Google Sheets, Telegram, Discord and API automations, built new or repaired.',
    pictures:[['sv-n8n','Build and fix n8n workflows'],['sv-n8n-scope','Twelve kinds of work we automate with n8n'],['sv-n8n-repair','A broken workflow before the repair and the same workflow running after it']],
    heading:'What we can automate',intro:'New workflows and repairs of the ones that stopped. We run each workflow with sample records before handover.',
    fixes:[['New n8n workflows','From an idea to a running flow.'],['Workflow repair','Failed runs, login errors, wrong data and stuck steps.'],['AI agents','OpenAI, Claude and Gemini steps that can use your tools.'],['Gmail and Google Sheets','Sort, reply, log and report.'],['Telegram and Discord','Bots, alerts and notifications.'],['APIs, webhooks and databases','Connect other apps and keep records in step.'],['Your own n8n server','n8n installed on your VPS.'],['Monthly care','We can look after your workflows by the month.']],
    works:'n8n · OpenAI · Claude · Gemini · Gmail · Google Sheets · Telegram · Discord'}
};
// The game sites hold their own packages and prices in shops/shared/js/services.js.
const games=[
  ['FiveM','kq-fivem-896','ESX, QBCore and Qbox servers: repairs, optimization, full setup and custom scripts.','https://fivem.kwelq.com/custom-work'],
  ['RedM','kq-redm-896','VORP and RSG servers: repairs, optimization, full setup and custom scripts.','https://redm.kwelq.com/custom-work']
] as const;

const image=(name:string,alt:string)=>`<img src="/${name}.webp" width="1280" height="769" alt="${esc(alt)}" loading="lazy">`;
export const popular=`<div class="kq-cards gig-cards">${Object.entries(gigs).map(([id,g])=>
  `<article>${image(g.pictures[0]![0],g.pictures[0]![1])}<h3>${esc(g.title)}</h3><p>${esc(g.card)}</p>${link('/services/'+id,'See the service →')}</article>`).join('')}${games.map(([name,file,text,to])=>
  `<article><img src="/${file}.webp" width="896" height="504" alt="" loading="lazy"><h3>${name} server work</h3><p>${esc(text)}</p>${link(to,'See '+name+' services ↗')}</article>`).join('')}</div>`;

export function gig(id:string){
  if(id==='games')return `<section class="offer-block gig"><h2>Server repair, setup and scripts</h2><p>Each game site lists its packages and takes your request.</p><div class="kq-cards gig-cards">${games.map(([name,file,text,to])=>
    `<article><img src="/${file}.webp" width="896" height="504" alt="" loading="lazy"><h3>${name}</h3><p>${esc(text)}</p>${link(to,'See '+name+' services ↗')}</article>`).join('')}</div></section>`;
  const g=Object.hasOwn(gigs,id)?gigs[id]:undefined;
  if(!g)return '';
  return `<section class="offer-block gig"><h2>${esc(g.title)}</h2><div class="gig-pictures">${g.pictures.map(([name,alt])=>image(name,alt)).join('')}</div>
    <h3>${esc(g.heading)}</h3><p>${esc(g.intro)}</p><ul class="gig-fixes">${g.fixes.map(([name,text])=>`<li><strong>${esc(name)}</strong><span>${esc(text)}</span></li>`).join('')}</ul>
    ${g.levels?`<h3>Three sizes of job</h3><div class="kq-cards">${g.levels.map(([name,text],i)=>`<article><small>0${i+1}</small><h3>${esc(name)}</h3><p>${esc(text)}</p></article>`).join('')}</div>`:''}
    ${g.works?`<p class="gig-works"><strong>Works with</strong> ${esc(g.works)}</p>`:''}${link('https://requests.kwelq.com/enquiry#'+id,'Ask about this service ↗')}</section>`;
}
