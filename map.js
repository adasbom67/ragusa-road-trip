const radians = Math.PI / 180
function project([lon,lat]) {
  return [(lon / 360 * 1024 - 34) * 256, (120 - 512 * Math.asinh(Math.tan(lat*radians))/Math.PI)*256]
}
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n))
const places=[
  ['Catania',15.087,37.502,1],['Syracuse',15.287,37.072,1],['Palermo',13.36,38.115,1],['Messina',15.55,38.193,1],
  ['Enna',14.28,37.565,1],['Caltanissetta',14.061,37.49,1],['Caltagirone',14.51,37.238,1],
  ['Noto',15.069,36.89],['Comiso',14.604,36.95],['Vittoria',14.533,36.95],['Marina di Ragusa',14.553,36.785],
  ['Modica',14.76,36.86],['Scicli',14.708,36.794],['Pozzallo',14.85,36.73],['Avola',15.14,36.91],
  ['Pachino',15.09,36.715],['Augusta',15.22,37.23],['Lentini',15,37.285],['Piazza Armerina',14.37,37.384],
  ['Canicattì',13.85,37.36],['Sciacca',13.08,37.51],['Favara',13.66,37.315],['Porto Empedocle',13.53,37.29],
  ['Niscemi',14.39,37.15],['Riesi',14.08,37.28],['Mazzarino',14.21,37.305],['Vizzini',14.75,37.16],
  ['Palazzolo Acreide',14.904,37.063],['Militello',14.796,37.275],['San Cataldo',13.99,37.49],
  ['Corleone',13.30,37.815],['Cefalù',14.02,38.03],['Adrano',14.84,37.66],['Paternò',14.9,37.57],
  ['Bronte',14.837,37.79],['Acireale',15.17,37.613],['Zafferana Etnea',15.105,37.693],['Giarre',15.186,37.728],
  ['Linguaglossa',15.14,37.84],['Randazzo',14.95,37.88],['Aci Castello',15.147,37.555],['Belpasso',14.98,37.59],
  ['Castelmola',15.278,37.858],['Trappitello',15.247,37.833],['Calatabiano',15.227,37.82],['Letojanni',15.309,37.881],
  ['Chianchitta',15.253,37.824],['Fiumefreddo',15.21,37.793],['Mazzarò',15.3,37.858],['Graniti',15.225,37.889],
  ['Donnalucata',14.64,36.76],['Sampieri',14.74,36.722],['Ispica',14.906,36.786],['Frigintini',14.85,36.916],
  ['Chiaramonte Gulfi',14.70,37.026],['Giarratana',14.795,37.048],['Santa Croce Camerina',14.525,36.82],
  ['Ragusa',14.73,36.925,1],['Agrigento',13.58,37.311,1],['Gela',14.244,37.066],['Licata',13.945,37.108],
  ['Taormina',15.29,37.85,1],['Giardini Naxos',15.263,37.827],['Nicolosi',15.026,37.615]
].map(([name,x,y,major])=>[name,project([x,y]),major])
export const reduced=matchMedia('(prefers-reduced-motion: reduce)')

export function createMap(select,interrupt) {
  const surface=document.querySelector('#surface'), canvas=surface.querySelector('canvas'), ctx=canvas.getContext('2d')
  const pins=document.querySelector('#markers'), guide=document.querySelector('#guide')
  const scale=document.querySelector('#scale')
  let w,h,frame,cam,target,base,day,narrow,start,selected,hovered,markers=[],roads={},dragged=false
  let trace=1,traceFrame
  const images = [['sicily',0,0,3328,2560],['hybla',1856,1664,384,320],['ionian',1920,768,768,640],['bay',2384,880,80,80]].map(([id,...bounds])=>{
    const img=new Image()
    img.onload=()=>draw()
    img.src='assets/'+id+'.webp'
    return [img,...bounds]
  })
  fetch('assets/roads.json').then(r=>r.json()).then(data=>{
    for(const [k,v] of Object.entries(data)) roads[k]=v.map(project)
    draw()
  }).catch(()=>{})
  document.fonts.ready.then(()=>draw())
  const screen=([x,y])=>[(x-cam.x)*cam.z+w/2,(y-cam.y)*cam.z+h/2]
  const world=([x,y])=>[(x-w/2)/cam.z+cam.x,(y-h/2)/cam.z+cam.y]
  function layout(){
    const ratio=Math.min(2,window.devicePixelRatio)
    w=surface.clientWidth;h=surface.clientHeight
    canvas.width=w*ratio;canvas.height=h*ratio
    ctx.setTransform(ratio,0,0,ratio,0,0)
    narrow=surface.clientHeight<surface.closest('main').clientHeight
    const left=narrow?0:guide.getBoundingClientRect().right+8
    const right=narrow?w-(w>520?42:0):w-74
    const width=right-left
    const coords=day.points.map(s=>project(s.at))
    const xs=coords.map(p=>p[0]),ys=coords.map(p=>p[1])
    const lo=Math.min(...xs),hi=Math.max(...xs),top=Math.min(...ys),bot=Math.max(...ys)
    const wide=day.roads[0]==='south'
    const size=width<460||h<390?'tiny':width<660||h<520?'compact':'large'
    const fraction=wide?clamp(1-316/width,.51,.68):.50
    const z=Math.min(width*fraction/(hi-lo),h*(h<245?.41:wide?.49:(h<320?.47:size==='large'&&h<710?.49:.53))/(bot-top))
    base={x:(lo+hi)*.5+(w-left-right)/2/z,y:(top+bot)*.5-(narrow ? -.023 : wide&&h>=530 ? .026 : -.015)*h/z,z}
    surface.classList.toggle('compact',width<660 || h<520)
    surface.classList.toggle('tiny',width<460 || h<390)
  }
  function constrain(c){
    const floor=Math.min(base.z,Math.max((narrow?w:w-guide.clientWidth)/3328,h/2560))
    const z=clamp(c.z,floor,Math.max(4,base.z*3.2))
    // Allow sea to extend behind the floating itinerary so the western stops stay visible.
    const minX=Math.min(base.x,(w/2-(narrow?0:guide.clientWidth))/z)
    return {z,x:clamp(c.x,minX,Math.max(base.x,3328-w/(2*z))),y:clamp(c.y,Math.min(base.y,h/(2*z)),Math.max(base.y,2560-h/(2*z)))}
  }
  function move(goal,duration=760){
    cancelAnimationFrame(frame)
    target=constrain(goal)
    if(!cam||!duration||reduced.matches){cam=target;draw();return}
    const from=cam,t0=performance.now()
    function step(time){
      const f=clamp((time-t0)/duration,0,1), u=f*f*(3-2*f)
      const z=from.z*Math.pow(target.z/from.z,u)
      const lerp=key=>from[key]+(target[key]-from[key])*u
      cam=constrain({x:lerp('x'),y:lerp('y'),z})
      draw()
      if(f<1)frame=requestAnimationFrame(step)
    }
    frame=requestAnimationFrame(step)
  }
  function path(points,width,color,dashed=false) {
    if(!points?.length)return
    const xy=points.map(screen)
    ctx.beginPath();ctx.moveTo(...xy[0])
    for(let i=1;i<xy.length-1;i++){
      const [x,y]=xy[i], [xx,yy]=xy[i+1]
      ctx.quadraticCurveTo(x,y,(x+xx)/2,(y+yy)/2)
    }
    ctx.lineTo(...xy.at(-1))
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineJoin='round';ctx.lineCap='round'
    ctx.setLineDash(dashed?[6,6]:[]);ctx.stroke();ctx.setLineDash([])
  }
  function draw() {
    if(!cam)return
    ctx.fillStyle='#ccd8dc';ctx.fillRect(0,0,w,h)
    for(const [img,x,y,dx,dy] of images) {
      if(!img.naturalWidth)continue
      const [a,b]=screen([x,y])
      ctx.globalAlpha=x?clamp((cam.z/(img.naturalWidth/dx)-.12)*5,0,1):1
      ctx.drawImage(img,a,b,dx*cam.z,dy*cam.z)
    }
    ctx.globalAlpha=1
    const compact=surface.classList.contains('compact'),tiny=surface.classList.contains('tiny')
    const blocks=narrow?[[w-56,0,w,130],[0,0,48,60],[0,h-55,159,h]]:
      [[w-84,0,w,85],[w-92,h-232,w,h],[0,guide.offsetTop-guide.offsetHeight/2,guide.getBoundingClientRect().right,guide.offsetTop+guide.offsetHeight/2]]
    const factor=tiny?.57:compact?.76:1
    const relative=cam.z/base.z
    const zoomed=clamp(1-(relative-1)*.15,.64,1)
    for(const item of markers){
      const {el,data,at,optional}=item
      let [x,y]=screen(at)
      let [dx,dy]=data.shift.map(a=>a*factor*zoomed)
      if(data.slug==='gela' && (tiny||compact)){dx=-14;dy=-35}
      if(data.slug==='countdown' && h<310){dy=32;dx=-24}
      if(h<245 && narrow)dy=clamp(dy*.55,-Math.max(6,h*.22-23),Math.max(6,h*.22-21))
      if(data.slug==='ibla' && tiny && w<365){dx=29;dy=-18}
      const xx=x+dx, yy=y+dy
      item.x=xx; item.y=yy
      el.style.transform='translate3d('+xx+'px,'+yy+'px,0)'
      const size=(optional?22:42)*factor
      const labelWidth=(data.label||data.name).length*(tiny?2.8:3.9)+6
      blocks.push([xx-Math.max(size,labelWidth),yy-size-6,xx+Math.max(size,labelWidth),yy+size+27])
    }
    const collides=([x,y,x2,y2])=>blocks.some(([a,b,c,d])=>x<c&&x2>a&&y<d&&y2>b)
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round'
    function label(txt,at,font,color,pad,halo){
      const [x,y]=screen(at)
      if(x<0||x>w||y<0||y>h)return
      ctx.font=font
      const r=ctx.measureText(txt).width*.5+pad
      const rect=[x-r,y-pad-6,x+r,y+pad+6]
      if(rect[0]<0||rect[2]>w||rect[1]<0||rect[3]>h||collides(rect))return
      if(paths.some(line=>line.some(p=>{
        const [sx,sy]=screen(p)
        return sx>rect[0]&&sx<rect[2]&&Math.abs(sy-y)<11
      })))return
      blocks.push(rect)
      if(halo){ctx.lineWidth=3;ctx.strokeStyle='#ffffffc9';ctx.strokeText(txt,x,y)}
      ctx.fillStyle=color;ctx.fillText(txt,x,y)
    }
    const paths=day.roads.map(k=>roads[k]).filter(Boolean)
    if(!paths.length)paths.push(day.points.map(s=>project(s.at)))
    const sw=['south','baroque'].includes(day.roads[0])?'Mediterranean Sea':'Ionian Sea'
    const ocean={south:[14.05,36.676],baroque:[14.631,36.712],etna:[15.358,37.585],taormina:[15.298,37.821]}[day.roads[0]]
    label(sw,project(ocean),'italic 450 '+(compact?17:23)+'px News, Georgia','#627981',16,false)
    if(cam.z<1.65)label('S  I  C  I  L  Y',project([14.315,37.433]),'500 '+(compact?14:20)+'px Sans, sans-serif','#81817e',21,false)
    for(const [name,at,major] of places) {
      if(markers.some(m=>(m.data.label||m.data.name)===name))continue
      const font=(major?'600 ':'500 ')+(major?(compact?13:16):(compact?11:13))+'px Sans, sans-serif'
      label(name,at,font,major?'#585b5b':'#797c7c',compact?7:12,true)
    }
    for(const line of paths)path(line,compact?4.5:6,'#ffffffdf')
    for(const line of paths)path(line,compact?2.25:3,'#30313235',true)
    for(const line of paths){
      const end=Math.min(trace*(line.length-1),line.length-1)
      const k=Math.floor(end)
      const part=line.slice(0,k+1)
      if(line[k+1])part.push(line[k].map((v,i)=>v+(line[k+1][i]-v)*(end-k)))
      path(part,compact?2.25:3,'#303132',true)
      if(trace<1&&line===paths[0]){
        const [x,y]=screen(part.at(-1))
        ctx.beginPath();ctx.arc(x,y,6,0,2*Math.PI);ctx.fillStyle='#222';ctx.fill()
        ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke()
      }
    }
    for(const {data,at,optional,x:xx,y:yy} of markers) {
      const [x,y]=screen(at)
      const active=selected===data || hovered===data
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy)
      ctx.lineWidth=active?1.8:1;ctx.strokeStyle=active?'#252624':'#434440bb';ctx.stroke()
      ctx.beginPath();ctx.arc(x,y,active?6:optional?3:4.5,0,2*Math.PI)
      ctx.strokeStyle='white';ctx.lineWidth=2.5;ctx.stroke();ctx.fillStyle='#282827';ctx.fill()
    }
    const km=cam.z*8.24
    const n=[50,20,10,5,2,1,.5,.2,.1,.05].find(n=>n*km<90)||.05
    scale.textContent=n<1?n*1000+' m':n+' km'
    scale.style.width=n*km+'px'
  }
  function highlight(s){
    hovered=s
    markers.forEach((m,i)=>{
      m.el.classList.toggle('hover',m.data===s)
      guide.querySelector('[data-stop="'+i+'"]')?.classList.toggle('highlight',m.data===s)
    })
    draw()
  }
  function setDay(next) {
    if(day===next)return
    day=next;selected=hovered=null
    layout()
    const last=document.activeElement?.closest('.pin')
    pins.replaceChildren()
    markers=[...day.points,...day.optional||[]].map((data,i)=>{
      const el=document.createElement('button')
      const optional=i>=day.points.length
      el.className='pin'+(optional?' optional':'')
      el.style.setProperty('--delay',i*68+'ms')
      el.setAttribute('aria-label','Map stop '+(optional?'':i+1+' · ')+data.name)
      const label=data.label||data.name
      el.innerHTML='<span class="bubble"><img alt="" src="assets/'+data.photo+'.webp">'+(optional?'':'<b>'+(i+1)+'</b>')+'</span><span class="caption">'+label+'</span>'
      el.onclick=()=>{if(!dragged)select(data)}
      el.onpointerenter=()=>highlight(data)
      el.onpointerleave=()=>highlight(null)
      el.onfocus=()=>{if(el.matches(':focus-visible')){highlight(data);if(!onMap(el))focus(data)}}
      el.onblur=()=>highlight(null)
      pins.append(el)
      return {data,el,optional,at:project(data.at)}
    })
    if(last)surface.focus({preventScroll:true})
    cancelAnimationFrame(traceFrame)
    const begin=performance.now()
    const animate=now=>{
      trace=reduced.matches?1:1-Math.pow(1-clamp((now-begin)/1500,0,1),2)
      draw()
      if(trace<1)traceFrame=requestAnimationFrame(animate)
    }
    trace=0
    move(base,950)
    traceFrame=requestAnimationFrame(animate)
  }
  const onMap=el=>{
    const b=el.getBoundingClientRect(),s=surface.getBoundingClientRect()
    return b.left>(narrow?0:guide.getBoundingClientRect().right)&&b.right<w&&b.top>s.top&&b.bottom<s.bottom
  }
  function focus(data) {
    const prev=selected
    selected=data
    hovered=null
    guide.querySelector('.highlight')?.classList.remove('highlight')
    for(const m of markers){
      m.el.classList.toggle('active',m.data===data)
      m.el.classList.remove('hover')
      m.el.setAttribute('aria-pressed',String(m.data===data))
    }
    if(!data){if(prev)move(base);return}
    const [x,y]=project(data.at)
    const z=base.z*1.48
    const left=narrow?0:guide.getBoundingClientRect().right
    move({x:x-left/2/z,y,z},880)
  }
  function zoom(ratio,px=w/2,py=h/2,instant=false){
    interrupt()
    const z=constrain({...cam,z:(instant?cam:target).z*ratio}).z
    const [a,b]=world([px,py])
    move({x:a-(px-w/2)/z,y:b-(py-h/2)/z,z},instant?0:260)
  }
  function fit(){interrupt();move(base)}
  document.querySelector('#fit').onclick=fit
  document.querySelector('#in').onclick=()=>zoom(1.36,narrow?w/2:(guide.getBoundingClientRect().right+w)/2)
  document.querySelector('#out').onclick=()=>zoom(1/1.36,narrow?w/2:(guide.getBoundingClientRect().right+w)/2)
  surface.addEventListener('wheel',e=>{
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY,-150,150)*.002),e.clientX,e.clientY-surface.getBoundingClientRect().top)
  },{passive:false})
  surface.onkeydown=e=>{
    if(e.target!==surface)return
    const by={ArrowUp:[0,-80],ArrowDown:[0,80],ArrowLeft:[-80,0],ArrowRight:[80,0]}
    if(by[e.key]){
      e.preventDefault();interrupt()
      const [x,y]=by[e.key]
      move({x:cam.x+x/cam.z,y:cam.y+y/cam.z,z:cam.z},180)
    }
    if(['+','='].includes(e.key))zoom(1.3)
    if(e.key==='-')zoom(1/1.3)
    if(e.key==='Home')fit()
  }
  const touches=new Map()
  const gesture=()=>{
    const [p,q=p]=touches.values()
    return {x:(p.x+q.x)/2,y:(p.y+q.y)/2,span:Math.hypot(p.x-q.x,p.y-q.y)||1}
  }
  surface.onpointerdown=e=>{
    if(e.button!==0)return
    dragged=false
    touches.set(e.pointerId,e)
    start=gesture()
  }
  surface.onpointermove=e=>{
    if(!touches.has(e.pointerId))return
    touches.set(e.pointerId,e)
    const p=gesture()
    if(!dragged && Math.hypot(p.x-start.x,p.y-start.y)<5&&touches.size<2)return
    dragged=true
    surface.setPointerCapture(e.pointerId)
    interrupt()
    const [a,b]=world([start.x,start.y-surface.getBoundingClientRect().top])
    const z=constrain({...cam,z:cam.z*p.span/start.span}).z
    move({x:a-(p.x-w/2)/z,y:b-(p.y-surface.getBoundingClientRect().top-h/2)/z,z},0)
    start=p
  }
  surface.onpointerup=surface.onpointercancel=e=>{
    touches.delete(e.pointerId)
    if(touches.size)start=gesture()
    else queueMicrotask(()=>{dragged=false})
  }
  surface.ondragstart=e=>e.preventDefault()
  new ResizeObserver(()=>{
    if(!day)return
    layout()
    if(selected)focus(selected)
    else move(base,0)
  }).observe(surface)
  return {setDay,focus,highlight}
}
