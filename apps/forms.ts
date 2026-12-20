import { escapeHtml as esc } from './escape';

export function draft(label:string, topics:string[]) {
  // No field names, network destination, persistence or submission control.
  return `<form class="draft" autocomplete="off">
    <h2>${label}</h2><p>This tool checks the topic and text length in your browser. It does not send or save your notes. Omit personal information, credentials and order numbers.</p>
    <label>Topic<select required><option value="">Choose a topic</option>${topics.map(t=>'<option>'+esc(t)+'</option>').join('')}</select></label>
    <label>Details<textarea required minlength="20" maxlength="1200" rows="5" placeholder="What should happen? What is unfinished or going wrong? Write 20 to 1,200 characters."></textarea></label>
    <label hidden>Leave blank<input tabindex="-1" aria-hidden="true"></label>
    <noscript><p>Enable JavaScript to check your draft.</p></noscript>
    <button type="button" disabled>Check draft</button> <button type="reset">Clear</button>
    <output id="draft-feedback" aria-live="polite"></output></form>`;
}
