// The form lives on requests.kwelq.com. This section only says who can apply and links to it.
const kinds=[
  ['Game scripts and UI','Lua resources, frameworks, menus and HUDs.'],
  ['Maps, vehicles and clothing','MLOs, props, handling, liveries and outfits.'],
  ['Minecraft plugins and mods','Paper, Spigot, Fabric or Forge projects.'],
  ['Web, bots and servers','Websites, APIs, Discord bots, hosting and databases.']
];
export function developers(site) {
  const scope=site==='agency'?'Kwelq Agency':'Kwelq Store';
  return `<section class="wrap kq-developers" id="developers" tabindex="-1">
    <div><span class="overline">${scope}</span><h2>Work with us as a developer</h2>
    <p>Tell us what you build and add your CV or portfolio link. We keep your application on our list and email you when a job fits. Applying is free and does not promise work.</p>
    <p><a class="button" href="https://requests.kwelq.com/developers">Apply as a developer ↗</a></p></div>
    <ul class="kq-kinds">${kinds.map(([name,text])=>`<li><h3>${name}</h3><p>${text}</p></li>`).join('')}</ul></section>`;
}
