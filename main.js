const menu = document.querySelector('.menu')
const nav = document.querySelector('#nav')
const header = document.querySelector('.site-header')
const motion = matchMedia('(prefers-reduced-motion: no-preference)')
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
const bookLink = header.querySelector('.book')
const contact = document.querySelector('#book')
function updateNav() {
  const cursor = header.offsetHeight + 80
  const index = destinations.findLastIndex(section => section.getBoundingClientRect().top <= cursor)
  // On taller screens the final section can't scroll all the way to the header.
  const inContact = contact.getBoundingClientRect().top <= cursor ||
    window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1
  if (inContact) bookLink.setAttribute('aria-current','location')
  else bookLink.removeAttribute('aria-current')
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

// Without JavaScript every thumbnail links straight to the full photograph.
const galleryToggle = document.querySelector('.gallery-toggle')
const morePhotos = document.querySelector('#more-photos')
const photos = [...document.querySelectorAll('.photo-grid a')]
const viewer = document.querySelector('#photo-viewer')
const frame = viewer.querySelector('.photo-frame')
let currentPhoto = 0

morePhotos.hidden = true
galleryToggle.hidden = false
galleryToggle.addEventListener('click', () => {
  const expanded = morePhotos.hidden
  morePhotos.hidden = !expanded
  galleryToggle.setAttribute('aria-expanded', String(expanded))
  galleryToggle.querySelector('span').textContent = expanded ? 'Show fewer photos' : 'View all ' + photos.length + ' photos'
  if (expanded) {
    morePhotos.querySelector('a').focus({preventScroll:true})
    morePhotos.scrollIntoView({block:'start'})
  } else {
    document.querySelector('#gallery').scrollIntoView({block:'start'})
  }
})

function displayPhoto(index) {
  // Use the requested step before wrapping from the last photo to the first.
  const direction = Math.sign(index - currentPhoto)
  currentPhoto = (index + photos.length) % photos.length
  const link = photos[currentPhoto]
  const thumb = link.querySelector('img')
  const count = String(currentPhoto + 1).padStart(2, '0') + ' / ' + photos.length
  viewer.querySelector('.photo-count').textContent = count
  viewer.querySelector('.photo-caption').textContent = thumb.alt
  viewer.querySelector('.photo-credit').textContent = link.dataset.credit ? 'Photo by ' + link.dataset.credit : ''

  // Animate the container so switching from preview to full resolution is seamless.
  const shot = document.createElement('div')
  shot.className = 'photo-shot'
  const preview = new Image()
  preview.src = thumb.src
  preview.alt = thumb.alt
  shot.append(preview)
  const previous = frame.lastElementChild
  if (viewer.open && previous && motion.matches) {
    frame.style.setProperty('--step', direction)
    previous.classList.add('leaving')
    previous.setAttribute('aria-hidden', 'true')
    previous.onanimationend = () => previous.remove()
    // Drop any earlier transition if the visitor moves through several photos quickly.
    frame.replaceChildren(previous, shot)
  } else {
    shot.classList.add('opening')
    frame.replaceChildren(shot)
  }
  const full = new Image()
  full.alt = thumb.alt
  full.onload = () => preview.replaceWith(full)
  full.src = link.href
}

if (viewer.showModal) {
  photos.forEach((link, index) => {
    link.setAttribute('aria-haspopup', 'dialog')
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      displayPhoto(index)
      viewer.showModal()
    })
  })
}
viewer.querySelector('.previous').addEventListener('click', () => displayPhoto(currentPhoto - 1))
viewer.querySelector('.next').addEventListener('click', () => displayPhoto(currentPhoto + 1))
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
    event.preventDefault()
    displayPhoto(currentPhoto + (event.key === 'ArrowRight' ? 1 : -1))
  }
})
let swipeStart
frame.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null
}, {passive:true})
frame.addEventListener('touchcancel', () => { swipeStart = null })
frame.addEventListener('touchend', event => {
  if (!swipeStart || event.touches.length) return
  const dx = event.changedTouches[0].clientX - swipeStart.clientX
  const dy = event.changedTouches[0].clientY - swipeStart.clientY
  swipeStart = null
  if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
    displayPhoto(currentPhoto + (dx < 0 ? 1 : -1))
  }
}, {passive:true})
viewer.addEventListener('close', () => {
  frame.replaceChildren()
  swipeStart = null
})

// Content is visible by default. Only introduce an element on its first visit.
if (motion.matches && 'IntersectionObserver' in window) {
  const entrances = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      entrances.unobserve(entry.target)
      entry.target.setAttribute('data-entered', '')
    }
  }, {rootMargin: '0px 0px 8px'})
  document.querySelectorAll([
    '.story-photo', '.story-copy', '.thread', '.impact > div:first-child',
    '.milestones article', '.work-intro', '.services article', '.booking-details',
    '.speak-left', '.talks', '.words',
    '.events-grid > div', '.media > h2', '.media-grid > *',
    '.gallery h2', '.photo-grid a', '.contact .wrap'
  ].join(',')).forEach(element => entrances.observe(element))
}
