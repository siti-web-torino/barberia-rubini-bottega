(() => {
  'use strict'
  const $ = (selector, parent = document) => parent.querySelector(selector)
  const all = (selector, parent = document) => Array.from(parent.querySelectorAll(selector))
  const clone = id => $(id).content.firstElementChild.cloneNode(true)
  const { services, team, reviews, contacts, photos, atmosphere, portraits, heroVideo } = window.rubini
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const two = n => String(n).padStart(2, '0')
  const root = document.documentElement
  const body = document.body
  const mast = $('.mast')
  const menu = $('#menu')
  const trigger = $('.toggle')
  const modal = $('dialog')

  function photo(key, sizes = '(max-width:760px) 88vw, 42vw') {
    const [, alt, focus, width] = photos[key]
    const img = new Image()
    img.className = 'photo'
    img.loading = 'lazy'
    img.decoding = 'async'
    img.alt = alt
    img.style.setProperty('--focus', focus)
    img.sizes = sizes
    img.srcset = `/assets/${key}-sm.webp 700w, /assets/${key}.webp ${width}w`
    img.src = `/assets/${key}.webp`
    return img
  }
  all('[data-image]').forEach(el => el.append(photo(el.dataset.image)))

  function toggleMenu(open) {
    menu.hidden = !open
    body.classList.toggle('menu-open', open)
    trigger.setAttribute('aria-expanded', open)
    trigger.setAttribute('aria-label', open ? 'Chiudi menu' : 'Apri menu')
    $('main').inert = $('footer').inert = open
  }
  trigger.onclick = () => toggleMenu(menu.hidden)
  for (const box of [menu, mast]) {
    box.addEventListener('click', event => {
      if (!menu.hidden && event.target.closest('a')) toggleMenu(false)
    })
  }
  document.addEventListener('keydown', event => {
    if (menu.hidden) return
    if (event.key === 'Escape') {
      toggleMenu(false)
      trigger.focus()
    }
    const last = $('.cta', menu)
    if (event.key === 'Tab' && event.shiftKey && document.activeElement === trigger) {
      event.preventDefault()
      last.focus()
    } else if (event.key === 'Tab' && !event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      trigger.focus()
    }
  })
  function measure() {
    root.style.scrollPaddingTop = mast.offsetHeight + 'px'
    if (innerWidth > 1000 && !menu.hidden) toggleMenu(false)
  }
  window.addEventListener('resize', measure)
  window.addEventListener('hashchange', () => { if (!menu.hidden) toggleMenu(false) })
  measure()

  // Il comando scende a portata di pollice dopo l'apertura e lascia libero il calendario.
  const booking = $('#prenota')
  const intro = $('.intro')
  const mobile = matchMedia('(max-width:760px)')
  const dock = $('.mobile-book')
  const serviceSection = $('#servizi')
  let dockService = -1
  let tick = false
  function updateBook() {
    tick = false
    if (!mobile.matches) {
      body.classList.remove('floating')
      return
    }
    const bookBox = booking.getBoundingClientRect()
    const pastIntro = intro.getBoundingClientRect().bottom <= mast.offsetHeight + 4
    const inBooking = bookBox.top < innerHeight && bookBox.bottom > mast.offsetHeight
    const serviceBox = serviceSection.getBoundingClientRect()
    const inServices = serviceBox.top < innerHeight / 2 && serviceBox.bottom > innerHeight / 2
    const choice = inServices ? serviceRows.findIndex(({ row }) => row.classList.contains('active')) : -1
    if (choice !== dockService) {
      dockService = choice
      $('span', dock).textContent = choice < 0 ? 'Prenota il tuo posto' : 'Prenota · ' + services[choice].name
    }
    body.classList.toggle('floating', pastIntro && !inBooking)
  }
  dock.onclick = () => { if (dockService >= 0) window.selectService(dockService) }
  function queueUpdate() {
    if (!tick) {
      tick = true
      requestAnimationFrame(updateBook)
    }
  }
  window.addEventListener('scroll', queueUpdate, { passive: true })
  window.addEventListener('resize', queueUpdate)
  new ResizeObserver(queueUpdate).observe(booking)
  queueUpdate()

  function arrows(el, move) {
    all('[data-dir]', el).forEach(btn => btn.onclick = () => move(Number(btn.dataset.dir)))
  }
  function swipe(el, move) {
    let start
    el.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null
    }, { passive: true })
    el.addEventListener('touchend', event => {
      if (!start) return
      const dx = start.clientX - event.changedTouches[0].clientX
      const dy = start.clientY - event.changedTouches[0].clientY
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.3 * Math.abs(dy)) move(Math.sign(dx))
      start = null
    }, { passive: true })
  }

  const reel = $('.reel')
  const films = all('.film', reel)
  let current = 0
  function change(delta) {
    current = (current + delta + films.length) % films.length
    films.forEach((film, i) => {
      film.classList.toggle('current', i === current)
      film.setAttribute('aria-hidden', i !== current)
    })
    $('.count', reel).textContent = two(current + 1)
    $('.counter', reel).style.setProperty('--step', current)
    playClip()
  }
  arrows(reel, change)
  swipe($('.slides'), change)

  // Filmato facoltativo. La foto resta visibile in caso di rete lenta o riproduzione bloccata.
  let clip, visible = false
  function playClip() {
    if (!heroVideo) return
    if (current || !visible || root.classList.contains('opening') || document.hidden || motion.matches || navigator.connection?.saveData) {
      clip?.pause()
      clip?.classList.remove('playing')
      return
    }
    if (!clip) {
      clip = document.createElement('video')
      clip.className = 'photo'
      clip.muted = clip.playsInline = true
      clip.setAttribute('aria-hidden', 'true')
      clip.onplaying = () => clip.classList.add('playing')
      clip.onended = () => clip.classList.remove('playing')
      clip.src = heroVideo
      films[0].append(clip)
    }
    clip.play().catch(() => clip.classList.remove('playing'))
  }
  if (heroVideo) {
    if (root.classList.contains('opening')) {
      new MutationObserver((changes, observer) => {
        if (root.classList.contains('opening')) return
        observer.disconnect()
        playClip()
      }).observe(root, { attributes: true, attributeFilter: ['class'] })
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      playClip()
    }).observe(reel)
    document.addEventListener('visibilitychange', playClip)
    motion.addEventListener('change', playClip)
  }

  // Il listino resta consultabile senza cambiare selezione al solo passaggio del mouse.
  const serviceRows = services.map((service, i) => {
    const row = clone('#service-row')
    const pic = photo(service.photo)
    pic.classList.add('servicepic')
    $('.servicepics').append(pic)
    const button = $('button', row)
    const details = $('.sdetail', row)
    const link = $('a', row)
    details.id = 'servizio-' + service.id
    button.setAttribute('aria-controls', details.id)
    $('span', button).textContent = service.name
    $('p', details).textContent = service.description
    $('strong', details).textContent = [service.duration, service.price].filter(Boolean).join(' · ')
    link.dataset.service = i
    link.setAttribute('aria-label', 'Prenota ' + service.name)
    link.onclick = () => window.selectService(i)
    button.onclick = () => openService(i, true)
    $('.slist').append(row)
    return { row, button, details, pic }
  })
  function openService(index, clicked = false) {
    serviceRows.forEach(({ row, button, details, pic }, i) => {
      const active = i === index
      const expanded = active && !(clicked && row.classList.contains('active'))
      button.setAttribute('aria-expanded', expanded)
      details.inert = !expanded
      details.setAttribute('aria-hidden', !expanded)
      row.classList.toggle('active', expanded)
      pic.setAttribute('aria-hidden', !active)
      pic.classList.toggle('selected', active)
    })
    queueUpdate()
  }
  openService(0)

  if (team.every(person => person.name)) $('.teamcopy small').hidden = true
  team.forEach((person, i) => {
    const card = clone('#profile')
    const name = person.name || person.label
    $('.frame', card).append(photo(person.image, '(max-width:760px) 78vw, 32vw'))
    $('h3', card).textContent = name
    $('.bio', card).textContent = person.bio || ''
    $('.passion', card).textContent = person.passion || ''
    $('.personal', card).textContent = person.quote ? '«' + person.quote + '»' : person.name ? '' : person.prompt
    const link = $('a', card)
    link.dataset.barber = i
    link.setAttribute('aria-label', 'Prenota con me, ' + name)
    link.onclick = () => window.selectBarber(i)
    $('.people').append(card)
  })

  // I due album hanno una navigazione a schermo intero indipendente.
  const strip = $('.photo-strip')
  let album, selected
  function show(index) {
    selected = (index + album.length) % album.length
    const key = album[selected]
    const [label, alt] = photos[key]
    const image = $('img', modal)
    image.alt = alt
    image.src = '/assets/' + key + '.webp'
    $('span', modal).textContent = `${label} · ${two(selected + 1)} / ${two(album.length)}`
    if (!motion.matches) image.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 380 })
  }
  function fillAlbum(target, keys) {
    keys.forEach((key, index) => {
      const btn = clone('#gallery-item')
      const [label] = photos[key]
      const caption = $('.caption', btn)
      btn.dataset.photo = key
      btn.setAttribute('aria-label', 'Apri foto — ' + label)
      btn.setAttribute('aria-haspopup', 'dialog')
      $('.g-photo', btn).append(photo(key, '(max-width:760px) 88vw, 35vw'))
      caption.textContent = label
      caption.dataset.index = two(index + 1)
      btn.onclick = () => {
        album = keys
        show(index)
        modal.showModal()
      }
      target.append(btn)
    })
  }
  fillAlbum(strip, atmosphere)
  fillAlbum($('.gallery-track'), portraits)
  $('.dismiss', modal).onclick = () => modal.close()
  modal.onclick = event => { if (event.target === modal) modal.close() }
  modal.onkeydown = event => {
    if (event.key === 'ArrowRight') show(selected + 1)
    if (event.key === 'ArrowLeft') show(selected - 1)
  }
  const browse = delta => show(selected + delta)
  arrows(modal, browse)
  swipe($('img', modal), browse)

  const prev = $('.atmosphere [data-dir="-1"]')
  const next = $('.atmosphere [data-dir="1"]')
  const rule = $('.scroll-rule')
  const frames = all('.g-item', strip)
  function meter() {
    const { scrollLeft, scrollWidth, clientWidth } = strip
    prev.disabled = scrollLeft < 2
    next.disabled = scrollLeft >= scrollWidth - clientWidth - 2
    rule.style.setProperty('--share', 100 * clientWidth / scrollWidth + '%')
    rule.style.setProperty('--shift', 100 * scrollLeft / clientWidth + '%')
  }
  function scrollAlbum(dir) {
    const points = frames.map(item => item.offsetLeft - frames[0].offsetLeft)
    const target = dir > 0
      ? points.find(point => point > strip.scrollLeft + 3) ?? strip.scrollWidth
      : points.reverse().find(point => point < strip.scrollLeft - 3) ?? 0
    strip.scrollTo({ left: target, behavior: motion.matches ? 'instant' : 'smooth' })
  }
  strip.addEventListener('scroll', meter, { passive: true })
  strip.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    event.preventDefault()
    scrollAlbum(event.key === 'ArrowLeft' ? -1 : 1)
  })
  arrows($('.atmosphere'), scrollAlbum)
  new ResizeObserver(meter).observe(strip)
  meter()

  const published = reviews.filter(review => review.text && review.author)
  if (published.length) {
    const section = $('#recensioni')
    const quote = $('figure', section)
    let index = 0
    section.hidden = false
    $('.arrows', section).hidden = published.length < 2
    function rotate(delta) {
      index = (index + delta + published.length) % published.length
      $('blockquote', quote).textContent = '«' + published[index].text + '»'
      $('figcaption', quote).textContent = published[index].author
      if (!motion.matches) quote.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 480)
    }
    arrows(section, rotate)
    swipe(quote, rotate)
    rotate(0)
  }

  function contact(title, value, url) {
    if (!value) return
    $('.pending').hidden = true
    const box = document.createElement('div')
    const heading = document.createElement('h3')
    heading.textContent = title
    const link = url && /^(https:\/\/|tel:)/.test(url)
    const item = document.createElement(link ? 'a' : 'p')
    if (link) item.href = url
    item.textContent = value
    box.append(heading, item)
    $('.details').append(box)
  }
  contact('Dove siamo', contacts.address, contacts.directions)
  contact('Orari', contacts.hours.join('\n'))
  contact('Telefono', contacts.phone, 'tel:' + contacts.phone?.replace(/[^+\d]/g, ''))
  if (contacts.instagram) contact('Instagram', 'Seguici su Instagram', contacts.instagram)

  // Su un accesso diretto le dimensioni finali dipendono anche dai caratteri e dai profili.
  const target = document.getElementById(location.hash.slice(1))
  if (target && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
    window.addEventListener('pageshow', async () => {
      await document.fonts.ready
      requestAnimationFrame(() => {
        if (location.hash === '#' + target.id) target.scrollIntoView({ behavior: 'instant' })
      })
    }, { once: true })
  }

  if (!window.gsap || !window.ScrollTrigger) return
  gsap.registerPlugin(ScrollTrigger)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    if (!root.classList.contains('opening') && !location.hash) {
      gsap.from('.lead>*', { opacity: 0, y: 18, stagger: .08, duration: .8, clearProps: 'transform,opacity' })
    }
    gsap.to('.film>img', {
      scale: 1.07, yPercent: 3,
      scrollTrigger: { trigger: '.intro', start: 'top top', end: 'bottom top', scrub: true }
    })
    gsap.fromTo('.scene img', { scale: 1.09, yPercent: -3 }, {
      scale: 1.09, yPercent: 3, ease: 'none',
      scrollTrigger: { trigger: '.philosophy', start: 'top bottom', end: 'bottom top', scrub: true }
    })
    all('.reveal, .frame, .gallery-track .g-photo').forEach(el => {
      const isPhoto = el.matches('.frame, .g-photo')
      const from = isPhoto ? { clipPath: 'inset(0 0 17% 0)', opacity: .45 } : { y: 21, opacity: 0 }
      gsap.from(el, {
        ...from, duration: isPhoto ? 1.15 : .84, ease: 'power3.out',
        clearProps: 'transform,clipPath,opacity',
        scrollTrigger: { trigger: el, start: 'top 96%', once: true }
      })
    })
    all('.thread').forEach(el => gsap.fromTo(el, { '--line': 0 }, {
      '--line': 1, ease: 'power2.out', duration: 1.35,
      scrollTrigger: { trigger: el, start: 'top 93%', once: true }
    }))
  })
})()
