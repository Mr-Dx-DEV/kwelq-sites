import {escapeHtml as esc} from '../escape';
import {draft} from '../forms';

const guidance:Record<string,string>={
  web:'Which task should a visitor complete? Describe the screens and how the task should work on a phone.',
  ai:'Give a sample question, the incorrect answer and the result you expected.',
  automation:'What starts the workflow? List the tools involved and what should happen if it runs twice.',
  cloud:'Describe the current setup, the change you need and how you would check recovery.',
  games:'Name the framework and describe the player action, the issue and the expected result.',
  consulting:'Which decision or issue needs a second look? Include the options and constraints.',
  finish:'What works so far? Describe one unfinished feature and how you would test it.'
};

export function enquiry(services:Record<string,string>){
  const topics=[...Object.values(services),'Developer request','SEO or marketing enquiry','Website performance','Existing project support','Other need or problem'];
  const guides=Object.entries(services).map(([slug,title])=>{
    const hint=guidance[slug];
    if(!hint)throw Error('Missing service brief guidance');
    return `<p id="brief-${esc(slug)}" tabindex="-1"><strong>${esc(title)}</strong>${esc(hint)}</p>`;
  }).join('');
  return `<section class="kq-intake" data-intake="closed" aria-labelledby="intake-title">
  <span class="overline">Project planning</span><h2 id="intake-title">What to include in a brief</h2>
  <p data-availability>Start with the task and who needs to complete it. Describe what happens now, what should change and how to check the result. Note any budget or timing constraints.</p>
  <p>New enquiries are closed. This page cannot send a brief or request a quote.</p></section>
  <section class="intake-draft" id="draft-check" tabindex="-1"><h2>Organise your notes</h2>
  <p>Choose a topic for guidance. Copy your notes before leaving this page.</p>
  <div class="brief-guides" aria-live="polite">${guides}</div>
  ${draft('Project brief',topics)}</section>`;
}
