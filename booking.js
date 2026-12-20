(() => {
  'use strict';
  const root = document.getElementById('booking');
  if (!root) return;
  const { services, team } = window.rubini;
  const staff = team.map(person => ({ ...person, name: person.name || person.label }));
  const steps = () => ['service', ...(staff.length && !state.preferred ? ['barber'] : []), 'schedule', 'contact', 'review'];
  const titles = {
    service: 'Scegli il servizio',
    barber: 'Scegli il barbiere',
    schedule: 'Scegli giorno e ora',
    contact: 'I tuoi contatti',
    review: 'Il tuo riepilogo',
    end: 'Prova completata'
  };
  const path = {
    forward: 'M3 12h17m-7-7 7 7-7 7',
    back: 'M21 12H4m7-7-7 7 7 7',
    prev: 'M15 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    repeat: 'M4 10a8 8 0 1 1 1 7M4 4v6h6'
  };
  const icon = key => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="${path[key]}"/></svg>`;
  const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const two = n => String(n).padStart(2, '0');
  const dateKey = date => [date.getFullYear(), two(date.getMonth() + 1), two(date.getDate())].join('-');
  const dateLabel = day => new Date(day + 'T12:00:00').toLocaleDateString('it-IT', { dateStyle: 'full' });
  const firstDay = new Date();
  firstDay.setDate(firstDay.getDate() + 1);
  const monthDate = offset => new Date(firstDay.getFullYear(), firstDay.getMonth() + offset, 1);
  const optionScope = { service: -1, barber: -1, preferred: false, month: 0, date: '', time: '' };
  let state = { ...optionScope, step: 'service' };
  let availability = {};
  let loading = false;
  let error = false;
  let request = 0;
  let sending = false;

  // This is the only connected provider. The demo never accepts identifiable data.
  const demo = {
    async availability({ month }) {
      const morning = ['09:00', '10:30', '11:00', '14:30', '16:00', '17:30'];
      const afternoon = ['09:30', '10:00', '11:30', '15:00', '16:30', '18:00'];
      const days = {};
      const date = new Date(month + '-01T12:00:00');
      while (dateKey(date).startsWith(month)) {
        const key = dateKey(date);
        if (key >= dateKey(firstDay)) days[key] = date.getDate() % 2 ? morning : afternoon;
        date.setDate(date.getDate() + 1);
      }
      return days;
    },
    async reserve() { return { status: 'demo' }; }
  };
  const agenda = demo;

  const meta = service => [service.duration, service.price].filter(Boolean).map(escape).join(' · ');
  function choice(action, index, name, subtitle = '', info = '') {
    return `<button class="bk-choice" type="button" data-bk="${action}" data-value="${index}">
      <span class="bk-n">${index < 0 ? '—' : two(index + 1)}</span>
      <span class="bk-name">${escape(name)}${subtitle ? `<span>${escape(subtitle)}</span>` : ''}</span>
      ${info ? `<span class="bk-info">${info}</span>` : ''}
      <span class="bk-go">${icon('forward')}</span>
    </button>`;
  }
  function action(key, text, disabled = false, symbol = 'forward') {
    return `<button class="bk-action" type="button" data-bk="${key}" ${disabled ? 'disabled' : ''}>${text} ${icon(symbol)}</button>`;
  }
  function calendar() {
    const month = monthDate(state.month);
    const label = month.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
    const dates = [];
    const day = new Date(month);
    while (day.getMonth() === month.getMonth()) {
      const key = dateKey(day);
      dates.push(`<button type="button" data-bk="date" data-value="${key}" aria-label="${dateLabel(key)}" aria-pressed="${state.date === key}" tabindex="${state.date === key ? 0 : -1}" ${availability[key]?.length ? '' : 'disabled'}>${day.getDate()}</button>`);
      day.setDate(day.getDate() + 1);
    }
    const empty = !Object.values(availability).some(hours => hours.length);
    return `<div class="bk-when">
      <div class="bk-cal">
        <div class="bk-month">
          <button type="button" aria-label="Mese precedente" data-bk="prev" ${state.month === 0 ? 'disabled' : ''}>${icon('prev')}</button>
          <strong aria-live="polite">${label}</strong>
          <button type="button" aria-label="Mese successivo" data-bk="next" ${state.month >= 3 ? 'disabled' : ''}>${icon('next')}</button>
        </div>
        <div class="bk-days" role="group" aria-label="Giorni di ${label}. Usa le frecce per spostarti e Invio per selezionare.">
          ${['Lu','Ma','Me','Gi','Ve','Sa','Do'].map(d => `<span aria-hidden="true">${d}</span>`).join('')}
          ${'<i></i>'.repeat((month.getDay() + 6) % 7)}${dates.join('')}
        </div>
      </div>
      <div class="bk-hours">
        ${loading ? '<p role="status">Cerco gli orari…</p>' :
          error ? '<p role="alert">Non riesco a caricare gli orari.</p>' + action('retry', 'Riprova') :
          empty ? '<p role="status">Nessun posto in questo mese. Prova un altro mese.</p>' :
          `<strong aria-live="polite">${dateLabel(state.date)}</strong>
          <div class="bk-slots" role="group" aria-label="Orari di esempio">
          ${availability[state.date].map(hour => `<button type="button" data-bk="time" data-value="${hour}" aria-pressed="${hour === state.time}">${hour}</button>`).join('')}
          </div>${action('continue', 'Continua', !state.time)}`}
      </div>
    </div>`;
  }

  function contents() {
    const service = services[state.service];
    switch (state.step) {
      case 'service': {
        const selected = state.preferred
          ? `<div class="bk-preference"><span>${escape(staff[state.barber].name)}</span><button type="button" data-bk="restart">Cambia barbiere</button></div>`
          : '';
        return selected + `<div class="bk-list">${services.map((item, index) => choice('service', index, item.name, item.description, meta(item))).join('')}</div>`;
      }
      case 'barber':
        return `<div class="bk-list">${choice('barber', -1, 'Prima disponibilità')}${staff.map((item, index) => choice('barber', index, item.name)).join('')}</div>`;
      case 'schedule':
        return calendar();
      case 'contact':
        return `<div class="bk-data">
          <label>Nome<input disabled value="Cliente demo" autocomplete="off"></label>
          <label>Telefono<input disabled value="+39 ••• ••• ••••" autocomplete="off"></label>
        </div><div class="bk-footer"><p>Questi dati sono di esempio. Puoi proseguire senza inserire nulla.</p>${action('review', 'Vedi riepilogo')}</div>`;
      case 'review':
        return `<dl class="bk-review">
          <div><dt>Servizio</dt><dd>${escape(service.name)} ${meta(service)}</dd></div>
          <div><dt>Barbiere</dt><dd>${escape(staff[state.barber]?.name || 'Prima disponibilità')}</dd></div>
          <div><dt>Giorno</dt><dd>${dateLabel(state.date)}</dd></div>
          <div><dt>Ora</dt><dd>${state.time}</dd></div>
          <div><dt>Contatti</dt><dd>Cliente demo · +39 ••• ••• ••••</dd></div>
        </dl><div class="bk-footer"><p>La conferma conclude solo la prova.</p>${action('confirm', 'Conferma demo')}</div>`;
      case 'end':
        return `<div class="bk-footer"><p>Nessun appuntamento fissato. I tuoi dati non sono stati raccolti.</p>${action('restart', 'Ricomincia', false, 'repeat')}</div>`;
    }
  }

  function render(focus = false) {
    const path = steps();
    const progress = state.step === 'end' ? path.length : path.indexOf(state.step) + 1;
    const selected = services[state.service];
    const summary = selected && ['schedule', 'contact', 'barber'].includes(state.step)
      ? [escape(selected.name), meta(selected), state.step !== 'barber' && staff[state.barber] ? escape(staff[state.barber].name) : ''].filter(Boolean).join(' · ')
      : '';
    root.innerHTML = `<div class="bk-meta">
      <span class="bk-demo">Demo</span>
      <span class="bk-notice">Nessun invio di dati o prenotazione reale.</span>
      <span class="bk-progress" aria-label="Passaggio ${progress} di ${path.length}">${two(progress)} / ${two(path.length)}</span>
    </div>
    <div class="bk-bar" aria-hidden="true"><div style="width:${progress / path.length * 100}%"></div></div>
    <div class="bk-heading">
      ${state.step !== 'service' && state.step !== 'end' ? `<button type="button" aria-label="Indietro" data-bk="back">${icon('back')}</button>` : ''}
      <h3 tabindex="-1">${titles[state.step]}</h3>
      ${summary ? `<span class="bk-summary">${summary}</span>` : ''}
    </div>
    <div class="bk-stage">${contents()}</div>`;
    if (focus) {
      root.querySelector('h3').focus({ preventScroll: true });
      const rect = root.getBoundingClientRect();
      if (rect.top < document.querySelector('.mast').offsetHeight || rect.bottom > innerHeight) root.scrollIntoView({ block: 'start' });
    }
  }
  function updateCalendar(target = '') {
    const stage = root.querySelector('.bk-stage');
    stage.innerHTML = calendar();
    if (target) stage.querySelector(target)?.focus({ preventScroll: true });
  }
  async function loadMonth(focus = '') {
    const id = ++request;
    loading = true;
    error = false;
    availability = {};
    updateCalendar();
    try {
      const result = await agenda.availability({
        service: services[state.service],
        barber: staff[state.barber] || null,
        month: dateKey(monthDate(state.month)).slice(0, 7)
      });
      if (id !== request || state.step !== 'schedule') return;
      availability = result;
      if (!result[state.date]?.length) state.date = Object.keys(result).find(key => result[key].length) || '';
      if (!result[state.date]?.includes(state.time)) state.time = '';
    } catch {
      if (id !== request || state.step !== 'schedule') return;
      error = true;
    }
    if (id !== request || state.step !== 'schedule') return;
    loading = false;
    updateCalendar(focus);
  }
  function go(step, focus = true) {
    state.step = step;
    if (step === 'schedule') loading = true;
    render(focus);
    if (step === 'schedule') loadMonth();
  }
  function choose(index, fromList = false) {
    if (!services[index]) return;
    const preferred = !fromList && state.preferred;
    state = { ...optionScope, service: index, preferred, barber: preferred ? state.barber : -1 };
    go(steps()[1], !fromList);
  }
  window.selectService = index => choose(index, true);
  window.selectBarber = index => {
    if (!staff[index]) return;
    state = { ...optionScope, barber: index, preferred: true };
    go('service', false);
  };
  document.addEventListener('click', event => {
    if (state.step === 'end' && event.target.closest('a[href="#prenota"]')) {
      state = { ...optionScope };
      go('service', false);
    }
  });

  root.addEventListener('keydown', event => {
    if (event.target.dataset.bk !== 'date') return;
    const directions = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
    const offset = directions[event.key];
    if (!offset) return;
    event.preventDefault();
    const buttons = Array.from(root.querySelectorAll('[data-bk="date"]'));
    let index = buttons.indexOf(event.target) + offset;
    while (buttons[index]?.disabled) index += offset;
    if (buttons[index]) {
      event.target.tabIndex = -1;
      buttons[index].tabIndex = 0;
      buttons[index].focus();
    }
  });

  root.addEventListener('click', async event => {
    const button = event.target.closest('button[data-bk]');
    if (!button || button.disabled || sending) return;
    const { bk, value } = button.dataset;
    switch (bk) {
      case 'service': choose(Number(value)); break;
      case 'barber':
        if (state.barber !== Number(value)) state.time = '';
        state.barber = Number(value);
        go('schedule');
        break;
      case 'prev':
      case 'next':
        state.month += bk === 'prev' ? -1 : 1;
        state.time = '';
        loadMonth(`[data-bk="${state.month === 0 ? 'next' : state.month === 3 ? 'prev' : bk}"]`);
        break;
      case 'retry': loadMonth(); break;
      case 'date':
        state.date = value;
        state.time = '';
        updateCalendar(`[data-value="${value}"]`);
        break;
      case 'time':
        state.time = value;
        updateCalendar(`[data-value="${value}"]`);
        break;
      case 'continue': if (state.time) go('contact'); break;
      case 'review': go('review'); break;
      case 'confirm': {
        sending = true;
        try {
          const result = await agenda.reserve({ service: services[state.service], barber: staff[state.barber] || null, date: state.date, time: state.time });
          if (result.status === 'demo') go('end');
        } finally { sending = false; }
        break;
      }
      case 'restart': state = { ...optionScope }; go('service'); break;
      case 'back': {
        const path = steps();
        go(path[path.indexOf(state.step) - 1]);
        break;
      }
    }
  });
  render();
})();
