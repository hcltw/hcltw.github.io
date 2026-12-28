(()=>{
const $=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s))
const notes=$('#notes'),cards=many('#notes article'),finder=$('.finder')
let active=cards[0],area=active.dataset.area,map,base,pins
const compact=()=>matchMedia('(max-width:850px)').matches
const locationOf=el=>[+el.dataset.lat,+el.dataset.lon]
const bounds={...{"taichung": [[24.127, 120.604], [24.19, 120.72]], "kaohsiung": [[22.614, 120.278], [22.646, 120.327]], "sydney": [[-33.901, 151.173], [-33.87, 151.22]], "losangeles": [[33.987, -118.458], [34.02, -118.408]], "glendale": [[34.134, -118.278], [34.166, -118.228]], "sanantonio": [[29.411, -98.502], [29.443, -98.452]]},newtaipeicity:[[24.966,121.523],[24.994,121.556]],kyoto:[[34.96,135.70],[35.055,135.82]]}
const names=Object.fromEntries(cards.map(c=>[c.dataset.area,c.dataset.city]))
const overviewPoint=c=>[+c.dataset.lat,(360+Number(c.dataset.lon))%360]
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
function revealBean(item){
 if(compact()||!item.open)return
 const list=item.parentElement
 const top=item.getBoundingClientRect().top-list.getBoundingClientRect().top
 if(top<0||top+item.offsetHeight>list.clientHeight)list.scrollTop+=top
}
notes.addEventListener('coffee:select',event=>{
 const item=event.target
 select(item.closest('article'),true,item)
 item.querySelector('summary').focus({preventScroll:true})
 ;(compact()?item:notes).scrollIntoView({block:'nearest',behavior:'smooth'})
})
function select(card,move=false,bean=null){
 const opening=notes.hidden
 notes.hidden=false
 active=card
 cards.forEach(c=>c.hidden=c!==active)
 const list=card.querySelector('.bean-list')
 if(list){
  list.querySelectorAll('details').forEach(item=>item.open=item===bean&&!item.querySelector('[aria-disabled]'))
  list.scrollTop=0
  if(bean)revealBean(bean)
 }
 reflect()
 if(!map)return
 if(area!==card.dataset.area||move){setArea(card.dataset.area,true);return}
 if(opening&&!compact())fit()
 drawPins()
}
function drawPins(){
 pins.clearLayers()
 const world=area==='world',short=compact()
 const visible=world?Array.from(countries.keys(),country=>cards.find(c=>c.dataset.country===country)):fits()
 for(const c of visible){
  const city=c.dataset.area,chosen=!notes.hidden&&!world&&active===c
  const country=c.dataset.country
  const title=world?country:c.querySelector('h2').textContent.replace(' – Dapinglin','').replace(' Coffee Roasting Co.','').replace(' and Brew Bar','')
  const html=world?String(cards.filter(a=>a.dataset.country===country).length):'<svg aria-hidden="true"><use href="#cup"/></svg>'
  const point=world?overviewPoint(c):locationOf(c)
  const m=L.marker(point,{icon:L.divIcon({className:'pin'+(chosen?' active':''),html,iconSize:[35,35]}),title}).addTo(pins)
  m.getElement().setAttribute('aria-label',title)
  let side=world?({Taiwan:'bottom',Japan:'top',USA:'bottom',Australia:'bottom'})[country]:short?'bottom':'right'
  if(!world&&city==='kyoto')side=short?'top':'right'
  if(!world&&city==='taichung')side=({R006:'bottom',R007:'top',R008:'bottom'})[c.dataset.id]
  const offset=side==='right'?[17,0]:side==='left'?[-17,0]:side==='bottom'?[0,17]:[0,-17]
  if(short&&!world&&map.getSize().x<440){
   if(c.dataset.id==='R002')offset[0]=28
   if(c.dataset.id==='R006')offset[0]=16
   if(c.dataset.id==='R007')offset[0]=-20
  }
  if(world&&map.getSize().x<500&&country==='Taiwan')offset[0]=8
  m.bindTooltip(title,{permanent:true,direction:side,offset,className:'shop'+(chosen?' on':''),opacity:1})
  if(world&&short&&country==='Taiwan')offset[0]=10
  if(world&&countries.get(country).size>1){
   const list=document.createElement('div')
   list.className='city-list'
   const title=document.createElement('strong');title.textContent=country;list.append(title)
   for(const [name,stores] of countries.get(country)){
    const b=document.createElement('button')
    b.textContent=name
    const n=document.createElement('span');n.textContent=stores.length;b.append(n)
    b.onclick=()=>setArea(stores[0].dataset.area)
    list.append(b)
   }
   m.bindPopup(list,{minWidth:158})
  }else m.on('click',()=>world?setArea(city):select(c))
 }
}
function fit(){
 const w=map.getSize().x,h=map.getSize().y
 const panel=compact()||notes.hidden?0:notes.offsetWidth+52
 const center=area==='world'? [3,190]:L.latLngBounds(fits().map(locationOf)).getCenter()
 const points=area==='world'?[[-37,117],[40,263]]:fits().map(locationOf)
 map.setMinZoom(0);map.setMaxZoom(20)
 const z=map.getBoundsZoom(L.latLngBounds(points),false,area==='world'?[compact()?92:165,compact()?155:140]:[panel+(compact()?130:Math.min(335,w-panel-150)),compact()?190:212])
 const max=area==='world'?4:area==='kyoto'?13.65:area==='newtaipeicity'?17.1:area==='taichung'?14.8:15.55
 const zoom=fits().length===1?max:Math.min(z,max)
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
for(const item of many('#notes details')){
 item.addEventListener('toggle',()=>{
  if(!item.open||!item.getClientRects().length)return
  // Also support browsers without native details grouping.
  for(const other of item.parentElement.querySelectorAll('details[open]')){
   if(other!==item)other.open=false
  }
  revealBean(item)
 })
 if(!item.querySelector('.bean-body').textContent.trim()){
  item.open=false
  const summary=item.querySelector('summary')
  summary.setAttribute('aria-disabled','true')
  summary.onclick=e=>e.preventDefault()
 }
}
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
  layers[area]??=L.imageOverlay(new URL((area==='newtaipeicity'?'xindian':area)+'.webp',path).href,bounds[area],{interactive:false})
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
  const nearest=cards.filter(c=>map.getBounds().contains(overviewPoint(c))).sort((a,b)=>map.distance(map.getCenter(),overviewPoint(a))-map.distance(map.getCenter(),overviewPoint(b)))[0]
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
