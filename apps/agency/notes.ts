import {article,link,type Pages} from '../ui';
export const notes:Pages={
 '/blog/rescue-a-prototype':article('When an AI prototype loses your changes','A working sign-in screen can hide an unfinished save path. Test one round trip before adding more features.',
 '<h2>Demonstration · a disappearing task</h2><p>Imagine a dashboard that adds a card as soon as you press Save. The card disappears after refresh. An updated screen proves the display changed. It tells us little about storage.</p>'+
 '<h2>Reproduce it safely</h2><ol><li>Use a sandbox and a disposable task called Test A. Save it once and reload.</li><li>In a second session for the same test account, check the task list. Does Test A appear exactly once?</li><li>Turn the sandbox offline. Save Test B. A working app keeps the input, explains the failure and lets you retry.</li></ol>'+
 '<h2>Trace the boundary</h2><p>If no request left the page, connect the button to the save handler. If a request failed, check validation and session state. If the write succeeded, compare the list query and workspace. Show success only after durable storage confirms the write. Repeat all three checks after the change.</p>','code'),
 '/blog/deployment-differences':article('Works locally, fails on the VPS','Compare one release in two environments, then rehearse a rollback without losing data.',
 '<h2>Demonstration · the missing setting</h2><p>Use a disposable staging build with a required PUBLIC_ORIGIN setting. Record the runtime, build command, working directory and expected URL. Never paste an environment dump into a ticket.</p>'+
 '<ol><li>Start with the setting present and check the generated callback URL against the expected origin.</li><li>Remove it in the test environment. The application should stop with a clear configuration error before accepting traffic.</li><li>Restore the setting, restart and retest the callback and a static asset through the reverse proxy.</li></ol>'+
 '<h2>Plan the return trip</h2><p>Keep the previous artifact and its configuration together. If a health or login check fails, switch traffic back and repeat the same checks. Rehearse database compatibility separately. Reverting a build does not undo a data migration.</p>','cloud'),
 '/blog/check-game-update':article('Before a FiveM resource update','Record the exact build and framework before changing server resources.',
 '<h2>Build a version matrix</h2><p>List the tested server artifact, game build, framework, inventory, database adapter and resource versions. Record their dependencies in order. Mark unknown combinations untested.</p>'+
 '<h2>Run a clean comparison</h2><p>In an authorized test environment, record a join, a save and a reconnect on the old build. Change one resource. Repeat with two test roles and compare saved state, UI and logs. Keep identifiers out of shared excerpts.</p>'+
 '<h2>Stop conditions</h2><p>Stop on missing records, changed permissions or a new startup error. Rehearse restoring compatible resource versions and data on the test copy. Ask the original seller about licence or entitlement issues.</p>','game')
};
export const topics:Record<string,string>={'repair-brief':'ai',workflows:'automation','rescue-a-prototype':'finish-ai-project','deployment-differences':'cloud','check-game-update':'games'};
export function nextStep(path:string){
 return link('https://requests.kwelq.com/enquiry#'+topics[path.slice(6)],'Get help with this problem ↗','button');
}
