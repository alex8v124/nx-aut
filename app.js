/**
 * NODUX - Showroom
 * El auto es la interfaz: eliges modelo y color, el scroll cambia de escena
 * y tu elección te acompaña hasta el formulario. Los datos están en models.js.
 */
(() => {
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const OUT = 'cubic-bezier(.16,1,.3,1)';
  const IN = 'cubic-bezier(.7,0,.84,0)';
  const animate = (el, frames, options) => (still ? null : el.animate(frames, { easing: OUT, ...options }));
  const press = (buttons, active) => buttons.forEach(b => b.setAttribute('aria-pressed', b === active));
  const text = (sel, value) => $$(sel).forEach(el => { el.textContent = value; });
  const money = n => Math.round(n).toLocaleString('en-US');
  const whatsapp = message => `https://wa.me/51919620888?text=${encodeURIComponent(message)}`;
  const wait = ms => new Promise(done => setTimeout(done, ms));

  // =========================================================================
  // 1. ESTADO: MODELO, COLOR Y ESCENA
  // =========================================================================
  const state = { model: 0, colors: MODELS.map(() => 0), mode: 'eco', load: 0, plugged: false };
  const model = () => MODELS[state.model];
  const paintId = (m = state.model) => MODELS[m].colors[state.colors[m]];
  const photo = (m = state.model) => `assets/${MODELS[m].id}-${paintId(m)}.webp`;

  const show = $('.show');
  const stage = $('.stage');
  const topBar = $('.top');
  const chapters = $$('.ch');
  const dial = $$('.dial a');
  const giant = $('.giant');
  const giantNum = $('.giant-num');
  const giantUnit = $('.giant-unit');
  const [washBase, washNew] = $$('.wash');
  const carBtn = $('.car-btn');
  const carImg = $('.car-img');
  const carBody = $('.car-body'); // la foto y, si hay, el 3D
  const carShadow = $('.car-shadow');

  const MODES = {
    eco: { word: 'ECO', world: 'eco', title: 'Modo Eco', hybrid: 'Prioriza la entrega eléctrica y reduce el consumo de gasolina para rendir más en el tráfico de la ciudad.', ev: 'Suaviza el acelerador y cuida cada kilovatio para que la carga te dure más.' },
    standard: { word: 'ESTÁNDAR', world: 'amber', title: 'Modo Estándar', hybrid: 'Equilibra potencia, confort y consumo. El auto decide cuándo encender el motor de combustión.', ev: 'Equilibra potencia, confort y consumo para el manejo de todos los días.' },
    sport: { word: 'SPORT', world: 'sport', title: 'Modo Deportivo', hybrid: 'Suma el motor eléctrico y el turbo para que el acelerador responda de inmediato.', ev: 'Libera toda la entrega eléctrica para que el acelerador responda de inmediato.' }
  };
  // Cada escena: palabra gigante, unidad y fondo
  const SCENES = [
    m => [m.name, '', m.worlds[0]],
    m => [m.range[0], m.range[3] || 'km', m.worlds[1]],
    m => [m.power[0], '', 'ink'],
    () => [MODES[state.mode].word, '', MODES[state.mode].world],
    m => [m.adas[0], '', 'paper'],
    m => [m.space[2 + state.load][1], m.space[2 + state.load][2], 'amber'],
    m => (state.plugged ? [m.battery.toFixed(1), 'kWh', 'eco'] : ['220', 'V', 'ink'])
  ];

  let current = 0;
  let world = 'ink';
  let washAnim = null;
  let countFrame = 0;

  // =========================================================================
  // 2. ESCENAS
  // =========================================================================
  function setWorld(next) {
    if (next === world) return;
    if (washAnim) washAnim.cancel();
    washBase.dataset.world = world;
    washNew.dataset.world = next;
    world = next;
    stage.dataset.world = next;
    window.car3d?.world(next);
    // El color nuevo se derrama desde debajo del auto
    washAnim = animate(washNew, [
      { clipPath: 'circle(0% at 55% 62%)' },
      { clipPath: 'circle(125% at 55% 62%)' }
    ], { duration: 900, easing: 'cubic-bezier(.65,0,.2,1)' });
  }

  function setGiant(num, unit) {
    cancelAnimationFrame(countFrame);
    if (giantNum.dataset.value === num + unit) return;
    giantNum.dataset.value = num + unit;
    giantNum.textContent = num;
    giantUnit.textContent = unit;
    // Ancho aproximado en letras: las mayúsculas ocupan más que los números
    const caps = /^[A-ZÁ]{3}/.test(num) ? 1.25 : 1;
    giant.style.setProperty('--n', Math.max(num.length * caps + unit.length * 0.28, 2.6));
    animate(giant, [
      { transform: 'translateY(35%) scale(1.15)', opacity: 0, filter: 'blur(18px)' },
      { transform: 'none', opacity: 1, filter: 'blur(0)' }
    ], { duration: 700 });
  }

  function refresh() {
    const [num, unit, nextWorld] = SCENES[current](model());
    setGiant(num, unit);
    setWorld(nextWorld);
    stage.dataset.ch = current;
    stage.classList.toggle('is-plugged', current === 6 && state.plugged);
    onScroll();
  }

  function goTo(i) {
    chapters.forEach((ch, k) => { ch.classList.toggle('is-on', k === i); ch.inert = k !== i; });
    dial.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    current = i;
    window.car3d?.scene(i);
    refresh();
  }

  function onScroll() {
    const h = stage.offsetHeight;
    const travelled = -show.getBoundingClientRect().top;
    const p = Math.min(Math.max(travelled / h, 0), chapters.length - 1);
    stage.style.setProperty('--p', p.toFixed(3));
    const i = Math.round(p);
    if (i !== current) return goTo(i);
    // Pasado el showroom, la barra superior necesita su propio fondo
    const past = travelled > h * chapters.length - 80;
    topBar.classList.toggle('is-solid', past);
    topBar.classList.toggle('has-models', current > 0 && !past);
    topBar.dataset.world = past ? 'ink' : world;
  }
  let queued = false;
  const queueScroll = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; onScroll(); });
  };
  addEventListener('scroll', queueScroll, { passive: true });
  addEventListener('resize', queueScroll);

  // El auto acompaña levemente al cursor
  if (!still && matchMedia('(hover: hover)').matches) {
    stage.addEventListener('pointermove', e => {
      stage.style.setProperty('--mx', (e.clientX / innerWidth - 0.5).toFixed(3));
      stage.style.setProperty('--my', (e.clientY / innerHeight - 0.5).toFixed(3));
    });
  }

  // =========================================================================
  // 3. MODELO Y COLOR
  // =========================================================================
  let carJob = 0;

  // Cambia la foto con una salida y una entrada; si llega otra orden, gana la última
  async function swapCar(leave, enter) {
    const job = ++carJob;
    const src = photo();
    const next = new Image();
    next.src = src;
    await Promise.race([next.decode().catch(() => {}), wait(1500)]);
    if (job !== carJob) return;
    const out = leave();
    if (out) await wait(out.effect.getTiming().duration); // no `finished`: en segundo plano se retrasa
    if (job !== carJob) return;
    if (out) out.cancel();
    window.car3d?.show(model().id, PAINTS[paintId()][1]);
    carImg.src = src;
    carImg.alt = `NODUX ${model().title}, color ${PAINTS[paintId()][0]}`;
    enter();
  }

  function syncColor() {
    const name = PAINTS[paintId()][0];
    text('.color-name', name);
    $('#colorField').value = name;
    $('.quote-img').src = photo();
    $$('.swatches').forEach(box => press([...box.children], box.children[state.colors[state.model]]));
    $$('.garage').forEach(box => { $('img', box.children[state.model]).src = photo(); });
  }

  function paint(i) {
    if (i === state.colors[state.model]) return;
    state.colors[state.model] = i;
    syncColor();
    if (window.car3d?.active) {
      carJob++;
      carImg.src = photo();
      carImg.alt = `NODUX ${model().title}, color ${PAINTS[paintId()][0]}`;
      return window.car3d.paint(PAINTS[paintId()][1]);
    }
    // Medio giro con latigazo: el cambio ocurre cuando está de canto
    swapCar(
      () => animate(carImg, [{ transform: 'none', filter: 'blur(0)' }, { transform: 'scaleX(.12) skewY(-3deg)', filter: 'blur(14px)' }], { duration: 170, easing: IN, fill: 'forwards' }),
      () => animate(carImg, [{ transform: 'scaleX(.12) skewY(3deg)', filter: 'blur(14px)' }, { transform: 'none', filter: 'blur(0)' }], { duration: 620 })
    );
  }

  function buildSwatches() {
    $$('.swatches').forEach(box => {
      box.replaceChildren(...model().colors.map((id, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.style.setProperty('--dot', PAINTS[id][1]);
        b.setAttribute('aria-label', PAINTS[id][0]);
        b.addEventListener('click', () => paint(i));
        return b;
      }));
    });
  }

  // Escribe en la página todo lo que depende del modelo
  function fill() {
    const m = model();
    stage.dataset.model = m.id;
    stage.style.setProperty('--fit', m.fit);
    text('.model-name', m.name);
    text('.model-title', m.title);
    text('.model-intro', m.intro);
    $$('a[href*="wa.me"]:not(#quoteWhatsapp)').forEach(a => { a.href = whatsapp(`Hola, deseo información sobre el modelo NODUX ${m.name}`); });
    text('.model-price', `$ ${money(m.price)}`);
    text('.model-soles', `S/. ${money(m.price * 3.7)}${m.id === 'nx7' ? '*' : ''}`);
    text('.model-note', m.id === 'nx7'
      ? 'Incluye bono de descuento de hasta $ 3,000 (S/ 11,100*) por financiamiento NODUX Financial Services y retoma de tu auto actual.'
      : 'Modelo de demostración: precio y especificaciones referenciales.');
    dial[1].textContent = m.range[3] ? 'Aceleración' : 'Autonomía';
    text('.range-title', m.range[1]);
    text('.range-text', m.range[2]);
    text('.power-title', m.power[1]);
    text('.power-text', m.power[2]);
    text('.adas-text', m.adas[1]);
    text('.space-title', m.space[0]);
    text('.space-text', m.space[1]);
    $$('[data-load]').forEach((b, i) => { b.textContent = m.space[2 + i][0]; });
    $$('.layer').forEach((el, i) => { // en el HTML van de abajo hacia arriba
      const layer = m.layers[2 - i];
      el.hidden = !layer;
      if (!layer) return;
      el.classList.toggle('electric-plate', layer[0] === 'Eléctrico');
      $('b', el).textContent = layer[0];
      $('span span', el).textContent = layer[1];
    });
    $$('.dims text').forEach((t, i) => { t.textContent = [m.size[2], m.size[1], m.size[0]][i]; });
    const [x, y] = m.port;
    $('.cable path').setAttribute('d', `M${x} ${y} C${x + 120} ${y - 10} ${x + 165} ${y + 130} ${x + 105} ${y + 232} S${x + 40} ${y + 400} ${x + 212} ${y + 442}`);

    const rows = pairs => pairs.map(([k, v]) => {
      const div = document.createElement('div');
      div.append(Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v }));
      return div;
    });
    $('#motorSpecs').replaceChildren(...rows([
      ...m.layers.filter(Boolean).slice(0, -1).map(l => [l[1], l[0]]),
      ['Batería', `${m.battery} kWh, litio`],
      [m.range[3] ? 'De 0 a 100 km/h' : 'Autonomía', m.range[3] ? `${m.range[0]} s` : `Hasta ${m.range[0]} km`]
    ]));
    $('#sizeSpecs').replaceChildren(...rows([
      ['Largo', m.size[0]], ['Ancho', m.size[1]], ['Alto', m.size[2]], ['Distancia entre ejes', m.size[3]],
      [m.space[2][0], `${m.space[2][1]} ${m.space[2][2]}`], [m.space[3][0], `${m.space[3][1]} ${m.space[3][2]}`],
      ['Pasajeros', m.seats], ['Aros', m.wheels]
    ]));
    $$('[data-hybrid]').forEach(el => { el.hidden = !m.hybrid; });
    $('#modelField').value = m.title;
    $$('.garage, .model-tabs').forEach(box => press([...box.children], box.children[state.model]));
  }

  function choose(i) {
    const next = (i + MODELS.length) % MODELS.length;
    if (next === state.model) return;
    const dir = i > state.model ? 1 : -1;
    state.model = next;
    state.load = 0;
    press(loadBtns, loadBtns[0]);
    unplug();
    fill();
    buildSwatches();
    syncColor();
    setMode(state.mode);
    refresh();
    buildRail();
    // El auto actual arranca y se va; el nuevo entra frenando
    animate(carShadow, [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: 1200, easing: 'linear' });
    swapCar(
      () => animate(carBody, [{ transform: 'none', filter: 'blur(0)' }, { transform: `translateX(${dir * -150}%) skewX(${dir * 8}deg)`, filter: 'blur(10px)' }], { duration: 330, easing: IN, fill: 'forwards' }),
      () => animate(carBody, [{ transform: `translateX(${dir * 150}%) skewX(${dir * 10}deg)`, filter: 'blur(10px)' }, { transform: `translateX(${dir * -2}%) skewX(${dir * -2}deg)`, filter: 'blur(0)', offset: 0.7 }, { transform: 'none', filter: 'blur(0)' }], { duration: 950 })
    );
  }

  $$('.garage, .model-tabs').forEach(box => {
    MODELS.forEach((m, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      if (box.matches('.garage')) {
        b.innerHTML = `<img src="${photo(i)}" alt="" width="1100" height="567"><span><b>${m.name}</b> ${m.type}</span>`;
      } else {
        b.textContent = m.name;
        b.setAttribute('aria-label', `${m.name}, ${m.type}`);
      }
      b.addEventListener('click', () => choose(i));
      box.append(b);
    });
  });

  // Tocar el auto cambia el color; deslizarlo, el modelo
  let dragX = null;
  let dragged = false;
  carBtn.addEventListener('pointerdown', e => { dragX = e.clientX; dragged = false; });
  addEventListener('pointerup', e => {
    if (dragX === null) return;
    const dx = e.clientX - dragX;
    dragX = null;
    if (window.car3d?.active) { dragged = Math.abs(dx) > 6; return; } // en 3D, arrastrar gira el auto
    if (Math.abs(dx) < 50) return;
    dragged = true;
    choose(state.model + (dx < 0 ? 1 : -1));
  });
  addEventListener('pointercancel', () => { dragX = null; });
  carBtn.addEventListener('click', () => {
    if (dragged) { dragged = false; return; }
    paint((state.colors[state.model] + 1) % model().colors.length);
  });
  carBtn.addEventListener('dragstart', e => e.preventDefault());

  // =========================================================================
  // 4. CONTROLES DE CADA ESCENA
  // =========================================================================
  // --- Modos ---
  const modeBtns = $$('[data-mode]');
  function setMode(key) {
    state.mode = key;
    text('#modeTitle', MODES[key].title);
    text('#modeDesc', MODES[key][model().hybrid ? 'hybrid' : 'ev']);
    press(modeBtns, modeBtns.find(b => b.dataset.mode === key));
  }
  modeBtns.forEach(b => b.addEventListener('click', () => { setMode(b.dataset.mode); refresh(); }));

  // --- Carga ---
  const loadBtns = $$('[data-load]');
  loadBtns.forEach((b, i) => b.addEventListener('click', () => {
    state.load = i;
    press(loadBtns, b);
    refresh();
  }));

  // --- Enchufe: la batería se llena delante de ti ---
  const plugBtn = $('#plugBtn');
  function setPlug(on) {
    state.plugged = on;
    plugBtn.setAttribute('aria-pressed', on);
    $('span', plugBtn).textContent = on ? 'Desenchufar' : 'Enchufar';
  }
  const unplug = () => setPlug(false);
  plugBtn.addEventListener('click', () => {
    setPlug(!state.plugged);
    refresh();
    if (!state.plugged || still) return;
    const start = performance.now();
    const count = now => {
      const t = Math.min(Math.max((now - start - 350) / 1700, 0), 1);
      giantNum.textContent = (model().battery * (1 - (1 - t) ** 3)).toFixed(1);
      if (t < 1) countFrame = requestAnimationFrame(count);
    };
    countFrame = requestAnimationFrame(count);
  });

  // =========================================================================
  // 5. RIEL DE DETALLES
  // =========================================================================
  const rail = $('.rail');
  const track = $('.rail-track');
  const row = $('.rail-row');
  const railName = $('.rail-name');
  const view = $('.rail-view');
  const viewImg = $('.rail-photo img');
  const viewTitle = $('.rail-card h3');
  let facing = -1;
  let opened = -1;
  let slats = [];
  const details = () => DETAILS[model().id];

  const buildSlat = (d, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'slat';
    b.setAttribute('aria-label', `Abrir detalle: ${d.name}`);
    b.innerHTML = `<span class="slat-body"><img src="assets/${d.img}" alt="" loading="lazy" style="object-position:${d.at || '50%'} 50%"></span>`;
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) face(i); });
    // Con ratón se abre la pieza que está de frente; con el dedo, la que tocas
    b.addEventListener('click', e => {
      open(e.detail && isSideways() ? facing : i);
      viewTitle.focus({ preventScroll: true });
    });
    return b;
  };
  const isSideways = () => track.scrollWidth <= track.clientWidth + 1;

  function face(i) {
    if (i === facing) return;
    facing = i;
    slats.forEach((s, k) => {
      s.classList.toggle('is-face', k === i);
      s.style.setProperty('--side', Math.sign(k - i));
    });
    railName.textContent = details()[i].name;
  }
  track.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || !isSideways()) return;
    const box = row.getBoundingClientRect();
    const i = Math.floor((e.clientX - box.left) / box.width * slats.length);
    face(Math.min(Math.max(i, 0), slats.length - 1));
  });
  track.addEventListener('scroll', () => {
    const mid = track.scrollLeft + track.clientWidth / 2;
    const dist = s => Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid);
    face(slats.reduce((best, s, k) => (dist(s) < dist(slats[best]) ? k : best), 0));
  }, { passive: true });
  function buildRail() {
    const isFirst = !slats.length;
    slats = details().map(buildSlat);
    row.replaceChildren(...slats);
    text('.rail-count', `${{ 6: 'Seis', 10: 'Diez' }[slats.length] || slats.length} detalles. Abre el que te llame.`);
    rail.setAttribute('aria-label', `Detalles del modelo ${model().name}`);
    facing = -1;
    track.scrollLeft = 0;
    face(matchMedia('(min-width: 801px)').matches ? Math.floor((slats.length - 1) / 2) : 0);
    if (isFirst) return;
    if (!view.hidden) return open(0);
    // Las fotos nuevas caen desde el riel (en vertical, para no mover el enganche del scroll)
    slats.forEach((s, k) => animate(s, [{ transform: 'translateY(-70px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 700, delay: k * 45, fill: 'backwards' }));
  }

  function open(i, dir = 1) {
    opened = (i + slats.length) % slats.length;
    const d = details()[opened];
    face(opened);
    view.hidden = false;
    track.inert = true;
    rail.classList.add('is-open');
    viewImg.src = `assets/${d.img}`;
    viewImg.alt = d.title;
    viewImg.style.objectPosition = `${d.at || '50%'} 50%`;
    viewTitle.textContent = d.title;
    $('.rail-card p').textContent = d.text;
    $('.rail-card ul').replaceChildren(...(d.list || []).map(t => Object.assign(document.createElement('li'), { textContent: t })));
    animate($('.rail-photo'), [
      { transform: `perspective(1400px) translateX(${dir * 18}%) rotateY(${dir * 72}deg)`, opacity: 0 },
      { transform: 'none', opacity: 1 }
    ], { duration: 800 });
    animate($('.rail-card'), [
      { transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }
    ], { duration: 600, delay: 120, fill: 'backwards' });
  }
  function close() {
    view.hidden = true;
    track.inert = false;
    rail.classList.remove('is-open');
    slats[opened].focus({ preventScroll: true });
    slats[opened].scrollIntoView({ inline: 'center', block: 'nearest' });
  }
  buildRail();
  $$('[data-go]').forEach(b => b.addEventListener('click', () => open(opened + Number(b.dataset.go), Number(b.dataset.go))));
  $('[data-close]').addEventListener('click', close);
  view.addEventListener('keydown', e => {
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') open(opened - 1, -1);
    if (e.key === 'ArrowRight') open(opened + 1, 1);
  });

  // =========================================================================
  // 6. FICHAS
  // =========================================================================
  $$('[data-sheet]').forEach(b => b.addEventListener('click', () => document.getElementById(b.dataset.sheet).showModal()));
  $$('.sheet').forEach(sheet => {
    const x = document.createElement('button');
    x.type = 'button';
    x.className = 'sheet-x';
    x.setAttribute('aria-label', 'Cerrar');
    x.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    x.addEventListener('click', () => sheet.close());
    sheet.prepend(x);
    sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });
  });

  const REGEN = {
    max: ['100%', 'Frenado activo', 'Ideal para el tráfico de Lima y las bajadas. Al soltar el acelerador el auto frena con fuerza y recarga la batería.'],
    mid: ['60%', 'Equilibrio', 'Desacelera de forma progresiva, sin tirones para quienes te acompañan.'],
    min: ['22%', 'Planeo libre', 'Se siente como un auto a gasolina. Recomendado para autopistas despejadas a velocidad constante.']
  };
  const regenBtns = $$('[data-regen]');
  const setRegen = b => {
    const [size, title, desc] = REGEN[b.dataset.regen];
    press(regenBtns, b);
    $('.regen-bar i').style.width = size;
    $('#regenTitle').textContent = title;
    $('#regenDesc').textContent = desc;
  };
  regenBtns.forEach(b => b.addEventListener('click', () => setRegen(b)));
  setRegen(regenBtns[0]);

  // =========================================================================
  // 7. COTIZADOR
  // =========================================================================
  const quoteForm = $('#leadQuoteForm');
  const successBox = $('#formSuccessMessage');

  // La solicitud se envía por WhatsApp: se abre el chat de NODUX con todo escrito
  function quoteMessage() {
    const m = model();
    const value = id => $(`#${id}`).value.trim();
    const option = id => $(`#${id}`).selectedOptions[0].textContent.trim();
    return [
      '*Solicitud de cotización NODUX*',
      '',
      `*Modelo:* ${m.title}`,
      `*Color:* ${PAINTS[paintId()][0]}`,
      `*Precio referencial:* $ ${money(m.price)}`,
      `*Me interesa:* ${option('interestType')}`,
      '',
      `*Nombre:* ${value('fullName')}`,
      `*${docType.value === 'PASSPORT' ? 'Pasaporte' : docType.value}:* ${value('docNumber')}`,
      `*Teléfono:* ${value('phone')}`,
      `*Correo:* ${value('email')}`,
      `*Departamento:* ${option('department')}`,
      `*Concesionario:* ${option('dealer')}`,
      `*Acepta comunicaciones comerciales:* ${$('#acceptCommercial').checked ? 'Sí' : 'No'}`
    ].join('\n');
  }
  quoteForm.addEventListener('submit', e => {
    e.preventDefault();
    const url = whatsapp(quoteMessage());
    $('#quoteWhatsapp').href = url; // por si el navegador bloquea la pestaña nueva
    const tab = window.open(url, '_blank');
    if (tab) tab.opener = null;
    quoteForm.style.display = 'none';
    successBox.style.display = 'block';
    successBox.scrollIntoView({ block: 'center' });
  });
  $('#resetFormBtn').addEventListener('click', () => {
    quoteForm.reset();
    updateDoc();
    successBox.style.display = 'none';
    quoteForm.style.display = '';
    quoteForm.scrollIntoView({ block: 'start' });
  });

  const docNumber = $('#docNumber');
  const docType = $('#docType');
  const DOCS = { DNI: ['8 dígitos para DNI', 8], RUC: ['11 dígitos para RUC', 11] };
  function updateDoc() {
    [docNumber.placeholder, docNumber.maxLength] = DOCS[docType.value] || ['N° de documento', 15];
  }
  docType.addEventListener('change', updateDoc);
  updateDoc();
  docNumber.addEventListener('input', () => {
    if (docType.value === 'DNI') docNumber.value = docNumber.value.replace(/\D/g, '').slice(0, 8);
  });
  $('#phone').addEventListener('input', e => { e.target.value = e.target.value.replace(/[^\d\s+]/g, ''); });

  // =========================================================================
  // ARRANQUE: se encienden los faros y luego la sala
  // =========================================================================
  fill();
  buildSwatches();
  syncColor();
  setMode('eco');
  goTo(0);
  // car3d.js es un módulo: avisa cuando está listo y toma el auto y el color del momento
  document.addEventListener('car3d', () => {
    window.car3d.scene(current);
    window.car3d.show(model().id, PAINTS[paintId()][1]);
    $$('.garage button, .model-tabs button').forEach(b => b.addEventListener('pointerenter', () => {
      window.car3d.load(MODELS[[...b.parentNode.children].indexOf(b)].id).catch(() => {});
    }));
  }, { once: true });
  requestAnimationFrame(() => requestAnimationFrame(() => stage.classList.add('is-lit')));
})();
