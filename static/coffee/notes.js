(()=>{
const $=s=>document.querySelector(s),many=s=>Array.from(document.querySelectorAll(s))
const notes=$('#notes'),cards=many('#notes article'),finder=$('.finder')
let active=cards[0],area='world',map,pins,outline,focusZoom=0
const compact=()=>matchMedia('(max-width:850px)').matches
const longitude=x=>x+360*Math.round((121-x)/360)
const point=c=>L.latLng(+c.dataset.lat,longitude(+c.dataset.lon))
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
 const menuCity=country==='USA'&&city==='Pasadena'?'Los Angeles':city
 if(!countries.has(country))countries.set(country,new Map())
 const towns=countries.get(country)
 if(!towns.has(menuCity))towns.set(menuCity,[])
 towns.get(menuCity).push(card)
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
 const title=choice(group,country,()=>showArea(country))
 title.className='country'
 title.dataset.view=country
 places.append(group)
 for(const [city,stores] of towns){
  const label=document.createElement('span')
  label.className='city'
  label.textContent=city
  group.append(label)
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
 trigger.querySelector('span').textContent=notes.hidden?(area==='world'?'Find a roaster':area):active.querySelector('h2').textContent
 for(const b of places.querySelectorAll('button')){
  if((b.dataset.view||b.dataset.store)===current)b.setAttribute('aria-current','true')
  else b.removeAttribute('aria-current')
 }
}
function revealBean(item){
 if(!item.open)return
 const list=item.closest('article')
 if(list.scrollHeight<=list.clientHeight)return
 const top=item.getBoundingClientRect().top-list.getBoundingClientRect().top
 if(top<0||top+item.offsetHeight>list.clientHeight)list.scrollTop+=top-14
}
notes.addEventListener('coffee:select',event=>{
 const item=event.target
 select(item.closest('article'),true,item)
 item.querySelector('summary').focus({preventScroll:true})
 ;(compact()?item:notes).scrollIntoView({block:'nearest',behavior:'smooth'})
})
function select(card,move=false,bean=null){
 notes.hidden=false
 active=card
 cards.forEach(c=>c.hidden=c!==active)
 const list=card.querySelector('.bean-list')
 if(list){
  list.querySelectorAll('details').forEach(item=>item.open=item===bean&&!item.querySelector('[aria-disabled]'))
  card.scrollTop=0
  if(bean)revealBean(bean)
 }
 reflect()
 if(!map)return
 map.closePopup()
 if(move&&area!==card.dataset.country)setArea(card.dataset.country,true)
 else drawPins()
 // Move only enough to keep the selected pin clear of the notes.
 const padding=compact()?[35,35]:[notes.offsetWidth+64,35]
 map.panInside(point(card),{paddingTopLeft:[56,35],paddingBottomRight:padding,animate:false})
}
function drawPins(){
 pins.clearLayers()
 const world=area==='world',overview=world&&map.getZoom()<Math.max(3,map.getMinZoom()+.5)
 const groups=[]
 for(const card of cards){
  const country=card.dataset.country
  if(!world&&country!==area)continue
  const pos=map.latLngToLayerPoint(point(card))
  let g=groups.find(g=>g.country===country&&(overview||g.pos.distanceTo(pos)<43))
  if(!g){g={country,pos,items:[]};groups.push(g)}
  g.items.push(card)
 }
 for(const g of groups){
  const {items,country}=g,first=items[0],count=items.length
  const selected=!notes.hidden&&items.includes(active)
  const sameCity=items.every(c=>c.dataset.city===first.dataset.city)
  const name=c=>c.querySelector('h2').textContent
  const title=overview?country:count===1?name(first):sameCity?first.dataset.city:country
  const at=selected?point(active):L.latLngBounds(items.map(point)).getCenter()
  const html=overview||count>1?String(count):'<svg aria-hidden="true"><use href="#cup"/></svg>'
  let dx=0
  if(overview&&['Taiwan','Japan'].includes(country)){
   const other=groups.find(h=>h.country===(country==='Taiwan'?'Japan':'Taiwan'))
   if(other){
    const gap=Math.abs(map.latLngToLayerPoint(at).x-map.latLngToLayerPoint(L.latLngBounds(other.items.map(point)).getCenter()).x)
    dx=Math.max(0,(40-gap)/2)*(country==='Taiwan'?-1:1)
   }
  }
  const marker=L.marker(at,{title,icon:L.divIcon({className:'pin'+(selected?' active':''),html,iconSize:[35,35],iconAnchor:[17.5-dx,17.5]})}).addTo(pins)
  marker.getElement().setAttribute('aria-label',title+', '+count)
  const dir=overview?(country==='Japan'||country==='Australia'?'top':country==='Italy'?'right':'bottom'):map.latLngToContainerPoint(at).x>map.getSize().x*.55?'left':'right'
  const offset=dir==='right'?[18,0]:dir==='left'?[-18,0]:[dx,dir==='top'?-18:18]
  const permanent=overview||selected||(!compact()&&groups.every(h=>h===g||Math.abs(h.pos.y-g.pos.y)>46||Math.abs(h.pos.x-g.pos.x)>225))
  marker.bindTooltip(title,{direction:dir,offset,permanent,className:'shop'+(selected?' on':''),opacity:1})
  if(overview)marker.on('click',()=>setArea(country))
  else if(count===1)marker.on('click',()=>select(first))
  else{
   const list=document.createElement('div')
   list.className='city-list'
   for(const card of items){
    const b=document.createElement('button')
    b.textContent=name(card)
    b.onclick=()=>select(card)
    list.append(b)
   }
   marker.bindPopup(list,{minWidth:185,maxHeight:Math.min(260,map.getSize().y-120),autoPanPadding:[16,24]})
  }
 }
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
if(!window.L||!window.coasts||!window.collectionMaps){$('.map-side').hidden=true;return}
const worldBounds=L.latLngBounds([[-84,-180],[84,422]])
map=L.map('coffee-map',{...collectionMaps.options,wheelPxPerZoomLevel:38,maxZoom:12,maxBounds:worldBounds})
const west=window.coasts.filter(poly=>poly[0][0][0]>=180&&poly[0][0][0]<325)
 .map(poly=>poly.map(ring=>ring.map(([x,y])=>[x-360,y])))
collectionMaps.land(window.coasts.concat(west),{color:'#a7bab0',weight:.75,smoothFactor:.45}).addTo(map)
pins=L.layerGroup().addTo(map)
L.control.attribution({position:'bottomleft',prefix:false}).addTo(map).addAttribution('Natural Earth')
let fitting=false
function setArea(key,keep=false){
 fitting=true
 map.stop()
 map.closePopup()
 outline?.remove()
 outline=null
 area=key
 if(!keep)hideNotes()
 map.setMinZoom(collectionMaps.minZoom(map,worldBounds))
 if(area==='world'){
  const size=map.getSize()
  const center=map.project([23.7,121],0)
  const points=cards.map(c=>map.project(point(c),0))
  const scale=Math.min((size.x/2-36)/Math.max(...points.map(p=>Math.abs(p.x-center.x))),(size.y/2-42)/Math.max(...points.map(p=>Math.abs(p.y-center.y))))
  map.setView([23.7,121],Math.min(2.4,map.getScaleZoom(scale,0)),{animate:false})
 }else{
  if(window.regions[key])outline=collectionMaps.country(key,longitude).addTo(map)
  const bounds=outline?.getBounds()||L.latLngBounds(cards.filter(c=>c.dataset.country===key).map(point))
  map.fitBounds(bounds,{padding:[32,26],maxZoom:outline?12:6,animate:false})
  focusZoom=map.getZoom()
 }
 fitting=false
 drawPins()
}
setArea('world')
collectionMaps.addHome(map,()=>{menu(false);setArea('world')},$('.spread'))
map.on('zoomend',()=>{
 if(fitting)return
 map.closePopup()
 if(area!=='world'&&map.getZoom()<focusZoom-.05){
  outline?.remove()
  outline=null
  area='world'
  hideNotes()
 }
 drawPins()
})
map.on('resize',()=>setArea(area,!notes.hidden))
new ResizeObserver(()=>map.invalidateSize()).observe($('#coffee-map'))
})()
