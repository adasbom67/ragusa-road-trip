import {trips,food} from './trips.js'
import {createMap,reduced} from './map.js'

const $=s=>document.querySelector(s)
const icon=name=>'<svg aria-hidden="true"><use href="assets/icons.svg#'+name+'"/></svg>'
const image=(name,alt='')=>'<img src="assets/'+name+'.webp" alt="'+alt+'">'
const link=(url,text,ic='arrow-up-right')=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+text+icon(ic)+'</a>'
const sheet=$('#sheet'),dialog=$('#modal')
let area,trip,num,day,point,timer,notice,playing=false
const map=createMap(s=>go(area,num,s),pause)
const hash=(id,n,s)=>'#'+id+'/'+n+(s?'/'+s.slug:'')
const go=(id,n,s,auto=false)=>{
  if(!auto)pause()
  history[auto?'replaceState':'pushState'](null,'',hash(id,n,s))
  render()
}
function inform(msg) {
  clearTimeout(notice)
  $('#status').textContent=msg
  $('#status').classList.add('show')
  notice=setTimeout(()=>$('#status').classList.remove('show'),2200)
}
function play(){
  if(playing){pause();return}
  playing=true
  if(!point||!day.points.includes(point)||point===day.points.at(-1)){
    history.pushState(null,'',hash(area,num,day.points[0]))
  }
  render()
}
function pause(){
  clearTimeout(timer)
  if(!playing)return
  playing=false
  $('.progress')?.remove()
  const btn=$('#toggle')
  if(btn){btn.innerHTML=icon('play');btn.setAttribute('aria-label','Play route')}
}
function schedule(){
  if(!playing)return
  const i=day.points.indexOf(point)
  clearTimeout(timer)
  timer=setTimeout(()=>{
    if(i+1>=day.points.length){pause();inform('End of day '+num);return}
    go(area,num,day.points[i+1],true)
  },7500)
}
const hotelLink=()=>link(trip.url,trip.hotel)
function overview(){
  const head='<div class="cover">'+image(trip.photo)+'<span class="dates">'+icon(area==='ragusa'?'calendar-days':'route')+(area==='ragusa'?'Dec 31, 2026 – Jan 1, 2027':'Taormina, Etna & Catania')+'</span><div><h1>'+trip.title+'</h1><div class="stay">'+icon('bed-double')+hotelLink()+'</div></div></div>'
  const days='<div class="days">'+trip.days.map((d,i)=>'<button title="'+d.full+' · '+d.drive+'" data-day="'+(i+1)+'" aria-pressed="'+(d===day)+'">Day '+(i+1)+'<span>'+d.date+'</span></button>').join('')+'</div>'
  const stops=day.points.map((s,i)=>'<li><button data-stop="'+i+'"><span class="ordinal">'+(i+1)+'</span><span class="what">'+s.name+'</span><time>'+s.time.split(/[–·]/)[0].trim().replace(' onward','')+'</time>'+icon('chevron-right')+'</button></li>').join('')
  return head+'<div class="plan">'+days+'<ol>'+stops+'</ol></div><div class="foot"><button id="play" class="primary">'+icon('play')+'Play route</button></div>'
}
function detail(){
  const i=day.points.indexOf(point),n=day.points.length,s=point
  const next=i===-1?null:day.points[i+1]
  const gmap='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s.query)
  const related=s.type==='hotel'?hotelLink():s.url?link(s.url,s.link):s.type==='utensils'?'<button id="moreFood">'+icon('utensils')+'Food guide</button>':''
  const back='<button class="back" id="back">'+icon('chevron-left')+'Itinerary</button>'
  return '<div class="photo">'+image(s.photo)+back+'<button id="expand" aria-label="View full photo">'+icon('expand')+'</button>'+(playing?'<div class="progress"></div>':'')+'</div>'+
    '<div class="info"><div class="tag">'+icon(s.type)+'Day '+num+' <i></i> '+s.time+'</div><h1>'+s.name+'</h1><p>'+s.description+'</p><p class="tip">'+s.tip+'</p><div class="related">'+link(gmap,'Google Maps','navigation')+related+'</div></div>'+
    '<div class="pager"><button id="prev" aria-label="Previous stop">'+icon('chevron-left')+'</button><span>'+(i<0?'Optional stop':'Stop '+(i+1)+' of '+n)+'</span><button id="next" aria-label="'+(next?'Next stop':i<0?'Return to itinerary':'First stop')+'">'+icon('chevron-right')+'</button><button id="toggle" aria-label="'+(playing?'Pause':'Play route')+'">'+icon(playing?'pause':'play')+'</button></div>'
}
function render(){
  const [id,n,slug]=location.hash.slice(1).split('/')
  const prevDay=day, prevPoint=point
  area=id==='naxos'?'naxos':'ragusa';trip=trips[area]
  num=n==='2'?2:1;day=trip.days[num-1]
  point=[...day.points,...day.optional||[]].find(s=>s.slug===slug)
  $('nav').classList.toggle('east',area==='naxos')
  document.querySelectorAll('nav a').forEach((a,i)=>{
    if((i===1)===(area==='naxos'))a.setAttribute('aria-current','page')
    else a.removeAttribute('aria-current')
  })
  document.title=(point&&point.name!==trip.title?point.name+' · ':'')+trip.title+' · Sicily road trip'
  const focused=sheet.contains(document.activeElement)
  const active=document.activeElement.id
  sheet.classList.toggle('details',!!point)
  sheet.innerHTML=point?detail():overview()
  sheet.scrollTop=0
  if(!reduced.matches){
    const dayChange=prevDay&&prevDay!==day&&trip.days.includes(prevDay)&&!prevPoint&&!point
    if(dayChange)sheet.querySelector('.days').classList.add('slide')
    const els=dayChange?
      sheet.querySelectorAll('li'):sheet.querySelectorAll('.photo img,.cover img,.info,.plan,.foot')
    els.forEach((el,i)=>{
      const img=el.tagName==='IMG'
      const offset=point&&prevPoint&&day===prevDay?(day.points.indexOf(point)<day.points.indexOf(prevPoint)?-17:17):0
      el.animate([{opacity:img?.78:0,transform:img?'scale(1.07)':offset?'translateX('+offset+'px)':'translateY(8px)'},{opacity:1,transform:'none'}],{duration:img?740:350,delay:i*38,easing:'cubic-bezier(.16,.8,.3,1)',fill:'backwards'})
    })
  }
  map.setDay(day);map.focus(point)
  sheet.querySelectorAll('[data-day]').forEach(el=>el.onclick=()=>{if(el.dataset.day!=num)go(area,+el.dataset.day)})
  sheet.querySelectorAll('[data-stop]').forEach(el=>{
    const s=day.points[el.dataset.stop]
    el.onclick=()=>go(area,num,s)
    el.onmouseenter=el.onfocus=()=>map.highlight(s)
    el.onmouseleave=el.onblur=()=>map.highlight(null)
  })
  if(point){
    const idx=day.points.indexOf(point)
    $('#back').onclick=()=>go(area,num)
    $('#prev').onclick=()=>go(area,num,idx<0?null:day.points.at(idx-1))
    $('#next').onclick=()=>go(area,num,idx<0?null:day.points[(idx+1)%day.points.length])
    $('#expand').onclick=()=>modal('picture','<h2 id="modalTitle">'+(point.slug==='countdown'?'Ragusa Ibla at night':point.name)+'</h2>'+image(point.photo,point.name+' area'))
    $('#toggle').onclick=play
    if($('#moreFood'))$('#moreFood').onclick=showFood
    schedule()
  } else $('#play').onclick=play
  if(focused){
    const focus=point?(['prev','next','toggle','back'].includes(active)?$('#'+active):$('#back')):
      sheet.querySelector('[data-stop="'+prevDay?.points.indexOf(prevPoint)+'"]')||sheet.querySelector('[aria-pressed=true]')
    focus?.focus({preventScroll:true})
  }
}
function modal(kind,html){
  pause()
  dialog.className=kind
  dialog.innerHTML='<button id="close" aria-label="Close">'+icon('x')+'</button>'+html
  $('#close').onclick=()=>dialog.close()
  dialog.showModal()
  dialog.scrollTop=0
}
dialog.addEventListener('click',e=>{
  const b=dialog.getBoundingClientRect()
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()
})
function showFood(){
  modal('dining','<div class="tag">'+icon('utensils')+trip.title+'</div><h2 id="modalTitle">Food guide</h2><p>Confirm holiday openings and reserve New Year’s Eve dinner ahead. Photos illustrate regional dishes.</p>'+
    food[area].map(([town,title,img,body])=>'<article>'+image(img)+'<div><small>'+town+'</small><h3>'+title+'</h3><p>'+body+'</p></div></article>').join(''))
}
$('#food').onclick=showFood
$('#share').onclick=async()=>{
  pause()
  const url=location.origin+location.pathname+hash(area,num,point)
  try {
    await navigator.clipboard.writeText(url)
    inform(point?'Stop link copied':'Itinerary link copied')
  }catch{
    modal('manual','<h2 id="modalTitle">Share this link</h2><input readonly aria-label="Share URL">')
    dialog.querySelector('input').value=url;dialog.querySelector('input').select()
  }
}
$('#credits').onclick=async()=>{
  modal('sources','<h2 id="modalTitle">Map &amp; photo credits</h2><p>This map shows approximate routes for trip planning. Check live directions, winter access and local holiday schedules before setting out.</p><h3>Cartography</h3><p>Terrain based on '+link('https://registry.opendata.aws/terrain-tiles/','Mapzen terrain tiles')+' including SRTM and Copernicus EU-DEM. Coastlines adapted from ISTAT via '+link('https://github.com/guglielmo/geojson-italy','geojson-italy')+' (CC BY 4.0). Road geometry by OSRM using '+link('https://www.openstreetmap.org/copyright','© OpenStreetMap contributors')+' (ODbL).</p><h3>Photographs</h3><p>Wikimedia Commons, resized and cropped for display. Share-alike images retain their original licenses.</p><div id="authors"></div><p>Type by DM Sans and Newsreader. Icons by Lucide.</p>')
  const where=$('#authors')
  try{
    const data=await fetch('assets/photos.json').then(r=>r.json())
    where.innerHTML=Object.entries(data).map(([img,[url,name,license]])=>{
      const rights='https://creativecommons.org/'+(license==='CC0'?'publicdomain/zero/1.0/':'licenses/'+license.slice(3).toLowerCase().replace(' ','/')+'/')
      return '<div>'+image(img)+'<span>'+link(url,name)+' · '+link(rights,license)+'</span></div>'
    }).join('')
  }catch{where.innerHTML=link('assets/photos.json','Photo credits')}
}
window.onhashchange=()=>{pause();if(dialog.open)dialog.close();render()}
document.addEventListener('keydown',e=>{
  if(e.target.id==='surface'||dialog.open||e.defaultPrevented||!point||e.metaKey||e.altKey||e.ctrlKey)return
  if(e.key==='Escape')go(area,num)
  if(e.key==='ArrowLeft')$('#prev').click()
  if(e.key==='ArrowRight')$('#next').click()
})
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
render()
