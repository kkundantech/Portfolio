const find = (selector, parent = document) => parent.querySelector(selector)
const all = (selector, parent = document) => [...parent.querySelectorAll(selector)]
const nav = find('nav')
const menu = find('.hamburger')

function setMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')))
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false)
})
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false)
    menu.focus()
  }
})
const navLinks = all('nav a, .talk')
const sections = navLinks.map(item => find(item.hash))
function updateNav() {
  const active = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5
    ? sections.length - 1
    : Math.max(0, sections.findLastIndex(el => el.getBoundingClientRect().top <= Math.max(innerHeight * .35, 100)))
  navLinks.forEach((item, i) => {
    if (i === active) item.setAttribute('aria-current','location')
    else item.removeAttribute('aria-current')
  })
}
updateNav()
window.addEventListener('scroll', updateNav, {passive: true})
window.addEventListener('resize', () => {
  if (getComputedStyle(menu).display === 'none') setMenu(false)
  updateNav()
})

const contact = find('.contact-links')
const copy = find('.copy')
let clearMessage
copy.addEventListener('click', async () => {
  const link = find('a', contact)
  const feedback = find('[role=status]',contact)
  clearTimeout(clearMessage)
  try {
    await navigator.clipboard.writeText(link.textContent)
    feedback.textContent = 'Email copied'
    find('use',copy).setAttribute('href','#check')
  } catch {
    const selected = document.getSelection()
    const range = document.createRange()
    range.selectNodeContents(link)
    selected.removeAllRanges()
    selected.addRange(range)
    feedback.textContent = 'Select Copy to copy the email'
  }
  clearMessage = setTimeout(() => {
    feedback.textContent = ''
    find('use',copy).setAttribute('href','#copy')
  },3000)
})

const projectData = {
  hostel: {
    name:'HostelSwap',
    repo:'Hostel-Room-Exchange-Multi-Party-Swap-Platform-MERN-Stack-College-UMS-',
    file:'backend/src/services/matching.service.js',
    branch:'main',
    intro:'What if Asha wants Ravi’s room, Ravi wants Noor’s, and Noor wants Asha’s? A direct swap won’t help. A three-way rotation works for all of them.',
    note:'I modeled eligible requests as a directed graph. A depth-first search finds cycles of two to five students. The app checks that everyone agrees and a warden approves before it updates the room assignments together.',
    start:setupSwap
  },
  intern: {
    name:'InternMatch',repo:'InternMatch',file:'server/services/resumeAnalyzer.js',branch:'master',
    intro:'Students can upload a résumé and see which internships match their skills. Organizations can also find students who choose to appear in their candidate search.',
    note:'The résumé parser treats terms like “JS” and “JavaScript” as the same skill. Required skills account for up to 50 points. Education, experience, preferred skills and relevant projects or certifications make up the other 50.',
    start:setupSkills
  },
  code: {
    name:'CodeDrop',repo:'CODEDROP',file:'api/src/routes/snippets.js',branch:'main',
    intro:'Paste code, get a short link and share it. I built the service with an Express API, PostgreSQL and Redis, then used Docker Compose to run them behind Nginx.',
    note:'Redis keeps a copy for ten minutes and refreshes it on each read. PostgreSQL still records every view. Deleting a snippet clears both its cached copy and the recent list.',
    start:setupCache
  }
}

const modal = find('dialog')
const details = find('#details')
const githubBase = 'https://github.com/kkundantech/'
function openProject(id) {
  const data = projectData[id]
  const url = githubBase + data.repo
  find('#project-title').textContent = data.name
  details.innerHTML = `
    <p>${data.intro}</p>
    <div class="demo ${id}"></div>
    <p>${data.note}</p>
    <div class="repo-links">
      <a class="button dark" href="${url}" target="_blank" rel="noopener noreferrer"><svg class="icon" aria-hidden="true"><use href="#github"/></svg>View on GitHub</a>
      <a class="text-link" href="${url}/blob/${data.branch}/${data.file}" target="_blank" rel="noopener noreferrer">See the code</a>
    </div>`
  data.start(find('.demo',details))
  modal.showModal()
  modal.scrollTop = 0
}
all('[data-project]').forEach(button => button.addEventListener('click',()=>openProject(button.dataset.project)))
find('.close').addEventListener('click',()=>modal.close())
modal.addEventListener('click', e => {
  if (e.target === modal) modal.close()
})

function setupSwap(demo) {
  const names = ['Asha','Ravi','Noor','Dev','Isha']
  demo.innerHTML = `
    <div class="demo-head"><h3>Try a room swap</h3>
      <select aria-label="Number of students">
      ${[2,3,4,5].map(n=>`<option value="${n}" ${n===3?'selected':''}>${n} students</option>`).join('')}
      </select>
    </div>
    <p>In this example, everyone has approved the swap.</p>
    <table class="swap-grid"><thead><tr><th>Student</th><th>Wants</th><th>Has</th></tr></thead><tbody></tbody></table>
    <div class="demo-controls"><button class="run" type="button">Run swap</button></div>
    <p class="demo-result" role="status"></p>`
  const select = find('select',demo)
  const button = find('button',demo)
  const result = find('[role=status]',demo)
  function render(done) {
    const count = Number(select.value)
    const intro = find('p',details)
    intro.textContent = count === 3 ? projectData.hostel.intro :
      count === 2 ? 'Asha and Ravi each want the other’s room. The simplest match is a direct two-person swap.' :
      'Each student wants the next person’s room, and ' + names[count-1] + ' wants Asha’s. A ' + count + '-person rotation completes the cycle.'
    const rooms = names.slice(0,count).map((_,i)=>101+i)
    const requests = rooms.map((_,i)=>rooms[(i+1)%count])
    const assigned = done ? requests : rooms
    find('tbody',demo).innerHTML = assigned.map((room,i)=>
      `<tr><td>${names[i]}</td><td>${requests[i]}</td><td>${room}</td></tr>`).join('')
    demo.classList.toggle('done',done)
    button.textContent = done ? 'Reset' : 'Run swap'
    result.hidden = !done
    result.textContent = done ? `All ${count} students got their requested rooms.` : ''
  }
  select.addEventListener('change',()=>render(false))
  button.addEventListener('click',()=>render(!demo.classList.contains('done')))
  render(false)
}

function setupSkills(demo) {
  const skills = ['React','Node.js','MongoDB','Git']
  demo.innerHTML = `
    <h3>Try a skills match</h3>
    <p>A sample internship requires React, Node.js, MongoDB and Git. Toggle the skills on a sample résumé.</p>
    <div class="demo-controls">${skills.map((skill,i)=>`<button type="button" aria-pressed="${i<2}">${skill}</button>`).join('')}</div>
    <div role="status"><p class="demo-result"></p><p class="missing"></p></div>`
  const buttons = all('button',demo)
  function score() {
    const missing = buttons.filter(b=>b.getAttribute('aria-pressed')==='false')
    const matches = skills.length - missing.length
    find('.demo-result',demo).textContent = `${matches} of ${skills.length} skills matched · ${matches * 50 / skills.length} of 50 points`
    const list = new Intl.ListFormat('en').format(missing.map(b=>b.textContent))
    find('.missing',demo).textContent = missing.length ? 'The résumé still needs ' + list + '.' : 'All required skills are listed.'
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{
    b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'))
    score()
  }))
  score()
}

function setupCache(demo) {
  demo.innerHTML = `
    <h3>Try a cache simulation</h3>
    <p>Open the same snippet twice. Then let the cached copy expire and open it again.</p>
    <div class="demo-controls"><button class="run" type="button">Open snippet</button><button class="expire" type="button" disabled>Skip 10 minutes</button></div>
    <p class="demo-result" role="status">0 views · The cache is empty.</p>`
  const skip = find('.expire',demo)
  const result = find('[role=status]',demo)
  let views = 0
  const count = () => views + (views === 1 ? ' view' : ' views')
  find('.run',demo).addEventListener('click',()=>{
    views++
    result.textContent = count() + ' · ' + (skip.disabled ? 'Loaded from PostgreSQL and saved in Redis.' : 'Served from Redis.')
    skip.disabled = false
  })
  skip.addEventListener('click',()=>{
    skip.disabled = true
    result.textContent = count() + ' · The cached copy expired.'
  })
}
