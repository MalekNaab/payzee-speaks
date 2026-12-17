const menu = document.querySelector('.menu')
const nav = document.querySelector('#nav')
const header = document.querySelector('.site-header')
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  nav.classList.toggle('show', open)
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('show')))
document.addEventListener('click', e => {
  if (nav.classList.contains('show') && !menu.contains(e.target)) setMenu(false)
})
document.addEventListener('focusin', e => {
  if (nav.classList.contains('show') && !header.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('show')) {
    setMenu(false)
    menu.focus()
  }
})
matchMedia('(max-width:950px)').addEventListener('change', () => setMenu(false))
const anchors = [...nav.querySelectorAll('a')]
const destinations = anchors.map(a => document.querySelector(a.hash))
function updateNav() {
  const cursor = header.offsetHeight + 80
  const index = destinations.findLastIndex(section => section.getBoundingClientRect().top <= cursor)
  const inContact = document.querySelector('#book').getBoundingClientRect().top <= cursor
  anchors.forEach((a,i) => {
    if (index === i && !inContact) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  })
}
updateNav()
window.addEventListener('scroll',updateNav,{passive:true})
window.addEventListener('resize',updateNav)
const video = document.querySelector('#film')
const slot = video.querySelector('.video-slot')
document.querySelectorAll('[data-video]').forEach(link => {
  link.addEventListener('click', e => {
    if (!video.showModal || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const iframe = document.createElement('iframe')
    iframe.title = 'Payzee Mahmod at TEDxLondonWomen'
    iframe.src = 'https://www.youtube-nocookie.com/embed/GkH0jZPLB5M?autoplay=1&rel=0'
    iframe.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'
    iframe.allowFullscreen = true
    iframe.referrerPolicy = 'strict-origin-when-cross-origin'
    slot.replaceChildren(iframe)
    video.showModal()
  })
})
video.addEventListener('close', () => slot.replaceChildren())
document.querySelector('#credits-btn').addEventListener('click', () => document.querySelector('#credits').showModal())
document.querySelectorAll('dialog').forEach(box => {
  box.querySelector('button.close').addEventListener('click', () => box.close())
  box.addEventListener('click', e => {
    const r = box.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close()
  })
})
