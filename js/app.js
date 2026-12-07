/* Simulador PIENSE II — Matemáticas: interfaz */
(function () {
  'use strict';
  const { BANK, Store, U } = window;
  const CFG = window.PIENSE_CONFIG || {};
  const MIN_PER_ITEM = CFG.minutosPorEjercicio || 1;
  const $app = document.getElementById('app');
  const $right = document.getElementById('topbarRight');
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const L = 'ABCD';
  const AREA = Object.fromEntries(BANK.AREAS.map(a => [a.id, a]));

  const ui = { timed: true, areaSel: 'num', areaLen: 'std', topicSel: new Set(), topicLen: 10, filter: 'all' };
  let T = null;          // prueba en curso
  let tick = null;       // intervalo del cronómetro

  /* ---------- utilidades ---------- */
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    const m = Math.floor(sec / 60), s = sec % 60;
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  }
  function fmtDate(ts) {
    return new Date(ts).toLocaleString('es-MX', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  }
  function toast(msg) {
    const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function confirmBox(html, okText) {
    const d = document.getElementById('confirm');
    document.getElementById('confirmBody').innerHTML = html;
    d.querySelector('[data-ok]').textContent = okText || 'Aceptar';
    return new Promise(res => {
      const done = v => { d.close(); res(v); };
      d.querySelector('[data-ok]').onclick = () => done(true);
      d.querySelector('[data-cancel]').onclick = () => done(false);
      d.oncancel = () => res(false);
      d.showModal();
    });
  }
  function level(p) {
    if (p >= 85) return ['Dominio alto', 'Respondes con seguridad la mayoría de los contenidos.'];
    if (p >= 70) return ['Dominio satisfactorio', 'Buen desempeño; repasa los contenidos marcados en ámbar o rojo.'];
    if (p >= 50) return ['En desarrollo', 'Conviene practicar por contenido los temas con menor porcentaje.'];
    return ['Requiere apoyo', 'Practica por contenido y consulta con tu maestro los temas con menor porcentaje.'];
  }
  const pctClass = p => (p >= 70 ? '' : p >= 50 ? 'mid' : 'low');
  const pctColor = p => (p >= 70 ? 'var(--ok)' : p >= 50 ? 'var(--accent)' : 'var(--bad)');

  /* ---------- barra superior ---------- */
  function renderTop() {
    const u = Store.current();
    if (T && !T.finished) { $right.innerHTML = ''; return; }
    $right.innerHTML = u ? `<div class="user-chip"><span>${esc(u.nombre)}${u.grupo ? ' · ' + esc(u.grupo) : ''}</span><button data-act="logout">Cambiar</button></div>` : '';
  }

  /* ---------- pantalla: perfil ---------- */
  function viewLogin() {
    stopTimer(); T = null; renderTop();
    const users = Store.users();
    $app.innerHTML = `
      <div class="hero"><div>
        <h1>Practica la prueba de Matemáticas de PIENSE II</h1>
        <p>Simulaciones con el mismo número de ejercicios, el mismo tiempo y las mismas áreas que la prueba real. Los valores de los problemas cambian en cada intento.</p>
      </div>${factsHtml()}</div>
      <div class="profile-card">
        <h2>¿Quién va a practicar?</h2>
        <p>${Store.remoteOn ? 'Tu nombre y tus resultados se guardarán en este navegador y se enviarán a la base de datos de tu escuela.' : 'Tu nombre y tus resultados se guardan solo en este navegador. Si cambias de equipo, no verás tu historial.'}</p>
        ${users.length ? `<div class="field">Perfiles en este equipo</div><div class="users-list">${users.map(u => `<button data-act="pick-user" data-id="${u.id}">${esc(u.nombre)}${u.matricula ? ' · ' + esc(u.matricula) : ''}</button>`).join('')}</div>` : ''}
        <form id="loginForm" autocomplete="on">
          <div class="field" style="margin-bottom:12px">Nombre completo<input name="nombre" required maxlength="80" autocomplete="name"></div>
          <div class="grid2">
            <div class="field">Matrícula o número de lista<input name="matricula" maxlength="30"></div>
            <div class="field">Grupo<input name="grupo" maxlength="30" placeholder="opcional"></div>
          </div>
          <div class="actions"><button class="btn btn-primary" type="submit">Entrar</button></div>
        </form>
      </div>`;
    document.getElementById('loginForm').onsubmit = e => {
      e.preventDefault();
      const f = new FormData(e.target);
      if (!String(f.get('nombre')).trim()) return;
      Store.login({ nombre: f.get('nombre'), matricula: f.get('matricula'), grupo: f.get('grupo') });
      viewHome();
    };
  }
  function factsHtml() {
    return `<div class="facts">
      <div class="fact"><b>35</b><span>ejercicios</span></div>
      <div class="fact"><b>35</b><span>minutos</span></div>
      <div class="fact"><b>4</b><span>áreas</span></div>
      <div class="fact"><b>${BANK.GENS.length}</b><span>tipos de problema</span></div></div>`;
  }

  /* ---------- pantalla: inicio ---------- */
  function viewHome() {
    stopTimer(); T = null;
    const u = Store.current(); if (!u) return viewLogin();
    renderTop();
    const act = Store.getActive();
    const hist = Store.attempts(u.id);
    const areaBtns = BANK.AREAS.map(a => {
      const n = Object.entries(BANK.BLUEPRINT).filter(([t]) => BANK.AREA_OF[t] === a.id).reduce((s, [, k]) => s + k, 0);
      return `<button class="area-opt ${ui.areaSel === a.id ? 'on' : ''}" data-act="area" data-id="${a.id}"><span>${a.name}</span><small>${n} en la prueba</small></button>`;
    }).join('');
    $app.innerHTML = `
      ${act ? `<div class="banner"><span>Tienes una práctica sin terminar: <b>${esc(act.label)}</b>${act.timed ? ' (el tiempo siguió corriendo)' : ''}.</span><span class="row"><button class="btn btn-sm btn-ghost" data-act="discard">Descartar</button><button class="btn btn-sm btn-primary" data-act="resume">Continuar</button></span></div>` : ''}
      <div class="hero"><div>
        <h1>Hola, ${esc(u.nombre.split(' ')[0])}</h1>
        <p>Elige cómo quieres practicar. La prueba completa reproduce la parte de Matemáticas de PIENSE II: 35 ejercicios de selección múltiple, 35 minutos y sin calculadora.</p>
      </div>${factsHtml()}</div>

      <div class="section-title"><h2>Tiempo</h2></div>
      <div class="row" style="align-items:center;gap:14px">
        <div class="seg" role="group" aria-label="Modo de tiempo">
          <button class="${ui.timed ? 'on' : ''}" data-act="timed" data-v="1">Tiempo oficial (cuenta regresiva)</button>
          <button class="${!ui.timed ? 'on' : ''}" data-act="timed" data-v="0">Libre (cronómetro)</button>
        </div>
        <span style="font-size:13.5px;color:var(--ink-3)">${ui.timed ? `${MIN_PER_ITEM} minuto por ejercicio. Al terminar el tiempo, la prueba se entrega sola.` : 'El cronómetro mide cuánto tardas, sin límite.'}</span>
      </div>

      <div class="section-title"><h2>Modalidades</h2></div>
      <div class="modes">
        <div class="mode featured">
          <span class="mode-tag">Simulación</span>
          <h3>Prueba completa de Matemáticas</h3>
          <p>Las cuatro áreas en el orden de la prueba: numeración y operación, álgebra, geometría y medición, y estadística y probabilidad.</p>
          <div class="spacer"></div>
          <div class="meta">35 ejercicios · ${ui.timed ? 35 * MIN_PER_ITEM + ' min' : 'sin límite'}</div>
          <button class="btn btn-primary" data-act="start-full">Comenzar simulación</button>
        </div>
        <div class="mode">
          <span class="mode-tag">Por área disciplinar</span>
          <h3>Una sola área</h3>
          <div class="area-list">${areaBtns}</div>
          <div class="field">Número de ejercicios
            <div class="seg">
              ${[['std', 'Como en la prueba'], ['15', '15'], ['20', '20']].map(([k, t]) => `<button class="${ui.areaLen === k ? 'on' : ''}" data-act="area-len" data-v="${k}">${t}</button>`).join('')}
            </div>
          </div>
          <button class="btn btn-dark" data-act="start-area">Practicar ${esc(AREA[ui.areaSel].short.toLowerCase())}</button>
        </div>
        <div class="mode">
          <span class="mode-tag">Por contenido temático</span>
          <h3>Contenidos que tú eliges</h3>
          <p>Elige uno o varios de los ${BANK.AREAS.reduce((s, a) => s + a.topics.length, 0)} contenidos de la guía de estudio, por ejemplo factorización, teorema de Pitágoras o probabilidad.</p>
          <div class="spacer"></div>
          <button class="btn btn-dark" data-act="topics">Elegir contenidos</button>
        </div>
      </div>

      <div class="section-title"><h2>Mi historial</h2></div>
      ${historyHtml(hist)}
      <div class="actions">
        <button class="btn btn-ghost btn-sm" data-act="formulas">Ver información de referencia</button>
        ${hist.length ? '<button class="btn btn-ghost btn-sm" data-act="csv">Descargar historial (CSV)</button>' : ''}
      </div>`;
  }

  function historyHtml(hist) {
    if (!hist.length) return `<div class="history"><div class="empty">Aún no tienes prácticas. Tus resultados aparecerán aquí.</div></div>`;
    return `<div class="history"><table><thead><tr><th>Fecha</th><th>Práctica</th><th>Resultado</th><th>Porcentaje</th><th>Tiempo</th><th></th></tr></thead><tbody>
      ${hist.slice(0, 15).map(a => {
        const p = Math.round(a.score / a.total * 100);
        return `<tr><td>${fmtDate(a.date)}</td><td>${esc(a.label)}</td><td class="score">${a.score}/${a.total}</td>
        <td><span class="spark" style="width:${Math.max(4, p * 0.8)}px;background:${pctColor(p)}"></span> ${p} %</td>
        <td class="score">${fmtTime(a.timeUsed)}</td>
        <td>${a.bankVersion === Store.BANK_VERSION ? `<button class="btn btn-ghost btn-sm" data-act="open-attempt" data-id="${a.id}">Ver</button>` : ''}</td></tr>`;
      }).join('')}</tbody></table></div>`;
  }

  /* ---------- pantalla: elegir contenidos ---------- */
  function viewTopics() {
    const u = Store.current(); if (!u) return viewLogin();
    renderTop();
    const st = Store.topicStats(u.id);
    const groups = BANK.AREAS.map(a => `
      <div class="topic-group">
        <header><h4>${a.name}</h4><button data-act="toggle-area" data-id="${a.id}">Todos / ninguno</button></header>
        ${a.topics.map(t => {
          const s = st[t.id]; const p = s ? Math.round(s.c / s.n * 100) : null;
          return `<label class="check"><input type="checkbox" data-topic="${t.id}" ${ui.topicSel.has(t.id) ? 'checked' : ''}><span>${t.name}</span>
            <span class="stat" title="Aciertos acumulados">${p == null ? '—' : `<span class="dot" style="background:${pctColor(p)}"></span>${p} % (${s.n})`}</span></label>`;
        }).join('')}
      </div>`).join('');
    const hasStats = Object.keys(st).length > 0;
    $app.innerHTML = `
      <div class="exam-head"><div class="left"><button class="btn btn-ghost btn-sm" data-act="home">← Inicio</button><h1 style="font-size:24px">Práctica por contenido temático</h1></div>
        ${hasStats ? '<button class="btn btn-ghost btn-sm" data-act="weak">Elegir mis contenidos más débiles</button>' : ''}</div>
      <p style="color:var(--ink-2);margin:0 0 16px">Los contenidos son los de la Guía de estudio de PIENSE II. La columna derecha muestra tu porcentaje de aciertos acumulado en cada uno.</p>
      <div class="topics">${groups}</div>
      <div class="config-bar">
        <div class="row" style="align-items:center;gap:14px">
          <span id="selCount" style="font-weight:600"></span>
          <div class="seg">${[5, 10, 15, 20, 30].map(n => `<button class="${ui.topicLen === n ? 'on' : ''}" data-act="topic-len" data-v="${n}">${n}</button>`).join('')}</div>
          <span style="font-size:13px;color:var(--ink-3)">ejercicios · ${ui.timed ? 'tiempo oficial' : 'tiempo libre'}</span>
        </div>
        <button class="btn btn-primary" data-act="start-topics" id="startTopics">Comenzar</button>
      </div>`;
    updateSelCount();
    $app.querySelectorAll('input[data-topic]').forEach(cb => cb.onchange = () => {
      cb.checked ? ui.topicSel.add(cb.dataset.topic) : ui.topicSel.delete(cb.dataset.topic);
      updateSelCount();
    });
  }
  function updateSelCount() {
    const n = ui.topicSel.size;
    const el = document.getElementById('selCount');
    if (el) el.textContent = n ? `${n} contenido${n > 1 ? 's' : ''} elegido${n > 1 ? 's' : ''}` : 'Elige al menos un contenido';
    const b = document.getElementById('startTopics'); if (b) b.disabled = !n;
  }

  /* ---------- crear y presentar la prueba ---------- */
  function newTest(mode, label, counts) {
    const seed = (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0;
    const n = Object.values(counts).reduce((s, x) => s + x, 0);
    T = {
      mode, label, counts, seed, n,
      items: BANK.buildTest(counts, seed),
      answers: Array(n).fill(null), flags: Array(n).fill(false), cur: 0,
      timed: ui.timed, limit: ui.timed ? n * MIN_PER_ITEM * 60 : null,
      startedAt: null, deadline: null, finished: false
    };
    viewCover();
  }
  function viewCover() {
    renderTop();
    const n = T.n;
    const areas = [...new Set(T.items.map(i => i.area))].map(a => AREA[a].name);
    $app.innerHTML = `
      <div class="cover">
        <div class="cover-band"><div class="n">3</div><div class="t"><b>Prueba de práctica -</b>&nbsp;Matemáticas</div></div>
        <div class="cover-inner">
          <h1>${T.mode === 'full' ? 'Parte 3' : esc(T.label)}</h1>
          <div class="sub">${T.timed ? `${T.limit / 60} minutos` : 'Tiempo libre'}<br>${n} ejercicios</div>
          <hr>
          <span class="tag-black">INSTRUCCIONES</span>
          <p>Resuelva cada problema de esta sección. Use papel y lápiz para hacer cálculos y anotaciones; no está permitido usar calculadora. Indique luego la <u>única</u> respuesta correcta en la hoja de respuestas. Puede consultar la información de referencia (círculo, triángulo, símbolos y fórmulas) con el botón <b>Fórmulas</b> durante la prueba.</p>
          ${T.mode !== 'full' ? `<p style="color:var(--ink-2)">Áreas incluidas: ${areas.join(', ')}.</p>` : ''}
          <span class="tag-gray">NOTAS</span>
          <ol>
            <li>Las figuras que acompañan a los ejercicios proveen información útil para resolverlos. Están dibujadas tan exactamente como ha sido posible, excepto cuando se indica que no están a escala. Todas las figuras son planas, a menos que se indique lo contrario.</li>
            <li>Todos los números que se usan son números reales.</li>
            <li>El dominio de cualquier función ${U.v('f')} es el conjunto de todos los números reales ${U.v('x')} para los cuales ${U.v('f')}(${U.v('x')}) es un número real.</li>
            <li>Todos los ejercicios tienen el mismo valor y cuatro opciones. Si un ejercicio le resulta difícil, sígalo adelante y regrese si le sobra tiempo; puede marcarlo para revisarlo.</li>
            ${T.timed ? '<li>El cronómetro inicia al oprimir <b>Iniciar prueba</b>. Cuando el tiempo termine, la prueba se entregará automáticamente.</li>' : ''}
          </ol>
          <div class="cover-actions">
            <button class="btn btn-ghost" data-act="home">Cancelar</button>
            <button class="continue" data-act="begin">INICIAR PRUEBA</button>
          </div>
        </div>
      </div>`;
  }
  function begin() {
    T.startedAt = Date.now();
    if (T.timed) T.deadline = T.startedAt + T.limit * 1000;
    persist();
    viewExam();
    startTimer();
  }
  function persist() {
    if (!T || T.finished) return;
    const { mode, label, counts, seed, n, answers, flags, cur, timed, limit, startedAt, deadline } = T;
    Store.setActive({ mode, label, counts, seed, n, answers, flags, cur, timed, limit, startedAt, deadline, user: Store.current() && Store.current().id });
  }
  function resume() {
    const a = Store.getActive(); if (!a) return viewHome();
    T = Object.assign({}, a, { items: BANK.buildTest(a.counts, a.seed), finished: false });
    if (T.timed && Date.now() >= T.deadline) { finish('time'); return; }
    viewExam(); startTimer();
  }

  /* ---------- pantalla: examen ---------- */
  function viewExam() {
    renderTop();
    $app.innerHTML = `
      <div class="exam-head">
        <div class="left">
          <div class="timer" id="timer">--:--<small>${T.timed ? 'tiempo restante' : 'tiempo transcurrido'}</small></div>
          <div><div style="font-weight:600">${esc(T.label)}</div><div style="font-size:13px;color:var(--ink-3)" id="answeredInfo"></div></div>
        </div>
        <div class="row">
          <button class="btn btn-ghost btn-sm" data-act="formulas">Fórmulas</button>
          <button class="btn btn-dark btn-sm" data-act="finish">Terminar y entregar</button>
        </div>
      </div>
      <div class="progress"><i id="prog"></i></div>
      <div class="exam">
        <div><div class="qcard" id="qcard"></div></div>
        <aside class="sheet"><h3><span>Hoja de respuestas</span><span id="sheetCount"></span></h3><div class="sheet-grid" id="sheet"></div>
          <div class="sheet-foot"><span><span class="legend-flag">●</span> marcado para revisar</span><span>Clic en una burbuja para responder</span></div></aside>
      </div>`;
    renderQuestion(); renderSheet(); updateTimer();
  }
  function itemHtml(it, idx, opts) {
    opts = opts || {};
    const sel = opts.answer;
    const optsHtml = it.options.map((o, i) => {
      let cls = '';
      if (opts.review) { if (i === it.answer) cls = 'correct'; else if (i === sel) cls = 'wrong'; }
      else if (i === sel) cls = 'sel';
      return `<li><button class="${cls}" ${opts.review ? 'tabindex="-1"' : `data-act="answer" data-i="${i}"`}><span class="letter">${L[i]}</span><span>${o}</span></button></li>`;
    }).join('');
    return `<div class="qbody">${it.fig ? `<div class="figwrap">${it.fig}</div>` : ''}<div class="qstem">${it.stem}</div><ul class="options">${optsHtml}</ul></div>`;
  }
  function renderQuestion() {
    const i = T.cur, it = T.items[i];
    const el = document.getElementById('qcard');
    el.innerHTML = `<div class="qbar"><b>${i + 1}</b><span>${AREA[it.area].name.toUpperCase()}</span></div>
      ${itemHtml(it, i, { answer: T.answers[i] })}
      <div class="qbody"><div class="qnav">
        <button class="btn btn-ghost btn-sm" data-act="prev" ${i === 0 ? 'disabled' : ''}>← Anterior</button>
        <button class="btn btn-ghost btn-sm flag-btn ${T.flags[i] ? 'on' : ''}" data-act="flag">${T.flags[i] ? '● Marcado' : 'Marcar para revisar'}</button>
        ${i < T.n - 1 ? '<button class="btn btn-primary btn-sm" data-act="next">Siguiente →</button>' : '<button class="btn btn-dark btn-sm" data-act="finish">Terminar y entregar</button>'}
      </div></div>`;
    const done = T.answers.filter(a => a != null).length;
    document.getElementById('prog').style.width = (done / T.n * 100) + '%';
    document.getElementById('answeredInfo').textContent = `Ejercicio ${i + 1} de ${T.n} · ${done} respondidos`;
  }
  function renderSheet() {
    const el = document.getElementById('sheet'); if (!el) return;
    el.innerHTML = T.items.map((_, i) => `<div class="sheet-row ${i === T.cur ? 'cur' : ''}" id="sr${i}">
      <span class="n ${T.flags[i] ? 'flag' : ''}" data-act="go" data-i="${i}">${T.flags[i] ? '● ' : ''}${i + 1}</span>
      ${[0, 1, 2, 3].map(k => `<button class="bub ${T.answers[i] === k ? 'on' : ''}" data-act="bubble" data-q="${i}" data-i="${k}" aria-label="Ejercicio ${i + 1}, opción ${L[k]}">${L[k]}</button>`).join('')}
    </div>`).join('');
    const sc = document.getElementById('sheetCount');
    if (sc) sc.textContent = `${T.answers.filter(a => a != null).length}/${T.n}`;
    const cur = document.getElementById('sr' + T.cur);
    if (cur && el.scrollHeight > el.clientHeight) {
      const top = cur.offsetTop - el.offsetTop;
      if (top < el.scrollTop || top > el.scrollTop + el.clientHeight - 30) el.scrollTop = top - 60;
    }
  }
  function go(i) { T.cur = Math.max(0, Math.min(T.n - 1, i)); renderQuestion(); renderSheet(); persist(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function answer(q, i) {
    T.answers[q] = T.answers[q] === i ? null : i; // volver a pulsar borra la respuesta
    if (q === T.cur) renderQuestion();
    renderSheet(); persist();
  }

  /* ---------- cronómetro ---------- */
  let warned5 = false, warned1 = false;
  function startTimer() { stopTimer(); warned5 = warned1 = false; tick = setInterval(updateTimer, 250); updateTimer(); }
  function stopTimer() { if (tick) clearInterval(tick); tick = null; }
  function updateTimer() {
    if (!T || T.finished || !T.startedAt) return;
    const el = document.getElementById('timer'); if (!el) return;
    const now = Date.now();
    if (T.timed) {
      const rem = (T.deadline - now) / 1000;
      el.firstChild.nodeValue = fmtTime(Math.ceil(rem));
      el.classList.toggle('warn', rem <= 300 && rem > 60);
      el.classList.toggle('danger', rem <= 60);
      if (rem <= 300 && !warned5 && T.limit > 600) { warned5 = true; toast('Quedan 5 minutos.'); }
      if (rem <= 60 && !warned1) { warned1 = true; toast('Queda 1 minuto.'); }
      if (rem <= 0) finish('time');
    } else {
      el.firstChild.nodeValue = fmtTime((now - T.startedAt) / 1000);
    }
  }

  async function askFinish() {
    const blank = T.answers.filter(a => a == null).length;
    const flagged = T.flags.filter(Boolean).length;
    let msg = '<p style="margin-top:0"><b>¿Entregar la prueba?</b></p>';
    if (blank) msg += `<p>Tienes <b>${blank}</b> ejercicio${blank > 1 ? 's' : ''} sin responder.</p>`;
    if (flagged) msg += `<p>Tienes <b>${flagged}</b> marcado${flagged > 1 ? 's' : ''} para revisar.</p>`;
    if (!blank && !flagged) msg += '<p>Respondiste todos los ejercicios.</p>';
    if (await confirmBox(msg, 'Entregar')) finish('user');
  }

  function finish(reason) {
    if (!T || T.finished) return;
    stopTimer();
    T.finished = true;
    const end = Date.now();
    T.timeUsed = Math.round(((T.timed ? Math.min(end, T.deadline) : end) - T.startedAt) / 1000);
    const byArea = {}, byTopic = {};
    let score = 0;
    T.items.forEach((it, i) => {
      const ok = T.answers[i] === it.answer;
      if (ok) score++;
      byArea[it.area] = byArea[it.area] || { c: 0, n: 0 }; byArea[it.area].n++; if (ok) byArea[it.area].c++;
      byTopic[it.topic] = byTopic[it.topic] || { c: 0, n: 0 }; byTopic[it.topic].n++; if (ok) byTopic[it.topic].c++;
    });
    const u = Store.current();
    const att = Store.addAttempt({
      userId: u ? u.id : null, date: end, mode: T.mode, label: T.label, counts: T.counts, seed: T.seed,
      answers: T.answers, score, total: T.n, byArea, byTopic, timeUsed: T.timeUsed, timeLimit: T.limit, reason
    });
    Store.clearActive();
    T.attemptId = att.id;
    if (reason === 'time') {
      $app.innerHTML = `<div class="stop"><h1>DETÉNGASE</h1><p>Se terminó el tiempo. Tu prueba se entregó automáticamente.</p><button class="btn btn-primary" data-act="show-results">Ver resultados</button></div>`;
      renderTop();
      T.pendingResults = att;
      return;
    }
    viewResults(att);
  }

  /* ---------- pantalla: resultados ---------- */
  function viewResults(att) {
    stopTimer();
    const items = BANK.buildTest(att.counts, att.seed);
    T = { finished: true, items };
    renderTop();
    const p = Math.round(att.score / att.total * 1000) / 10;
    const blank = att.answers.filter(a => a == null).length;
    const wrong = att.total - att.score - blank;
    const [lv, lvTxt] = level(p);
    const areaRows = BANK.AREAS.filter(a => att.byArea[a.id]).map(a => {
      const r = att.byArea[a.id], q = Math.round(r.c / r.n * 100);
      return `<div class="bar-row"><span>${a.name}</span><div class="bar-track"><i class="${pctClass(q)}" style="width:${q}%"></i></div><span class="val">${r.c}/${r.n} · ${q} %</span></div>`;
    }).join('');
    const topicRows = Object.entries(att.byTopic).map(([t, r]) => ({ t, r, q: r.c / r.n })).sort((a, b) => a.q - b.q).map(({ t, r, q }) => {
      const pc = Math.round(q * 100);
      return `<tr><td><span class="dot" style="background:${pctColor(pc)}"></span>${BANK.TOPIC_NAME[t]}</td><td>${AREA[BANK.AREA_OF[t]].short}</td><td class="mono">${r.c}/${r.n}</td><td class="mono">${pc} %</td>
        <td>${pc < 100 ? `<button class="btn btn-ghost btn-sm" data-act="practice-topic" data-id="${t}">Practicar</button>` : ''}</td></tr>`;
    }).join('');
    $app.innerHTML = `
      <div class="exam-head"><div class="left"><button class="btn btn-ghost btn-sm" data-act="home">← Inicio</button><h1 style="font-size:24px">Resultados · ${esc(att.label)}</h1></div>
        <span style="color:var(--ink-3);font-size:13.5px">${fmtDate(att.date)}</span></div>
      <div class="results-head">
        <div class="big-score"><b>${att.score}<span style="display:inline;font-size:28px;color:var(--ink-3)">/${att.total}</span></b><span>respuestas correctas</span></div>
        <div>
          <div class="kpis">
            <div class="kpi"><b>${p} %</b><span>de aciertos</span></div>
            <div class="kpi"><b>${wrong}</b><span>incorrectas</span></div>
            <div class="kpi"><b>${blank}</b><span>sin responder</span></div>
            <div class="kpi"><b>${fmtTime(att.timeUsed)}</b><span>${att.timeLimit ? 'de ' + fmtTime(att.timeLimit) : 'tiempo usado'}</span></div>
          </div>
          <div class="level"><span class="pill">${lv}</span><span>${lvTxt}</span></div>
          <div class="note">Como en la hoja de respuestas de la guía, el resultado es el número de respuestas correctas; todos los ejercicios valen lo mismo y los que quedan en blanco no suman. La clasificación es una referencia del simulador: no es una escala oficial de PIENSE II.${CFG.institucion ? ' · ' + esc(CFG.institucion) : ''}</div>
        </div>
      </div>
      <div class="section-title"><h2>Desempeño por área</h2></div>
      <div class="bars">${areaRows}</div>
      <div class="section-title"><h2>Desempeño por contenido (de menor a mayor)</h2></div>
      <table class="topic-table"><thead><tr><th>Contenido</th><th>Área</th><th>Aciertos</th><th>%</th><th></th></tr></thead><tbody>${topicRows}</tbody></table>
      <div class="actions">
        <button class="btn btn-primary" data-act="retry">Nueva práctica con la misma configuración</button>
        <button class="btn btn-ghost" data-act="print">Imprimir o guardar PDF</button>
      </div>
      <div class="section-title"><h2>Revisión de ejercicios</h2></div>
      <div class="review-filter">
        <div class="seg">${[['all', 'Todos'], ['bad', 'Incorrectos'], ['blank', 'Sin responder'], ['ok', 'Correctos']].map(([k, t]) => `<button class="${ui.filter === k ? 'on' : ''}" data-act="filter" data-v="${k}">${t}</button>`).join('')}</div>
      </div>
      <div id="review"></div>`;
    T.att = att;
    renderReview();
  }
  function renderReview() {
    const att = T.att, items = T.items;
    const html = items.map((it, i) => {
      const a = att.answers[i];
      const st = a == null ? 'blank' : a === it.answer ? 'ok' : 'bad';
      if (ui.filter !== 'all' && ui.filter !== st) return '';
      const badge = st === 'ok' ? '<span class="badge ok">Correcta</span>' : st === 'bad' ? `<span class="badge bad">Elegiste ${L[a]}</span>` : '<span class="badge blank">Sin responder</span>';
      return `<article class="review-item ${st}"><header><b>${i + 1}</b>${badge}<span>Respuesta correcta: <b>${L[it.answer]}</b></span><span>· ${BANK.TOPIC_NAME[it.topic]}</span></header>
        ${itemHtml(it, i, { answer: a, review: true })}
        <div class="explain"><b>Solución</b>${it.exp}</div></article>`;
    }).join('');
    document.getElementById('review').innerHTML = html || '<div class="empty">No hay ejercicios en esta categoría.</div>';
  }

  /* ---------- información de referencia ---------- */
  function formulasHtml() {
    const T2 = (x, y, s, o) => `<text x="${x}" y="${y}" font-size="${(o && o.size) || 13}" text-anchor="middle" font-family="Georgia,serif" ${o && o.it ? 'font-style="italic"' : ''} fill="currentColor">${s}</text>`;
    const strip = `<svg viewBox="0 0 900 130" role="img" aria-label="Fórmulas de área, volumen y triángulos rectángulos">
      <g fill="none" stroke="currentColor" stroke-width="1.4">
        <circle cx="45" cy="45" r="28"/><line x1="45" y1="45" x2="73" y2="45"/>
        <rect x="110" y="25" width="70" height="40"/>
        <polygon points="215,68 290,68 240,22"/><line x1="240" y1="22" x2="240" y2="68" stroke-dasharray="3 2"/>
        <polygon points="320,40 390,40 390,75 320,75"/><polygon points="320,40 338,26 408,26 390,40"/><polygon points="390,40 408,26 408,61 390,75"/>
        <ellipse cx="465" cy="28" rx="30" ry="8"/><path d="M435,28 L435,72 A30,8 0 0 0 495,72 L495,28"/>
        <polygon points="530,75 600,75 530,25"/>
        <polygon points="640,75 730,75 640,22"/>
        <polygon points="770,75 840,75 770,20"/>
      </g>
      <circle cx="45" cy="45" r="2" fill="currentColor"/>
      ${T2(60, 40, 'r', { it: 1 })}${T2(145, 20, 'l', { it: 1 })}${T2(190, 50, 'a', { it: 1 })}${T2(252, 50, 'h', { it: 1 })}${T2(252, 83, 'b', { it: 1 })}
      ${T2(355, 90, 'l', { it: 1 })}${T2(418, 70, 'a', { it: 1 })}${T2(416, 40, 'h', { it: 1 })}${T2(480, 22, 'r', { it: 1 })}${T2(505, 52, 'h', { it: 1 })}
      ${T2(522, 52, 'a', { it: 1 })}${T2(565, 90, 'b', { it: 1 })}${T2(572, 46, 'c', { it: 1 })}
      ${T2(628, 52, 'x', { it: 1 })}${T2(685, 90, '<tspan font-style="italic">x</tspan>√3')}${T2(698, 44, '2<tspan font-style="italic">x</tspan>')}${T2(656, 34, '60°', { size: 11 })}${T2(708, 70, '30°', { size: 11 })}
      ${T2(758, 52, 's', { it: 1 })}${T2(805, 90, 's', { it: 1 })}${T2(818, 44, '<tspan font-style="italic">s</tspan>√2')}${T2(780, 38, '45°', { size: 11 })}${T2(822, 70, '45°', { size: 11 })}
      ${T2(45, 102, 'A = πr²')}${T2(45, 120, 'C = 2πr')}${T2(145, 110, 'A = la')}${T2(252, 110, 'A = ½ bh')}${T2(362, 110, 'V = lah')}${T2(465, 110, 'V = πr²h')}${T2(565, 110, 'c² = a² + b²')}${T2(740, 116, 'Triángulos rectángulos especiales')}
    </svg>`;
    return `<div class="ref-grid">
      <div><h4>Círculo</h4>En un círculo de radio ${U.v('r')}, el área es igual a π${U.v('r')}². La circunferencia es igual a 2π${U.v('r')}. La curva completa de la circunferencia mide 360°.</div>
      <div><h4>Triángulo</h4>La suma de las medidas en grados de los ángulos de un triángulo es 180. Si ∠CDA es recto (CD es la altura), entonces (AC)² = (AD)² + (DC)² y el área del ΔABC = ${U.fracRaw('AB × CD', '2')}.</div>
      <div><h4>Símbolos</h4>≤ menor o igual que &nbsp;·&nbsp; ≥ mayor o igual que &nbsp;·&nbsp; &lt; menor que &nbsp;·&nbsp; &gt; mayor que<br>m∠ medida del ángulo &nbsp;·&nbsp; ∥ es paralelo a &nbsp;·&nbsp; ⊥ es perpendicular a &nbsp;·&nbsp; ≠ no es igual</div>
      <div><h4>Recuerda</h4>No se permite calculadora. Las figuras están a escala salvo que se indique lo contrario y todas son planas, a menos que se diga otra cosa.</div>
    </div><div class="ref-strip">${strip}</div>`;
  }
  function showFormulas() {
    const d = document.getElementById('formulas');
    document.getElementById('formulasBody').innerHTML = formulasHtml();
    d.querySelector('[data-close]').onclick = () => d.close();
    d.showModal();
  }

  /* ---------- acciones ---------- */
  document.addEventListener('click', async e => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act;
    switch (act) {
      case 'logout': Store.logout(); viewLogin(); break;
      case 'pick-user': Store.switchTo(b.dataset.id); viewHome(); break;
      case 'home':
        if (T && !T.finished && T.startedAt) return;
        viewHome(); break;
      case 'timed': ui.timed = b.dataset.v === '1'; viewHome(); break;
      case 'area': ui.areaSel = b.dataset.id; viewHome(); break;
      case 'area-len': ui.areaLen = b.dataset.v; viewHome(); break;
      case 'topics': viewTopics(); break;
      case 'topic-len': ui.topicLen = +b.dataset.v; viewTopics(); break;
      case 'toggle-area': {
        const ids = AREA[b.dataset.id].topics.map(t => t.id);
        const all = ids.every(id => ui.topicSel.has(id));
        ids.forEach(id => all ? ui.topicSel.delete(id) : ui.topicSel.add(id));
        viewTopics(); break;
      }
      case 'weak': {
        const st = Store.topicStats(Store.current().id);
        const ranked = Object.entries(st).filter(([, r]) => r.n >= 1).sort((a, b) => a[1].c / a[1].n - b[1].c / b[1].n);
        ui.topicSel = new Set(ranked.filter(([, r]) => r.c / r.n < 0.75).slice(0, 5).map(([t]) => t));
        if (!ui.topicSel.size) ui.topicSel = new Set(ranked.slice(0, 3).map(([t]) => t));
        viewTopics(); break;
      }
      case 'start-full': newTest('full', 'Prueba completa de Matemáticas', BANK.blueprintFor(null)); break;
      case 'start-area': {
        const a = ui.areaSel;
        let counts = BANK.blueprintFor(a);
        if (ui.areaLen !== 'std') counts = BANK.spread(AREA[a].topics.map(t => t.id), +ui.areaLen, U.makeRng(Date.now() >>> 0));
        newTest('area', AREA[a].name, counts); break;
      }
      case 'start-topics': {
        if (!ui.topicSel.size) return;
        const ids = [...ui.topicSel];
        const counts = BANK.spread(ids, ui.topicLen, U.makeRng(Date.now() >>> 0));
        const label = ids.length === 1 ? BANK.TOPIC_NAME[ids[0]] : `Contenidos elegidos (${ids.length})`;
        newTest('topic', label, counts); break;
      }
      case 'practice-topic': ui.topicSel = new Set([b.dataset.id]); ui.topicLen = 10; newTest('topic', BANK.TOPIC_NAME[b.dataset.id], BANK.spread([b.dataset.id], 10, U.makeRng(Date.now() >>> 0))); break;
      case 'begin': begin(); break;
      case 'resume': resume(); break;
      case 'discard': if (await confirmBox('<p style="margin-top:0">¿Descartar la práctica sin terminar? No se guardará el resultado.</p>', 'Descartar')) { Store.clearActive(); viewHome(); } break;
      case 'answer': answer(T.cur, +b.dataset.i); break;
      case 'bubble': answer(+b.dataset.q, +b.dataset.i); if (+b.dataset.q !== T.cur) go(+b.dataset.q); break;
      case 'go': go(+b.dataset.i); break;
      case 'prev': go(T.cur - 1); break;
      case 'next': go(T.cur + 1); break;
      case 'flag': T.flags[T.cur] = !T.flags[T.cur]; renderQuestion(); renderSheet(); persist(); break;
      case 'finish': askFinish(); break;
      case 'show-results': viewResults(T.pendingResults); break;
      case 'formulas': showFormulas(); break;
      case 'filter': ui.filter = b.dataset.v; document.querySelectorAll('[data-act="filter"]').forEach(x => x.classList.toggle('on', x === b)); renderReview(); break;
      case 'print': window.print(); break;
      case 'retry': {
        const att = T.att;
        const ids = Object.keys(att.counts);
        const counts = att.mode === 'full' ? BANK.blueprintFor(null) : (att.mode === 'area' && ui.areaLen === 'std') ? att.counts : BANK.spread(ids, att.total, U.makeRng(Date.now() >>> 0));
        ui.timed = !!att.timeLimit;
        newTest(att.mode, att.label, counts); break;
      }
      case 'open-attempt': { const a = Store.attempt(b.dataset.id); if (a) { ui.filter = 'all'; viewResults(a); } break; }
      case 'csv': {
        const u = Store.current();
        const blob = new Blob(['﻿' + Store.exportCSV(u.id)], { type: 'text/csv;charset=utf-8' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
        a.download = 'historial_PIENSE_matematicas_' + (u.matricula || u.nombre).replace(/[^\w-]+/g, '_') + '.csv';
        a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); break;
      }
    }
  });

  /* Teclado durante el examen: A–D o 1–4 responden, flechas navegan */
  document.addEventListener('keydown', e => {
    if (!T || T.finished || !T.startedAt || document.querySelector('dialog[open]')) return;
    if (e.target.matches('input, select, textarea')) return;
    const k = e.key.toLowerCase();
    const map = { a: 0, b: 1, c: 2, d: 3, 1: 0, 2: 1, 3: 2, 4: 3 };
    if (k in map) { answer(T.cur, map[k]); e.preventDefault(); }
    else if (e.key === 'ArrowRight') go(T.cur + 1);
    else if (e.key === 'ArrowLeft') go(T.cur - 1);
  });
  window.addEventListener('beforeunload', e => { if (T && !T.finished && T.startedAt) { persist(); e.preventDefault(); e.returnValue = ''; } });

  /* Arranque */
  if (Store.current()) viewHome(); else viewLogin();
})();
