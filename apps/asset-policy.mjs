import './store/art.mjs';
import { readFileSync, realpathSync, lstatSync } from 'node:fs';
import { TextEncoder } from 'node:util';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import tools from '../scripts/tools.cjs';
const {transformSync}=tools.tool('esbuild');
import media from './media.json' with {type:'json'};
import {publicMedia} from './public-media.mjs';
import { SECRET_PATTERNS, MAX_FILE_BYTES } from '../scripts/screen.mjs';

export const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
export const targets=['agency','docs','support','store'];
// No application in this release has a database login, an identity seed or
// a configured payment endpoint. Never include a matching value in errors.
const forbiddenDefaults=[
  // Public releases have no identity, messaging, model, payment or storage bindings.
  /\b(?:ACCESS_OWNER_SUBJECT|NEXTAUTH_SECRET|AUTH_SECRET|DATABASE_URL|DB_PASSWORD|ADMIN_PASSWORD|GOOGLE_CLIENT_SECRET|GOOGLE_API_KEY|DISCORD_CLIENT_SECRET|AGENCY_(?:DB|FROM|NOTIFY_TO|DELIVERY|INTAKE_ENABLED)|BREVO_API_KEY|EMAIL_API_KEY|RESEND_(?:API_KEY|WEBHOOK_SECRET)|TURNSTILE_SECRET_KEY|TEBEX_(?:SECRET_KEY|WEBHOOK_SECRET)|STRIPE_SECRET_KEY|OPENAI_API_KEY|CLOUDFLARE_API_TOKEN|GITHUB_TOKEN)\b/i,
  /\b(?:private_cv|private_notes|agency_enquiries|agency_outbox|agency_history|fictionalPDF|syntheticInbox|sampleFeedback|projectsDesk|overviewDesk|requestsDesk|ownerSettings)\b|%PDF-1|owner\.invalid/i,
  /(?:api\.openai\.com|api\.brevo\.com|api\.resend\.com|(?:api|buy|checkout)\.stripe\.com|headless\.tebex\.io)\b/i,
  /\b(?:ADMIN_(?:USER(?:NAME)?|EMAIL|PASS(?:WORD)?|HASH)|DEFAULT_ADMIN|NEXTAUTH_SECRET|RESEND_API_KEY|DATABASE_URL|DB_(?:USER|PASS(?:WORD)?))\b["']?\s*[:=]/i,
  /\b(?:mysql|mariadb|postgres(?:ql)?):\/\/[^/\s]+:[^/\s]+@/i,
  /\binsert\s+(?:ignore\s+)?into\s+[\x60"']?(?:users|admins|administrators)\b/i,
  /\b(?:re_[A-Za-z0-9_-]{20,}|[rs]k_(?:live|test)_[A-Za-z0-9]{12,})\b/,
];
export function screen(bytes,name){
  const text=bytes.toString('utf8');
  if((typeof bytes==='string'?new TextEncoder().encode(bytes).length:bytes.length)>MAX_FILE_BYTES ||
    forbiddenDefaults.some(r=>r.test(text)) || SECRET_PATTERNS.some(r=>r.test(text)) ||
    /synthetic-demo|review-demo|Demo fixture|inventory\.json|__N3X_DRAFTS__|n3x\.tebex\.io|cloudfront\.net|\/api\/v2\/|images\/(products|articles)\/|COMMERCE_ENABLED|SESSION_SECRET|pending-owner-verification|[\w.%+-]+@[\w.-]+\.(com|net|org)\b(?!example)/i.test(text.replaceAll('name@example.com','').replaceAll('>support@kwelq.com<','><')))
    throw Error('Private or unsupported content: '+name);
}
export function safe(path) {
  if(realpathSync.native(path)!==resolve(path)||lstatSync(path).isSymbolicLink()) throw Error('Unexpected link: '+path);
}
export function assets(id){
  const sources={'appearance.js':'apps/appearance.js','site.js':'apps/site.js','site.css':'apps/site.css',...(id==='agency'?{'freelance-reviews.js':'apps/freelance-reviews.js'}:{})};
  const files=new Map();
  for(const {file,sites,sha256} of media){
    const scope=[id];
    if(!scope.some(key=>publicMedia[key].includes(file))) continue;
    if(!/^[a-z0-9-]+\.(webp|jpg|woff2|txt)$/.test(file) ||
      scope.some(key=>publicMedia[key].includes(file)&&!sites.includes(key))) throw Error('Invalid media scope');
    const path='apps/media/'+file;
    safe(path);
    const data=readFileSync(path);
    if(sha(data)!==sha256) throw Error('Unexpected media digest '+file);
    screen(data,file);
    files.set('assets/'+file,data);
  }
  for(const [name,path] of Object.entries(sources)){
    safe(path);
    const data=readFileSync(path);
    let bytes=data;
    if(name==='site.css'||name==='site.js'){
      const scope=[id];
      const store=scope.includes('store'), agency=scope.includes('agency');
      const visual='kwelq-visual/';
      const extras=name==='site.js' ? [
        'apps/updates.js','apps/reviews.js','apps/dots.js','apps/welcome.js','apps/live.js','apps/chat.js',...(agency?['apps/agency/theme.js']:[]),
        ...(agency||store?[visual+'motion.js']:[]),
        ...(store?[visual+'game-filter.js','apps/store/showcase.js','apps/store/catalogue.js']:[]),
        'apps/region/index.js'
      ] : [
        ...scope.map(site=>'apps/'+site+'/theme.css'),'apps/updates.css','apps/reviews.css','apps/live.css','apps/chat.css','apps/dots.css','apps/welcome.css',
        ...(store?['kwelq-classic/classic.css']:[]),
        ...(agency||store?[visual+'site.css',visual+'details.css']:[]),
        visual+'identity.css',
        ...(store?[visual+'showcase.css',visual+'storefront.css','apps/store/showcase.css','apps/store/catalogue.css']:[]),
        ...(scope.includes('docs')||scope.includes('support')?[visual+'guides.css']:[]),
        'apps/region/style.css'
      ];
      const themes=extras.map(path=>{
        safe(path);
        let content=readFileSync(path,'utf8');
        if(path==='apps/region/index.js'){
          const regional=file=>{
            const input='apps/region/'+file;
            safe(input);
            return readFileSync(input,'utf8').replaceAll('\r\n','\n');
          };
          const data=Object.fromEntries(['flags','rates','labels'].map(k=>[k,JSON.parse(regional(k+'.json'))]));
          content='/*! Circle Flags · '+regional('LICENSE.md')+' */\n'+content.replace('=KQ_REGION_DATA;',()=>'='+JSON.stringify(data)+';');
        }
        return content;
      });
      bytes=[data.toString('utf8'),...themes].join(name==='site.js'?'\n;':'\n');
      // Check the readable input too. Compaction must never mask a blocked marker.
      screen(bytes,name);
      const css=name==='site.css';
      bytes=transformSync(bytes,css?{loader:'css',minifyWhitespace:true,target:'es2022'}:
        {loader:'js',minify:true,target:'es2022'}).code;
    }
    screen(bytes,name);
    files.set('assets/'+name,bytes);
  }
  return files;
}
