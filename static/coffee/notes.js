(()=>{
const $=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s))
const notes=$('#notes'),cards=many('#notes article'),finder=$('.finder')
let active=cards[0],area=active.dataset.area,map,base,pins
const compact=()=>matchMedia('(max-width:850px)').matches
const locationOf=el=>[+el.dataset.lat,+el.dataset.lon]
const bounds={xindian:[[24.966,121.523],[24.994,121.556]],kyoto:[[34.96,135.70],[35.055,135.82]]}
const names={xindian:'New Taipei City',kyoto:'Kyoto'}
const fits=()=>cards.filter(c=>c.dataset.area===area)
const path=new URL('.',document.currentScript.src)
const trigger=finder.querySelector('button'), places=$('#places')
function menu(open){
 places.hidden=!open
 trigger.setAttribute('aria-expanded',String(open))
}
trigger.onclick=()=>menu(places.hidden)
document.addEventListener('click',e=>{if(!finder.contains(e.target))menu(false)})
finder.addEventListener('focusout',e=>{if(e.relatedTarget&&!finder.contains(e.relatedTarget))menu(false)})
const countries=new Map()
for(const card of cards){
 const {country,city}=card.dataset
 if(!countries.has(country))countries.set(country,new Map())
 const towns=countries.get(country)
 if(!towns.has(city))towns.set(city,[])
 towns.get(city).push(card)
}
function choice(parent,label,action){
 const button=document.createElement('button')
 button.type='button'
 button.textContent=label
 button.onclick=()=>{
  menu(false)
  trigger.focus({preventScroll:true})
  action()
 }
 parent.append(button)
 return button
}
function showArea(key){
 if(map)setArea(key)
 else hideNotes()
}
places.querySelector('button').onclick=()=>{menu(false);trigger.focus();showArea('world')}
for(const [country,towns] of countries){
 const group=document.createElement('div')
 group.setAttribute('role','group')
 group.setAttribute('aria-label',country)
 const title=document.createElement('strong')
 title.textContent=country
 group.append(title)
 places.append(group)
 for(const [city,stores] of towns){
  const key=stores[0].dataset.area
  const cityButton=choice(group,city,()=>showArea(key))
  cityButton.dataset.view=key
  const list=document.createElement('div')
  list.setAttribute('role','group')
  list.setAttribute('aria-label',city+' roasters')
  group.append(list)
  for(const card of stores){
   const button=choice(list,card.querySelector('h2').textContent,()=>{
    select(card,true)
    notes.scrollIntoView({block:'nearest',behavior:'smooth'})
   })
   button.dataset.store=card.dataset.id
  }
 }
}
function reflect(){
 const current=notes.hidden?area:active.dataset.id
 trigger.querySelector('span').textContent=notes.hidden?(area==='world'?'Find a roaster':names[area]):active.querySelector('h2').textContent
 for(const b of places.querySelectorAll('button')){
  if((b.dataset.view||b.dataset.store)===current)b.setAttribute('aria-current','true')
  else b.removeAttribute('aria-current')
 }
}
function select(card,move=false){
 const opening=notes.hidden
 notes.hidden=false
 active=card
 cards.forEach(c=>c.hidden=c!==active)
 reflect()
 if(!map)return
 if(area!==card.dataset.area||move){setArea(card.dataset.area,true);return}
 if(opening&&!compact())fit()
 drawPins()
}
function drawPins(){
 pins.clearLayers()
 const world=area==='world',short=compact()
 const visible=world?Object.keys(bounds).map(city=>cards.find(c=>c.dataset.area===city)):fits()
 for(const c of visible){
  const city=c.dataset.area,chosen=!notes.hidden&&!world&&active===c
  const title=world?names[city]:c.querySelector('h2').textContent
  const html=world?String(cards.filter(a=>a.dataset.area===city).length):'<svg aria-hidden="true"><use href="#cup"/></svg>'
  const m=L.marker(locationOf(c),{icon:L.divIcon({className:'pin'+(chosen?' active':''),html,iconSize:[35,35]}),title}).addTo(pins)
  m.getElement().setAttribute('aria-label',title)
  const side=world?(short?(city==='kyoto'?'top':'bottom'):(city==='kyoto'?'right':'left')):short?(city==='xindian'?'bottom':'top'):'right'
  const offset=side==='right'?[17,0]:side==='left'?[-17,0]:side==='bottom'?[0,17]:[0,-17]
  if(short&&!world&&c.dataset.id==="R002"&&map.getSize().x<440)offset[0]=28
  m.bindTooltip(title,{permanent:true,direction:side,offset,className:'shop'+(chosen?' on':''),opacity:1})
  m.on('click',()=>world?setArea(city):select(c))
 }
}
function fit(){
 const w=map.getSize().x,h=map.getSize().y
 const panel=compact()||notes.hidden?0:notes.offsetWidth+52
 const center=area==='world'? [30,128]:L.latLngBounds(fits().map(locationOf)).getCenter()
 const points=area==='world'?[[6,104],[52,154]]:fits().map(locationOf)
 map.setMinZoom(0);map.setMaxZoom(20)
 const z=map.getBoundsZoom(L.latLngBounds(points),false,[panel+(compact()?112:Math.min(335,w-panel-150)),area==='world'?50:compact()?190:212])
 const max=area==='world'?4:area==='kyoto'?13.65:17.1
 const zoom=Math.min(z,max)
 streetExit=zoom-0.32
 map.setMinZoom(area==='world'?Math.max(0,zoom-2):streetExit)
 map.setMaxZoom(area==='world'?7:max+1.35)
 const dx=compact()||area==='world'?0:(panel+78)/2
 const shift=map.project(center,zoom).add([dx,compact()?-16:-8])
 map.setView(map.unproject(shift,zoom),zoom,{animate:false})
}
function hideNotes(){
 notes.hidden=true
 reflect()
}
function dismiss(){
 if(notes.hidden)return
 hideNotes()
 if(map){
  pins.eachLayer(pin=>{
   pin.getElement()?.classList.remove('active')
   pin.getTooltip()?.getElement()?.classList.remove('on')
  })
  map.getContainer().focus({preventScroll:true})
 }
}
$('.close-note').onclick=dismiss
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||$('#bean-sheet').open)return; if(!places.hidden){menu(false);trigger.focus()}else dismiss()})
let switching=false,streetExit=0
const layers={}
function setArea(next,keepNotes=false){
 switching=true
 area=next
 if(!keepNotes)hideNotes()

 map.closePopup();base.clearLayers();map.setMaxBounds(null)
 $('#coffee-map').classList.toggle('world',area==='world')
 if(area==='world'){
  layers.world??=L.geoJSON({type:'MultiPolygon',coordinates:window.coasts},{interactive:false,style:{fillColor:'#eff0e6',fillOpacity:1,color:'#9aaeaa',weight:.8}})
  layers.world.addTo(base)
  map.setMaxBounds([[-84,-35],[84,380]])
 }else{
  layers[area]??=L.imageOverlay(new URL(area+'.webp',path).href,bounds[area],{interactive:false})
  layers[area].addTo(base)
  map.setMaxBounds(bounds[area])
 }
 fit();drawPins();switching=false
}
if(!window.L||!window.coasts){$('.map-side').hidden=true;return}
map=L.map('coffee-map',{zoomSnap:0,zoomDelta:1,scrollWheelZoom:true,wheelPxPerZoomLevel:32,wheelDebounceTime:24,attributionControl:false,zoomAnimation:false})
base=L.layerGroup().addTo(map);pins=L.layerGroup().addTo(map)
L.control.attribution({position:'bottomleft',prefix:false}).addAttribution('© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a> · Natural Earth').addTo(map)

setArea('world')
map.on('zoomend',()=>{
 if(switching)return
 if(area!=='world'&&map.getZoom()<=streetExit+0.001){
  setArea('world')
 }else if(area==='world'&&map.getZoom()>=6.95){
  const nearest=cards.find(c=>map.getBounds().contains(locationOf(c)))
  if(nearest)setArea(nearest.dataset.area)
 }
})
let width=0,height=0
new ResizeObserver(()=>{
 const box=$('#coffee-map')
 if(box.offsetWidth===width&&box.offsetHeight===height)return
 const widthChanged=width!==box.offsetWidth
 width=box.offsetWidth;height=box.offsetHeight
 if(!widthChanged){map.invalidateSize({animate:false,pan:false});return}
 map.invalidateSize({animate:false});fit();drawPins()
}).observe($('#coffee-map'))
})()
