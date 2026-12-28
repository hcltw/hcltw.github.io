(()=>{
const $=s=>document.querySelector(s), all=[...document.querySelectorAll('#wall a')], country=$('#country'), year=$('#year'), viewer=$('#viewer'), stage=$('#stage'), image=$('#stage img')
let list=all,slides=all,index=0,map,layer
// Limit the browser's image menu and drag gesture to the photo surfaces.
const collection = $('.pc')
function preventPhotoAction(event) {
 if(event.target.closest('#wall a, .peek-photo, #stage img')) event.preventDefault()
}
for(const type of ['contextmenu','dragstart']){
 collection.addEventListener(type,preventPhotoAction,true)
}
for(const el of [country,year]){
 const items=[...new Set(all.map(a=>a.dataset[el.id]))].sort()
 if(el===year)items.reverse()
 for(const x of items)el.add(new Option(x,x))
 el.onchange=filter
}
function filter(){
 list=all.filter(a=>{
 const d=a.dataset
 a.hidden=!!((country.value&&country.value!==d.country)||(year.value&&year.value!==d.year))
 return !a.hidden
 })
 $('#empty').hidden=!!list.length
 if(map){map.closePopup();reset()}
}
$('#empty button').onclick=()=>{country.value=year.value='';filter();reset()}
function show(i){
 index=(i+slides.length)%slides.length
 const a=slides[index],d=a.dataset
 stage.className=''
 image.src=a.href;image.alt=a.firstElementChild.alt
 const caption=$('#info')
 const name=document.createElement('span')
 name.lang='zh-Hant-TW'
 name.textContent=d.zh||''
 const meta=document.createElement('small')
 meta.textContent=[d.date.replace(/(....)(..)(..)/,'$1.$2.$3'),slides.length>1?(index+1)+' / '+slides.length:''].filter(Boolean).join('　')
 caption.replaceChildren(name,(d.zh?' · ':'')+d.place,meta)
 $('#next').hidden=$('#prev').hidden=slides.length===1
}
for(const a of all)a.onclick=e=>{e.preventDefault();viewer.onclose=null;slides=list;show(list.indexOf(a));viewer.showModal()}
$('#close').onclick=()=>viewer.close()
$('#prev').onclick=()=>show(index-1)
$('#next').onclick=()=>show(index+1)
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')show(index-1);if(e.key==='ArrowRight')show(index+1)}
stage.onclick=e=>{if(e.target!==image)return viewer.close()
 const r=image.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height
 if(stage.classList.toggle('zoom')){stage.scrollLeft=x*image.width-stage.clientWidth/2;stage.scrollTop=y*image.height-stage.clientHeight/2}}
let touch
stage.ontouchstart=e=>touch=e.touches[0]
stage.ontouchend=e=>{const t=e.changedTouches[0],dx=t.clientX-touch.clientX;if(!stage.className&&Math.abs(dx)>55&&Math.abs(dx)>Math.abs(t.clientY-touch.clientY))show(index+(dx<0?1:-1))}
if(!window.L||!window.coasts)return
// Use the copy of each longitude nearest Taiwan, including the UK west of Asia.
const homeCenter=L.latLng(23.7,121)
const homeLongitude=lon=>lon+360*Math.round((homeCenter.lng-lon)/360)
function point(a){
 const d=a.dataset
 return L.latLng(+d.lat,homeLongitude(+d.lon))
}
let focus='',outline,focusZoom=0
function clearFocus(){
 if(outline)outline.remove()
 outline=null
 focus=''
}
function focusCountry(name){
 clearFocus()
 map.closePopup()
 focus=name
 const coordinates=window.regions[name].map(i=>{
  const polygon=window.coasts[i],lon=polygon[0][0][0]
  const shift=homeLongitude(lon)-lon
  return shift?polygon.map(ring=>ring.map(([x,y])=>[x+shift,y])):polygon
 })
 outline=L.geoJSON({type:'MultiPolygon',coordinates},{interactive:false,
   style:{color:'#52786b',weight:1.2,fillColor:'#a6c6b4',fillOpacity:.34}}).addTo(map)
 const bounds=outline.getBounds()
 const padding=[32,26]
 focusZoom=map.getBoundsZoom(bounds,false,L.point(padding).multiplyBy(2))
 map.fitBounds(bounds,{padding,animate:false})
 pins()
}
function reset(){
 if(!map)return
 clearFocus()
 if(country.value && window.regions[country.value])return focusCountry(country.value)
 const points=(list.length?list:all).map(point)
 if(country.value||year.value){
  map.fitBounds(points,{padding:[39,36],maxZoom:2.4,animate:false})
 }else{
  const center=map.project(homeCenter,0),size=map.getSize()
  const photos=points.map(p=>map.project(p,0))
  const dx=Math.max(...photos.map(p=>Math.abs(p.x-center.x)))
  const dy=Math.max(...photos.map(p=>Math.abs(p.y-center.y)))
  const north=center.y-map.project(worldBounds.getNorthEast(),0).y
  const scale=Math.min((size.x/2-35)/dx,(size.y/2-36)/dy)
  const zoom=Math.max(map.getScaleZoom(size.y/(2*north),0),Math.min(2.4,map.getScaleZoom(scale,0)))
  map.setView(homeCenter,zoom,{animate:false})
 }
 if(layer)pins()
}
function pins(){
 if(focus && map.getZoom()<focusZoom-.05)clearFocus()
 layer.clearLayers()
 const groups=[],overview=!focus && map.getZoom()<3
 for(const a of list){
 const d=a.dataset,ll=point(a),p=map.latLngToLayerPoint(ll)
 if(focus && d.country!==focus)continue
 const separate=focus==='UK'
 let g=groups.find(g=>g.items[0].dataset.country===d.country &&
  (overview || (separate?g.items[0].dataset.place===d.place:g.p.distanceTo(p)<42)))
 if(!g){g={p,ll,items:[]};groups.push(g)}
 g.items.push(a)
 }
 const pair=focus==='UK' && groups.length===2
 const gap=pair?Math.abs(groups[0].p.x-groups[1].p.x):Infinity
 for(const g of groups){
 const items=g.items, d=items[0].dataset,n=items.length, mixed=items.some(a=>a.dataset.place!==d.place)
 if(overview)g.ll=L.latLngBounds(items.map(point)).getCenter()
 const title=overview?d.country:mixed?'':d.place, size=n>1?31:19
 let pin=g.ll
 if(overview && map.getSize().x<=610 && d.country==='Japan')pin=map.layerPointToLatLng(map.latLngToLayerPoint(g.ll).add([12,-16]))
 const west=pair && g.ll.lng<groups[1-groups.indexOf(g)].ll.lng
 // Only separate touch targets when they would overlap at this zoom.
 if(gap<36)pin=map.layerPointToLatLng(g.p.add([(west?-1:1)*(36-gap)/2,0]))
 const marker=L.marker(pin,{title,icon:L.divIcon({className:'dot '+(n>1?'multi ':''),html:n>1?String(n):'',iconSize:[size,size]})}).addTo(layer)
 marker.getElement().setAttribute('aria-label',(title||'Zoom in')+' · '+n)
 const dir=pair?(west?'left':'right'):overview && title!=='UK'?'right':map.latLngToContainerPoint(g.ll).x>map.getSize().x*0.68?'left':'right'
 const wide=map.getSize().x>610
 const permanent=overview?wide:pair||groups.every(other=>other===g||Math.abs(other.p.y-g.p.y)>29||Math.abs(other.p.x-g.p.x)>155)
 if(title)marker.bindTooltip(title,{permanent,direction:dir,offset:[dir==='left'?-9:9,0],className:'label',opacity:1})
 marker.on('click',()=>{
 if(overview && window.regions[d.country])return focusCountry(d.country)
 if(mixed && map.getZoom()<map.getMaxZoom()){
  map.closePopup()
  const bounds=L.latLngBounds(items.map(point))
  const z=Math.min(map.getMaxZoom(),Math.max(overview?3:map.getZoom()+1,map.getBoundsZoom(bounds,false,[100,100])))
  map.setView(bounds.getCenter(),z)
  return
 }
 const el=document.createElement('div');el.className='peek'
 let j=0
 const frame=document.createElement('div'),open=document.createElement('button'),pic=new Image()
 frame.className='peek-frame';open.className='peek-photo';open.append(pic);frame.append(open)
 const caption=document.createElement('div'),label=document.createElement('strong'),count=document.createElement('span')
 caption.className='peek-caption';label.textContent=d.place;caption.append(label,count)
 el.append(frame,caption)
 const render=i=>{
  j=(i+n)%n
  label.textContent=items[j].dataset.place;const thumb=items[j].firstElementChild
  pic.src=thumb.src;pic.alt=thumb.alt
  open.setAttribute('aria-label','Enlarge '+pic.alt)
  if(n>1)count.textContent=(j+1)+' / '+n
 }
 render(0)
 open.onclick=()=>{slides=items;show(j);viewer.onclose=()=>render(index);viewer.showModal()}
 if(n>1){
  count.setAttribute('aria-live','polite')
  for(const step of [-1,1]){
   const arrow=document.createElement('button')
   arrow.className='peek-arrow';arrow.textContent=step<0?'\u2039':'\u203a'
   arrow.setAttribute('aria-label',step<0?'Previous preview':'Next preview')
   arrow.onclick=()=>render(j+step);frame.append(arrow)
  }
  el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();render(j+(e.key==='ArrowLeft'?-1:1))}}
 }
 const width=Math.min(244,map.getSize().x-64)
 L.popup({offset:[0,-9],minWidth:width,maxWidth:width,autoPanPadding:[14,17]}).setLatLng(pin).setContent(el).openOn(map)

 })
 }
}
const worldBounds=L.latLngBounds([[-84,-180],[84,422]])
function limitWorldZoom(){
 const height=map.project(worldBounds.getSouthWest(),0).y-map.project(worldBounds.getNorthEast(),0).y
 map.setMinZoom(map.getScaleZoom(map.getSize().y/height,0))
}
try{
map=L.map('atlas',{preferCanvas:false,zoomSnap:0,zoomDelta:1,scrollWheelZoom:true,wheelPxPerZoomLevel:38,wheelDebounceTime:30,attributionControl:false,maxZoom:12,maxBounds:worldBounds,maxBoundsViscosity:1,bounceAtZoomLimits:false})
limitWorldZoom()
reset()
L.control.attribution({position:'bottomleft',prefix:false}).addAttribution('Natural Earth').addTo(map)
const home=L.control({position:'topleft'})
home.onAdd=()=>{const box=L.DomUtil.create('div','leaflet-bar');const b=L.DomUtil.create('a','',box);b.href='#';b.title='Reset map';b.textContent='⌂';L.DomEvent.disableClickPropagation(box);b.onclick=e=>{e.preventDefault();map.closePopup();reset()};return box}
home.addTo(map)
// Extend the Pacific-centered basemap westward on wide screens.
const west=window.coasts.filter(p=>p[0][0][0]>=180&&p[0][0][0]<325)
 .map(p=>p.map(ring=>ring.map(([x,y])=>[x-360,y])))
L.geoJSON({type:'MultiPolygon',coordinates:window.coasts.concat(west)},{interactive:false,style:{fillColor:'#eff0e6',fillOpacity:1,color:'#a7bab0',weight:.75,smoothFactor:.45}}).addTo(map)
L.marker([15,184],{interactive:false,keyboard:false,icon:L.divIcon({className:'sea',html:'Pacific Ocean',iconSize:[200,26]})}).addTo(map)
layer=L.layerGroup().addTo(map);map.on('zoomend',pins);map.on('resize',()=>{limitWorldZoom();focus?focusCountry(focus):reset()});pins()
 new ResizeObserver(()=>map.invalidateSize()).observe($('#atlas'))
 $('#atlas').classList.add('ready')
}catch(e){console.warn(e);map?.remove();map=null}
})()


