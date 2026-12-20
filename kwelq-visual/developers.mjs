// Informational only. No application endpoint or uploads.
export function developers(site) {
  const agency=site==='agency';
  const scope=agency?'Kwelq Agency':'Kwelq Store';
  const examples=agency?'web apps, automation or infrastructure':'Lua, NUI or game server tooling';
  return `<section class="wrap kq-developers" id="developers" tabindex="-1">
    <div><span class="overline">${scope}</span><h2>Developer applications</h2>
    <p>Applications are closed. This site cannot receive CVs or portfolio links.</p></div>
    <div><h3>Project experience</h3><p>For work in ${examples}, describe the problem, your role and the result. Keep client information private.</p>
    </div></section>`;
}
