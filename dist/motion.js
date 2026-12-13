;(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const items = document.querySelectorAll('.section-line, .project, .photo, .about-copy, .study>div, .skill-section>div, .skills>div, .credential, .contact-inner')
  const progress = document.querySelector('.progress')
  let wordList = []
  const introText = document.querySelector('.about-copy p:nth-of-type(2)')
  // Magic UI Text Reveal, adapted for a paragraph that remains in the normal reading flow.
  if(!reduce.matches) {
    const phrase = introText.textContent
    wordList = phrase.split(' ').map(word=>{
      const span = document.createElement('span')
      span.textContent = word
      return span
    })
    introText.replaceChildren(...wordList.flatMap(word=>[word,' ']))
  }

  function paintScroll() {
    progress.style.transform = 'scaleX('+Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+')'
    if(!wordList.length)return
    const rect = introText.getBoundingClientRect()
    const t = reduce.matches ? 1 : Math.min(1,Math.max(0,(innerHeight-rect.top)/Math.min(innerHeight*.48,rect.height+180)))
    wordList.forEach((word,i)=>{
      const opacity = .49 + .51*Math.min(1,Math.max(0,(t*1.2-i/wordList.length)*5))
      word.style.opacity=opacity
    })
  }
  let ticking=false
  function schedule() {
    if(ticking)return
    ticking=true
    requestAnimationFrame(()=>{paintScroll();ticking=false})
  }
  paintScroll()
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  reduce.addEventListener('change',schedule)

  if('IntersectionObserver' in window) {
    const watch=new IntersectionObserver(entries=>{
      const now=entries.filter(e=>e.isIntersecting)
      now.forEach(({target},index)=>{
        watch.unobserve(target)
        if(reduce.matches)return
        target.animate([{opacity:0,transform:'translateY(20px)'},{opacity:1,transform:getComputedStyle(target).transform}],
          {duration:580,delay:Math.min(index,3)*70,fill:'backwards',easing:'cubic-bezier(.21,.75,.18,1)'})
      })
    },{threshold:.035,rootMargin:'0px 0px 10px'})
    items.forEach(el=>watch.observe(el))
  }

  // Tilt Card interaction. Keep the hit area stationary and rotate only the illustration.
  document.querySelectorAll('.project,.credential').forEach(card=>{
    const panel=card.querySelector('.art,.cert-paper')
    card.addEventListener('pointermove',e=>{
      if(reduce.matches||e.pointerType!=='mouse')return
      const box=card.getBoundingClientRect()
      const x=(e.clientX-box.left)/box.width, y=(e.clientY-box.top)/box.height
      panel.style.setProperty('--glow-x',x*100+'%')
      panel.style.setProperty('--glow-y',y*100+'%')
      panel.style.transform=`perspective(720px) rotateX(${(0.5-y)*11}deg) rotateY(${(x-.5)*13}deg) translateY(-3px)`
    })
    card.addEventListener('pointerleave',()=>panel.style.removeProperty('transform'))
  })

  // Only download Three.js when the visitor approaches the skills section.
  const orbit=document.querySelector('.orbit')
  function loadGlobe() {
    import('./globe.js').then(({mountGlobe})=>mountGlobe(orbit)).catch(()=>{orbit.hidden=true})
  }
  if('IntersectionObserver' in window){
    const load=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){load.disconnect();loadGlobe()}
    },{rootMargin:'600px'})
    load.observe(orbit)
  } else loadGlobe()
})()
