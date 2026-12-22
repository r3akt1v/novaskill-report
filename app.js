(function () {
  const { DATA, monthStats, loadFor } = window.Calc;
  const $ = s => document.querySelector(s);
  const $$ = s => document.querySelectorAll(s);
  const text = (s, v) => { $(s).textContent = v; };
  const dec = v => v.toFixed(1).replace('.', ',').replace(/,0$/, '');
  const num = v => v.toLocaleString('ru-RU');
  const el = (tag, cls, content) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (content !== undefined) e.textContent = content;
    return e;
  };

  const MONTHS = {
    jun: { name: 'Июнь', dative: 'июню' },
    jul: { name: 'Июль', dative: 'июлю' },
    aug: { name: 'Август', dative: 'августу' }
  };
  const KEYS = Object.keys(MONTHS);
  const max = DATA.months.aug.warm;

  function renderChart() {
    KEYS.forEach(key => {
      const s = monthStats(key);
      const group = el('button', 'col-group');
      group.type = 'button';
      group.dataset.month = key;
      group.setAttribute('aria-label', `${MONTHS[key].name}: тёплых ${s.warm} в день, горячих ${s.hot} в день`);
      [['warm', s.warm], ['hot', s.hot]].forEach(([type, value]) => {
        const bar = el('div', `bar bar-${type}`);
        bar.style.height = `${value / max * 100}%`;
        bar.append(el('span', 'val', value));
        group.append(bar);
      });
      group.append(el('span', 'col-label', MONTHS[key].name));
      $('#chart').append(group);
    });
  }

  function selectMonth(key) {
    const s = monthStats(key);
    const prev = MONTHS[KEYS[KEYS.indexOf(key) - 1]];
    const delta = v => v === null ? 'база периода' : `${v >= 0 ? '+' : '−'}${Math.round(Math.abs(v))}% к ${prev.dative}`;
    text('#kpi-warm', s.warm);
    text('#kpi-hot', s.hot);
    text('#kpi-ratio', dec(s.warmPerHot));
    text('#kpi-total', num(s.totalWarm));
    text('#kpi-warm-delta', delta(s.warmDelta));
    text('#kpi-hot-delta', delta(s.hotDelta));
    $$('[data-month]').forEach(b => {
      const active = b.dataset.month === key;
      b.setAttribute('aria-pressed', String(active));
      if (b.classList.contains('col-group')) b.classList.toggle('is-active', active);
    });
  }

  const STAGES = ['Всего', 'Начали диалог', 'Оформили заказ или внесли деньги', 'Полностью оплатили за 14 дней'];
  const NOTES = { warm: 'тёплых контактов', hot: 'горячих заявок' };

  function selectFunnel(type) {
    const values = DATA.funnel[type];
    $('#funnel').replaceChildren(...values.map((value, i) => {
      const row = el('div', 'funnel-row');
      const track = el('div', 'funnel-track');
      const fill = el('div', 'funnel-fill');
      fill.style.width = `${value}%`;
      track.append(fill);
      row.append(el('span', 'funnel-name', STAGES[i]), track, el('strong', 'funnel-value', value));
      return row;
    }));
    const drops = values.slice(1).map((v, i) => values[i] - v);
    const i = drops.indexOf(Math.max(...drops));
    text('#funnel-note', `Самая большая потеря среди ${NOTES[type]} — между этапами «${STAGES[i]}» и «${STAGES[i + 1]}»: ${drops[i]} из 100.`);
    $$('[data-funnel]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.funnel === type)));
  }

  const STATUS = { deficit: 'Дефицит', balance: 'Баланс', reserve: 'Резерв' };
  const shift = $('#shift');
  const seats = Array.from({ length: 16 }, (_, i) => el('span', i === 6 ? 'seat is-need' : 'seat'));
  $('#seats').replaceChildren(...seats);

  function updateShift() {
    const n = Number(shift.value);
    const load = loadFor(n);
    const pct = `${Math.round(load.pct)}%`;
    text('#shift-value', n);
    text('#load-hours', `${dec(load.hours)} ч`);
    text('#load-pct', pct);
    text('#load-status', STATUS[load.status]);
    $('#load-panel').dataset.status = load.status;
    text('#load-note', `${load.spare < 0 ? 'Не хватает' : 'Запас'} ${Math.abs(load.spare)} ч полезного времени в день (расчёт для августовского потока — ${DATA.needHours} ч).`);
    seats.forEach((seat, i) => seat.classList.toggle('is-on', i < n));
    shift.setAttribute('aria-valuetext', `${n} ${n < 5 ? 'менеджера' : 'менеджеров'} в смене, загрузка ${pct}, ${STATUS[load.status].toLowerCase()}`);
  }

  renderChart();
  $$('[data-month]').forEach(b => b.addEventListener('click', () => selectMonth(b.dataset.month)));
  $$('[data-funnel]').forEach(b => b.addEventListener('click', () => selectFunnel(b.dataset.funnel)));
  shift.addEventListener('input', updateShift);

  const dialog = $('#rec');
  $('#show-rec').addEventListener('click', () => dialog.showModal());
  $$('[data-close]').forEach(b => b.addEventListener('click', () => dialog.close()));
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });

  selectMonth('aug');
  selectFunnel('warm');
  shift.value = 9;
  updateShift();
})();
