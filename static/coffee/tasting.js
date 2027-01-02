(()=>{
const $=s=>document.querySelector(s)
const beans=Array.from(document.querySelectorAll('#notes details'))
if(!beans.length)return
$('.journal').hidden=false
const values=(b,k)=>b.dataset[k]&&b.dataset[k]!=='NA'?b.dataset[k]:'Unknown'
const bags=n=>n+(n===1?' bag':' bags')
function add(parent,tag,cls,text){
 const el=document.createElement(tag)
 el.className=cls
 if(text)el.textContent=text
 parent.append(el)
 return el
}
const sheet=$('#bean-sheet'),rows=$('#bean-rows')
sheet.querySelector('button').onclick=()=>sheet.close()
sheet.onclick=e=>{if(e.target===sheet)sheet.close()}
function flag(el,name){
 const code=window.coffeeFlags?.[name.toLowerCase()]
 const icon=add(el,'span','flag')
 icon.setAttribute('aria-hidden','true')
 if(!Number.isInteger(code)){icon.classList.add('missing');icon.textContent='◎';return}
 icon.style.backgroundPosition=(code%16)*100/15+'% '+Math.floor(code/16)*100/15+'%'
}
function openList(label,matches,kind){
 $('#bean-title').textContent=label
 $('#bean-count').textContent=kind+'   /   '+bags(matches.length)
 rows.replaceChildren()
 for(const bean of matches){
  const shop=bean.closest('article')
  const row=add(rows,'button','record')
  flag(row,values(bean,'origin'))
  const copy=add(row,'span','record-copy')
  const name=bean.querySelector('summary span:nth-child(2)').textContent
  add(copy,'strong','',name)
  add(copy,'span','shop-name',shop.querySelector('h2').textContent)
  const facts=[bean.dataset.roast,bean.dataset.process].filter(Boolean)
  add(copy,'span','record-facts',facts.join(' · '))
  add(row,'span','go','→').setAttribute('aria-hidden','true')
  row.onclick=()=>{
   sheet.close()
   bean.dispatchEvent(new CustomEvent('coffee:select',{bubbles:true}))
  }
 }
 sheet.showModal()
 rows.scrollTop=0
}
function processArt(art,name){
 const g=svg('g',art,{stroke:'#39645c','stroke-linecap':'round','stroke-width':2,fill:'none'})
 if(name==='Natural'){
  svg('circle',g,{cx:66,cy:29,r:12,fill:'#edbd75',stroke:'#b9673b'})
  for(let i=0;i<10;i++)svg('path',g,{d:'M66 11V6',transform:'rotate('+i*36+' 66 29)',stroke:'#b9673b'})
  svg('path',g,{d:'M20 67Q17 45 41 33Q32 46 48 61M41 33Q22 36 17 17Q39 12 41 33Z',fill:'#a7bf98'})
  svg('path',g,{d:'M26 23L41 33M32 69Q36 53 62 56'})
  for(const [cx,cy] of [[29,57],[49,63],[69,59]]){
   svg('circle',g,{cx,cy,r:11,fill:'#c56147',stroke:'#863c31'})
   svg('path',g,{d:'M'+(cx-6)+' '+cy+'q1-5 5-6',stroke:'#f1be96'})
  }
 }else if(name==='Washed'){
  svg('path',g,{d:'M50 7C45 19 27 35 27 48A23 23 0 0 0 73 48C73 35 55 19 50 7Z',fill:'#8cc6d9',stroke:'#306987'})
  svg('path',g,{d:'M35 46Q35 40 42 32',stroke:'white','stroke-width':4})
  svg('path',g,{d:'M22 61Q1 69 29 76Q50 82 71 76Q99 69 78 61M21 69L28 71M72 71L79 69',stroke:'#397e9c'})
 }else if(name==='Infused'){
  svg('path',g,{d:'M30 19V25Q21 30 21 38V67Q21 78 32 78H68Q79 78 79 67V38Q79 30 70 25V19Z',fill:'#edf4ee'})
  svg('path',g,{d:'M24 42Q37 36 50 42T76 42V67Q76 75 68 75H32Q24 75 24 67Z',fill:'#edbd75',stroke:'none'})
  svg('rect',g,{x:26,y:10,width:48,height:11,rx:4,fill:'#a7bf98'})
  svg('path',g,{d:'M34 14V17M42 14V17M50 14V17M58 14V17M66 14V17M28 34L32 30'})
  for(const [x,y,a] of [[40,61,33],[62,57,-28]]){
   const bean=svg('g',g,{transform:'translate('+x+' '+y+') rotate('+a+')',stroke:'#673e2c'})
   svg('ellipse',bean,{rx:7,ry:10,fill:'#ac6745'})
   svg('path',bean,{d:'M0 -9C5 -2 -5 2 0 9',stroke:'#f9daac'})
  }
  svg('circle',g,{cx:54,cy:38,r:8,fill:'#c56147',stroke:'#863c31'})
  svg('path',g,{d:'M54 30Q58 21 69 27Q65 35 54 30Z',fill:'#a7bf98'})
  svg('path',g,{d:'M49 38Q49 35 52 34',stroke:'#f9daac'})
 }else{
  svg('circle',g,{cx:50,cy:44,r:30,stroke:'#82958c','stroke-dasharray':'3 5'})
  svg('text',g,{x:50,y:56,'text-anchor':'middle',fill:'#607970',stroke:'none','font-size':36,'font-family':'serif'},name==='Unknown'?'?':name[0])
 }
}
function drawBean(art,color,index){
 const g=svg('g',art,{transform:'rotate('+[31,23,28,32,24,30,23][index]+' 50 44)'})
 const shape='M48 5C68 4 82 20 79 45C77 70 63 84 45 83C24 82 17 63 21 39C24 19 32 6 48 5Z'
 svg('path',g,{d:shape,fill:color,stroke:'#432819','stroke-opacity':.62,'stroke-width':1.8})
 svg('path',g,{d:'M74 23Q83 61 54 75Q33 84 22 58C25 79 42 87 58 80Q86 66 74 23',fill:'#220f08',opacity:.23})
 svg('path',g,{d:'M49 6C66 29 31 48 47 82C38 52 70 29 49 6',fill:'#25130c',opacity:.82})
 svg('path',g,{d:'M47 9C61 31 29 48 44 78M29 37Q32 21 41 16M65 22Q69 28 67 36',fill:'none',stroke:'#fff3cd','stroke-width':2.5,'stroke-linecap':'round',opacity:index<3?.46:.25})
 for(let j=0;j<48;j++){
  const x=50+Math.sin(j*8)*Math.sqrt(j)*3.75,y=44+Math.cos(j*8)*Math.sqrt(j)*5.2
  svg('path',g,{d:'M'+x.toFixed(1)+' '+y.toFixed(1)+'l1 -1.8',stroke:j%3?'#412212':'#fff4cc',opacity:.24,'stroke-linecap':'round'})
 }
}
const levels=[
 ['Nordic','#e4bd80'],['Light','#cd9253'],['Medium-light','#be7b43'],['Medium','#ac6637'],
 ['Medium-dark','#85432a'],['Dark','#553024'],['Very dark','#30211f']
]
const roastKey=b=>values(b,'roast').toLowerCase().replace(/ roast$/,'').replace(/[ _]/g,'-')
const palette=['#39645c','#ad513b','#b48a49','#616b89','#845367','#63817c','#707a74']
// Flag-inspired hues stay with each country when its share changes.
const {origins:flagColors,processes}=window.coffeeCatalog||{origins:{},processes:{}}
const originLimit=10
// Expand only the free edge, keeping labels and neighboring slices in place.
function highlight(target,path){
 function update(event){
  const active=event.type==='pointerenter'||(event.type!=='pointerleave'&&target.matches(':hover'))||target.matches(':focus-visible')
  path.setAttribute('d',active?path.dataset.expanded:path.dataset.rest)
  path.classList.toggle('highlighted',active)
 }
 target.addEventListener('pointerenter',update)
 target.addEventListener('pointerleave',update)
 target.addEventListener('focus',update)
 target.addEventListener('blur',update)
}
function polar(r,a){return [r*Math.sin(a),-r*Math.cos(a)]}
function sector(group,fill,a,b,inner,outer){
 const large=b-a>Math.PI?1:0
 const shape=(i,o)=>'M'+polar(i,a)+'L'+polar(o,a)+'A'+[o,o,0,large,1,...polar(o,b)]+'L'+polar(i,b)+'A'+[i,i,0,large,0,...polar(i,a)]+'Z'
 const rest=shape(inner,outer)
 const expanded=outer===194?shape(inner,outer+8):shape(inner-6,outer)
 const path=svg('path',group,{fill,d:rest,'data-rest':rest,'data-expanded':expanded})
 highlight(group,path)
 return path
}
function ring(id,title,data,kind){
 const chart=$('#'+id+'-wheel'),key=$('#'+id)
 const nonempty=data.filter(d=>d.items.length)
 const slices=id!=='origins'||nonempty.length<=originLimit?nonempty:nonempty.slice(0,originLimit-1).concat({name:'Other origins',items:nonempty.slice(originLimit-1).flatMap(d=>d.items),color:'#85508f'})
 const center=title.split('|')
 svg('circle',chart,{r:91,stroke:'#93a89c',fill:'none','stroke-dasharray':'3 5'})
 center.forEach((word,i)=>svg('text',chart,{x:0,y:8+(i-(center.length-1)/2)*29,class:'ring-title'},word))
 let current=0
 for(const d of slices){
  const pct=d.items.length/beans.length,a=current,b=Math.min(a+pct*Math.PI*2,Math.PI*2-.00001)
  current=b
  const g=svg('g',chart,{role:'button',tabindex:0,'aria-haspopup':'dialog','aria-label':d.name+', '+bags(d.items.length)})
  d.path=sector(g,d.color,a,b,101,194)
  const [x,y]=polar(147,(a+b)/2)
  if(pct>=.085)svg('text',g,{x,y:y+7,class:'share'+(d.light?' dark':'')},Math.round(pct*100)+'%')
  g.onclick=()=>openList(d.name,d.items,kind)
  g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();g.onclick()}}
 }
 function render(list){
  key.replaceChildren()
  for(const d of list){
   const item=add(key,d.items.length?'button':'div','key-item')
   item.style.setProperty('--color',d.color)
   if(id!=='roasts')add(item,'i','')
   if(id==='origins')flag(item,d.name)
   else{
    const art=svg('svg',item,{viewBox:'0 0 100 88','aria-hidden':true})
    if(id==='methods')processArt(art,d.name)
    else drawBean(art,d.color,d.index||0)
   }
   add(item,'span','',d.name)
   add(item,'b','',String(d.items.length))
   if(d.items.length){
    item.setAttribute('aria-label',d.name+', '+bags(d.items.length))
    item.setAttribute('aria-haspopup','dialog')
    highlight(item,d.path||slices.at(-1).path)
    item.onclick=()=>openList(d.name,d.items,kind)
   }
  }
 }
 if(id!=='origins'||data.length<=originLimit){render(data);return}
 const more=$('#more-origins'),search=$('#search-origin'),empty=$('#no-origin')
 let expanded=false
 function update(){
  const term=search.value.trim().toLowerCase()
  const filtered=expanded?data.filter(d=>d.name.toLowerCase().includes(term)).sort((a,b)=>a.name.localeCompare(b.name)):slices
  render(filtered)
  empty.hidden=filtered.length>0
  more.hidden=false
  more.textContent=expanded?'Show fewer':'All origins ('+data.length+')'
  more.setAttribute('aria-expanded',String(expanded))
  search.hidden=!expanded
  key.classList.toggle('expanded',expanded)
  key.scrollTop=0
 }
 more.onclick=()=>{expanded=!expanded;search.value='';update();if(expanded)search.focus({preventScroll:true})}
 search.oninput=update
 update()
}
for(const k of ['origin','process']){
 const names=[...new Set(beans.map(b=>values(b,k)))]
 const data=names.map(name=>({name,items:beans.filter(b=>values(b,k)===name)})).sort((a,b)=>(a.name==='Unknown')-(b.name==='Unknown')||b.items.length-a.items.length||a.name.localeCompare(b.name))
 data.forEach((d,i)=>{
  if(d.name==='Unknown')d.color='#707e79'
  else if(k==='origin'){
   d.color=flagColors[d.name]||palette[i%6]
   const [r,g,b]=d.color.slice(1).match(/../g).map(x=>parseInt(x,16))
   d.light=.299*r+.587*g+.114*b>153
  }else d.color=processes[d.name]||palette[i%6]
 })
 if(k==='origin')ring('origins','Origins',data,'Origin')
 else ring('methods','Processing|methods',data,'Process')
}
const roastData=levels.map(([name,color],index)=>({name,color,index,light:index<2,items:beans.filter(b=>roastKey(b)===name.toLowerCase())}))
const unknown=beans.filter(b=>!roastData.some(d=>d.items.includes(b)))
if(unknown.length)roastData.push({name:'Unknown',items:unknown,color:'#707e79'})
ring('roasts','Roast|levels',roastData,'Roast level')
// Group explicit descriptors only. Each matching bag counts once per descriptor.
const groups=[
 ['Fruity','#a14c30',[
  ['Orange','#efb17a',/orange(?! blossom)/i],['Citrus','#efcf89',/citrus|citric/i],
  ['Orange pith','#f3cd95',/orange pith/i],['Pomelo pith','#d5d990',/pomelo pith/i],
  ['Red berries','#d87d88',/red berr/i],
  ['Blueberry','#c4bfda',/blueberr/i],['Strawberry','#efa39c',/strawberr/i],
  ['Peach','#f4b693',/peach/i],['Loquat','#e9b955',/loquat/i],
  ['Apricot','#eb9e62',/apricot/i],['Longan','#edce9b',/longan/i],
  ['Pomegranate','#e8999b',/pomegranate/i]]],
 ['Sweet','#785039',[
  ['Nectar','#f1d792',/\bnectar\b/i],
  ['Candy','#e3b2a4',/candy/i],['Brown sugar','#dcb38c',/brown sugar/i],
  ['Cake','#ecceaa',/cake/i],['Cane sugar','#e5b798',/cane sugar/i],['Honey','#efc269',/honey/i]]],
 ['Nutty','#825735',[['Hazelnut','#d5a881',/hazelnut/i],['Almond','#eed4ab',/almond/i]]],
 ['Cocoa','#5e413b',[['Chocolate','#d7afa5',/chocolate|cocoa/i]]],
 ['Herbal','#647446',[
  ['Herbal tea','#c5d29c',/herbal tea/i],['Green tea','#aec998',/green tea/i],
  ['Lemon tea','#d9d68c',/lemon tea/i],['Lemongrass','#c5d991',/lemon\s*grass/i],
  ['Tea','#ced2b0',/(?<!herbal )(?<!green )(?<!lemon )\btea\b/i]]],
 ['Floral','#39645c',[
  ['White ginger lily','#b2d5ce',/white ginger lily/i],
  ['White floral','#b8d4c4',/white floral/i],['Gardenia','#d4e1d2',/gardenia/i],
  ['Orange blossom','#e7ceaf',/orange blossom/i],['Floral','#debcd0',/(?<!white )floral(?! nectar)/i]]]
].map(([title,color,list])=>({title,color,items:list.map(([label,fill,re])=>({label,fill,matches:beans.filter(b=>re.test(b.querySelector('p')?.textContent||''))})).filter(i=>i.matches.length)})).filter(g=>g.items.length)
const wheel=$('.wheel'),caption=$('.charts figcaption')
const weight=g=>g.items.reduce((n,i)=>n+i.matches.length,0)
const total=groups.reduce((n,g)=>n+weight(g),0)
if(!total){wheel.parentElement.hidden=true;return}
const hint='Select a flavor to explore the beans.'
wheel.classList.add('flavors')
caption.textContent=hint
function svg(tag,parent,attrs,text){
 const el=document.createElementNS('http://www.w3.org/2000/svg',tag)
 for(const [key,val] of Object.entries(attrs))el.setAttribute(key,val)
 if(text)el.textContent=text
 parent.append(el);return el
}

const step=2*Math.PI/total
function slice(label,color,start,end,inner,outer,matches){
 const a=start*step,b=Math.min(end*step,2*Math.PI-.0001)
 const group=svg('g',wheel,{role:'button',tabindex:0,'aria-label':label+', '+matches.length+(matches.length===1?' bag':' bags'),'aria-haspopup':'dialog'})
 sector(group,color,a,b,inner,outer)
 const [x,y]=polar((inner+outer)/2,(a+b)/2)
 const angle=(a+b)*90/Math.PI
 const family=inner<80
 const rotate=angle+(angle>180?90:-90)
 const lines=label.split(' ')
 const limit=outer-inner-8
 lines.forEach((line,i)=>{
  const text=svg('text',group,{transform:'translate('+x+' '+y+') rotate('+rotate+')',y:5+(i-(lines.length-1)/2)*13,class:family?'family':''},line)
  if(text.getComputedTextLength()>limit){
   text.setAttribute('textLength',limit)
   text.setAttribute('lengthAdjust','spacingAndGlyphs')
  }
 })
 function toggle(){openList(label,matches,'Flavor')}
 group.onclick=toggle
 group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}
}
let cursor=0
for(const g of groups){
 slice(g.title,g.color,cursor,cursor+weight(g),59,116,[...new Set(g.items.flatMap(i=>i.matches))])
 for(const item of g.items){slice(item.label,item.fill,cursor,cursor+item.matches.length,116,194,item.matches);cursor+=item.matches.length}
}
svg('circle',wheel,{r:51,fill:'none',stroke:'#9caf9f','stroke-dasharray':'3 4'})
for(const [y,word] of [[-3,'Flavor'],[20,'wheel']])svg('text',wheel,{y,class:'hub'},word)
})()
