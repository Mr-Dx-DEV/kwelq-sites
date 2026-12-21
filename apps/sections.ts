export { reviewPanel as reviews, serviceNames } from './review-panel.mjs';
import { banner } from './identity';
import { url } from './ui';
import { developers } from '../kwelq-visual/developers.mjs';

// Static, first-party templates only. Resolve cross-site anchors before rendering.
export function anchors(html:string) {
  return html.replace(/href="\/(agency|store|docs|support)(\/[^"]*)"/g,
    (_,site:'agency'|'store'|'docs'|'support',path:string)=>'href="'+url(site,path)+'"');
}

export function closing(site:'agency'|'store'){
  const copy=site==='store'?
    '<h2>Need a custom build?</h2><p>Describe the feature you need, your platform and how it should work.</p><a href="'+url('agency','/services')+'">Explore services ↗</a>':
    '<h2>Plan your project</h2><p>Share your goal and the result you need. We’ll review the scope with you.</p><a href="https://requests.kwelq.com/enquiry">Start a project ↗</a>';
  return developers(site)+'<section class="kq-signature wrap">'+banner+'<div>'+copy+'</div></section>';
}
