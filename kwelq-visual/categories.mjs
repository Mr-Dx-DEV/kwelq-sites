import registry from '../apps/store/games.json' with {type:'json'};
// Navigation vocabulary only. Categories are never stock or selling permissions.
export const games=Object.fromEntries(Object.values(registry).filter(g=>g.visible).sort((a,b)=>a.order-b.order).map(g=>[g.id,[g.name,Object.values(g.categories)]]));
// Use native disclosures so keyboard, touch and script-free navigation agree.
export function gameMenu(d,game) {
  const [name,labels] = games[game];
  const section = d.createElement('section');
  section.className = 'wrap kq-categories';
  section.innerHTML = `<a href="/store/#games">← All games</a>
    <h1></h1><p>No products are listed and purchases are closed.</p>
    <div class="kq-options"></div>
    <a href="/support/">Visit support ↗</a>`;
  section.querySelector('h1').textContent = name+' categories';
  for (const label of labels) {
    const item = d.createElement('details');
    item.setAttribute('name','game-category');
    item.innerHTML = '<summary><strong></strong><span>0 items</span></summary><p></p>';
    item.querySelector('strong').textContent = label;
    item.querySelector('p').textContent = name+' · '+label+' — No listings. Downloads and purchases are unavailable.';
    section.querySelector('.kq-options').append(item);
  }
  return section;
}
