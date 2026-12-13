import {Scene, Group, PerspectiveCamera, Vector3, Matrix4, CSS3DSprite, CSS3DRenderer} from './assets/vendor/three.js'
import icons from './assets/icons.js'

export function mountGlobe(container){
  const root=container.querySelector('#globe')
  const canvas=root.querySelector('canvas')
  const button=container.querySelector('.rotation')
  const context=canvas.getContext('2d')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  const scene=new Scene()
  const camera=new PerspectiveCamera(45,1,1,1200)
  camera.position.z=590
  camera.updateMatrixWorld()
  const globe=new Group()
  scene.add(globe)
  const renderer=new CSS3DRenderer({element:container.querySelector('.scene')})
  const radius=164
  const {sin,cos,PI}=Math
  const position=(lat,lon,r=radius)=> new Vector3(r*cos(lat)*sin(lon),r*sin(lat),r*cos(lat)*cos(lon))
  const logos=[]
  // Use spherical Fibonacci placement for an even distribution without pole clusters.
  const entries=Object.entries(icons)
  entries.forEach(([name,[color,path]],i)=>{
    const tile=document.createElement('div')
    tile.className='technology'
    tile.innerHTML=`<svg viewBox="0 0 24 24" fill="#${color}"><path d="${path}"/></svg>`
    if(name==='JavaScript')tile.style.background='#ffde36'
    const sprite=new CSS3DSprite(tile)
    const lat=Math.asin(1-2*(i+.5)/entries.length)
    const lon=i*PI*(3-Math.sqrt(5))
    sprite.position.copy(position(lat,lon,176))
    globe.add(sprite)
    logos.push(sprite)
  })
  const dots=[]
  for(let lat=-84;lat<=84;lat+=6){
    const phi=lat*PI/180
    const n=Math.max(6,Math.round(60*cos(phi)))
    for(let i=0;i<n;i++)dots.push(position(phi,2*PI*i/n))
  }
  const wire=[]
  for(let j=-2;j<=2;j++){
    wire.push(Array.from({length:81},(_,k)=>position(j*PI/6,k*PI/40)))
  }
  for(let j=0;j<6;j++)wire.push(Array.from({length:81},(_,k)=>position(k*PI/40,j*PI/6)))

  const projected=new Vector3()
  const mvp=new Matrix4()
  let size=0
  let yaw=.55,pitch=.18,active=false,paused=motion.matches,frame=0,last=0,drag,velocity=0
  function draw(){
    if(!size)return
    globe.rotation.set(pitch,yaw,-.13,'YXZ')
    scene.updateMatrixWorld()
    mvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(globe.matrixWorld)
    context.clearRect(0,0,size,size)
    const half=size/2
    const gradient=context.createRadialGradient(half*.72,half*.62,0,half,half,half*.72)
    gradient.addColorStop(0,'#fff')
    gradient.addColorStop(1,'#e8eeff')
    context.fillStyle=gradient
    context.beginPath()
    context.arc(half,half,half*.7,0,2*PI)
    context.fill()
    context.strokeStyle='rgba(70,101,225,.13)'
    context.lineWidth=.85
    for(const loop of wire){
      context.beginPath()
      for(const point of loop){
        projected.copy(point).applyMatrix4(mvp)
        context.lineTo(half*(1+projected.x),half*(1-projected.y))
      }
      context.stroke()
    }
    context.fillStyle='rgba(54,85,221,.54)'
    context.beginPath()
    for(const v of dots){
      projected.copy(v).applyMatrix4(globe.matrixWorld)
      if(projected.z<0)continue
      projected.copy(v).applyMatrix4(mvp)
      const x=half*(1+projected.x), y=half*(1-projected.y)
      context.moveTo(x+.98,y);context.arc(x,y,.98,0,PI*2)
    }
    context.fill()
    for(const sprite of logos){
      const z=sprite.matrixWorld.elements[14]
      const front=Math.max(0,Math.min(1,(z+65)/110))
      sprite.element.style.opacity=String(.15+.85*front)
      sprite.element.style.zIndex=String(200+Math.floor(z))
    }
    renderer.render(scene,camera)
  }
  function resize(){
    size=Math.round(root.getBoundingClientRect().width)
    if(!size)return
    const scale=Math.min(window.devicePixelRatio||1,2)
    canvas.width=canvas.height=Math.round(size*scale)
    context.setTransform(scale,0,0,scale,0,0)
    renderer.setSize(size,size)
    draw()
  }
  function animate(time){
    frame=0
    if(!active||paused||drag||document.hidden)return
    if(time-last>=30){
      const delta=Math.min(64,time-last)/1000
      last=time
      yaw+=delta*(.255+velocity)
      velocity*=Math.exp(-3.9*delta)
      draw()
    }
    frame=requestAnimationFrame(animate)
  }
  function run(){
    if(frame)cancelAnimationFrame(frame)
    frame=0
    button.textContent=paused?'Play':'Pause'
    button.setAttribute('aria-label',paused?'Play globe rotation':'Pause globe rotation')
    if(active&&!paused&&!drag&&!document.hidden){
      last=performance.now()
      frame=requestAnimationFrame(animate)
    }
  }
  root.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,t:e.timeStamp}
    root.setPointerCapture(e.pointerId)
    velocity=0;run()
  })
  root.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return
    const dx=(e.clientX-drag.x)*4/size
    velocity=Math.max(-3,Math.min(3,dx*1000/Math.max(e.timeStamp-drag.t,12)))
    yaw+=dx
    pitch=Math.max(-1.3,Math.min(1.3,pitch+(e.clientY-drag.y)*3/size))
    drag.x=e.clientX;drag.y=e.clientY;drag.t=e.timeStamp
    draw()
  })
  root.addEventListener('lostpointercapture',()=>{drag=null;run()})
  root.addEventListener('keydown',e=>{
    if(!e.key.startsWith('Arrow'))return
    e.preventDefault()
    if(e.key==='ArrowRight')yaw+=.35
    if(e.key==='ArrowLeft')yaw-=.35
    if(e.key==='ArrowUp')pitch-=.27
    if(e.key==='ArrowDown')pitch+=.27
    draw()
  })
  button.addEventListener('click',()=>{paused=!paused;velocity=0;run()})
  motion.addEventListener('change',()=>{paused=motion.matches;run()})
  document.addEventListener('visibilitychange',run)
  new ResizeObserver(resize).observe(root)
  new IntersectionObserver(([entry])=>{active=entry.isIntersecting;run()}).observe(root)
  container.classList.add('loaded')
  resize()
  run()
}
