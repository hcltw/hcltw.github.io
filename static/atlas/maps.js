// Shared by the two collection pages only. No network tiles required.
window.collectionMaps = {
 options: {
  zoomSnap:0, zoomDelta:1, scrollWheelZoom:true, wheelDebounceTime:30,
  maxBoundsViscosity:1, bounceAtZoomLimits:false, attributionControl:false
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
