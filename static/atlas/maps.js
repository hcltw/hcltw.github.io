// Shared by the two collection pages only. No network tiles required.
window.collectionMaps = {
 options: {
  zoomSnap:0, zoomDelta:1, scrollWheelZoom:true, wheelDebounceTime:30,
  maxBoundsViscosity:1, bounceAtZoomLimits:false, attributionControl:false
 },
 addHome(map,reset,target=map.getContainer()){
  const home=L.control({position:'topleft'})
  home.onAdd=()=>{
   const box=L.DomUtil.create('div','leaflet-bar')
   const button=L.DomUtil.create('a','',box)
   button.href='#'
   button.title='Reset map'
   button.setAttribute('aria-label',button.title)
   button.setAttribute('role','button')
   button.textContent='⌂'
   L.DomEvent.disableClickPropagation(box)
   button.onclick=e=>{e.preventDefault();map.closePopup();reset()}
   button.onkeydown=e=>{if(e.key===' '){e.preventDefault();button.click()}}
   const toggle=L.DomUtil.create('a','map-toggle',box)
   toggle.href='#'
   toggle.setAttribute('role','button')
   function update(expanded){
    target.classList.toggle('map-expanded',expanded)
    toggle.title=expanded?'Exit fullscreen':'Enter fullscreen'
    toggle.setAttribute('aria-label',toggle.title)
    const corners=expanded?'M4 9h5V4m6 0v5h5M4 15h5v5m6 0v-5h5':'M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5'
    toggle.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="'+corners+'"/></svg>'
   }
   update(false)
   toggle.onclick=async e=>{
    e.preventDefault()
    if(document.fullscreenElement===target){await document.exitFullscreen();return}
    if(target.classList.contains('map-expanded')){update(false);return}
    if(document.fullscreenEnabled){
     try{await target.requestFullscreen();return}catch{}
    }
    update(true)
   }
   toggle.onkeydown=e=>{if(e.key===' '){e.preventDefault();toggle.click()}}
   document.addEventListener('fullscreenchange',()=>update(document.fullscreenElement===target))
   document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!document.fullscreenElement&&!document.querySelector('dialog[open]'))update(false)
   })
   return box
  }
  home.addTo(map)
 },
 country(name,homeLongitude){
 const coordinates=window.regions[name].map(i=>{
  const polygon=window.coasts[i],lon=polygon[0][0][0]
  const shift=homeLongitude(lon)-lon
  return shift?polygon.map(ring=>ring.map(([x,y])=>[x+shift,y])):polygon
 })
 return L.geoJSON({type:'MultiPolygon',coordinates},{interactive:false,
   style:{color:'#52786b',weight:1.2,fillColor:'#a6c6b4',fillOpacity:.34}})
 },
 minZoom(map,bounds){
  const height=map.project(bounds.getSouthWest(),0).y-map.project(bounds.getNorthEast(),0).y
  return map.getScaleZoom(map.getSize().y/height,0)
 },
 land(coordinates=window.coasts,style={}){
  return L.geoJSON({type:'MultiPolygon',coordinates},{
   interactive:false,style:{fillColor:'#eff0e6',fillOpacity:1,color:'#9aaeaa',weight:.8,...style}
  })
 }
}
