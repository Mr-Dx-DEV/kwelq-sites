// Every game has its own site. This maps the Store's old game addresses to pages there.
// shops/check.mjs confirms that each target page exists.
const views={'':'/',store:'/products',services:'/custom-work',servers:'/custom-work',free:'/free',guides:'/guidelines',support:'/support',status:'/track'};
// Categories whose name changed when they moved. '' means the site has no such section.
const renamed={'free-assets':'free','mlos-maps':'maps'};
const perGame={
 fivem:{'ui-and-hud':'scripts',bundles:'server-packs',props:'','in-game-items':''},
 redm:{props:'',vehicles:'wagons',clothing:'outfits'}
};
export const gameSite=id=>'https://'+id+'.kwelq.com';
export function viewPath(id,view){
 if(!Object.hasOwn(views,view))return;
 return view==='servers'&&Object.hasOwn(perGame,id)?'/server-packs':views[view];
}
export function categoryPath(id,key){
 const slug=perGame[id]?.[key]??renamed[key]??key;
 return slug?'/'+slug:'/products';
}
