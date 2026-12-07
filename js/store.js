/* Almacenamiento: perfiles e intentos en el navegador (localStorage)
   con sincronización opcional a Supabase. */
(function (G) {
  'use strict';
  const KEY = 'pienseMate.v1';
  const CFG = G.PIENSE_CONFIG || {};
  const BANK_VERSION = 1;

  function load() {
    try {
      const raw = G.localStorage.getItem(KEY);
      const d = raw ? JSON.parse(raw) : null;
      if (d && d.users) return d;
    } catch (e) { /* almacenamiento no disponible */ }
    return { users: {}, current: null, attempts: [], active: null };
  }
  let DB = load();
  function save() {
    try { G.localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) { /* sin persistencia */ }
  }
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  const remote = {
    on: !!(CFG.supabaseUrl && CFG.supabaseAnonKey),
    async post(table, row, upsert) {
      if (!remote.on) return false;
      try {
        const r = await fetch(CFG.supabaseUrl.replace(/\/$/, '') + '/rest/v1/' + table, {
          method: 'POST',
          headers: {
            apikey: CFG.supabaseAnonKey, Authorization: 'Bearer ' + CFG.supabaseAnonKey,
            'Content-Type': 'application/json',
            Prefer: upsert ? 'resolution=ignore-duplicates,return=minimal' : 'return=minimal'
          },
          body: JSON.stringify(row)
        });
        return r.ok;
      } catch (e) { return false; }
    }
  };

  const Store = {
    BANK_VERSION,
    remoteOn: remote.on,
    users() { return Object.values(DB.users).sort((a, b) => (b.last || 0) - (a.last || 0)); },
    current() { return DB.current ? DB.users[DB.current] || null : null; },
    login(data) {
      const name = (data.nombre || '').trim();
      const mat = (data.matricula || '').trim();
      let u = Object.values(DB.users).find(x => mat ? (x.matricula || '').toLowerCase() === mat.toLowerCase() : (!x.matricula && x.nombre.toLowerCase() === name.toLowerCase()));
      if (!u) {
        u = { id: uid(), nombre: name, matricula: mat, grupo: (data.grupo || '').trim(), created: Date.now() };
        DB.users[u.id] = u;
      } else {
        if (name) u.nombre = name;
        if (data.grupo) u.grupo = data.grupo.trim();
      }
      u.last = Date.now();
      DB.current = u.id;
      save();
      remote.post('estudiantes', { id: u.id, nombre: u.nombre, matricula: u.matricula || null, grupo: u.grupo || null }, true);
      return u;
    },
    switchTo(id) { if (DB.users[id]) { DB.current = id; DB.users[id].last = Date.now(); save(); } },
    logout() { DB.current = null; save(); },
    attempts(userId) { return DB.attempts.filter(a => a.userId === userId).sort((a, b) => b.date - a.date); },
    attempt(id) { return DB.attempts.find(a => a.id === id) || null; },
    addAttempt(a) {
      a.id = uid(); a.bankVersion = BANK_VERSION;
      DB.attempts.push(a);
      if (DB.attempts.length > 300) DB.attempts = DB.attempts.slice(-300);
      save();
      const u = DB.users[a.userId] || {};
      remote.post('intentos', {
        id: a.id, estudiante_id: a.userId, nombre: u.nombre || null, matricula: u.matricula || null, grupo: u.grupo || null,
        modo: a.mode, descripcion: a.label, correctas: a.score, total: a.total,
        porcentaje: Math.round(a.score / a.total * 1000) / 10, segundos: a.timeUsed, limite_segundos: a.timeLimit || null,
        por_area: a.byArea, por_contenido: a.byTopic, fecha: new Date(a.date).toISOString()
      }).then(ok => { if (ok) { a.synced = true; save(); } });
      return a;
    },
    /* Prueba en curso (para no perderla al recargar) */
    setActive(state) { DB.active = state; save(); },
    getActive() { return DB.active; },
    clearActive() { DB.active = null; save(); },
    topicStats(userId) {
      const st = {};
      Store.attempts(userId).forEach(a => {
        Object.entries(a.byTopic || {}).forEach(([t, r]) => {
          st[t] = st[t] || { c: 0, n: 0 };
          st[t].c += r.c; st[t].n += r.n;
        });
      });
      return st;
    },
    exportCSV(userId) {
      const rows = [['fecha', 'nombre', 'matricula', 'grupo', 'modo', 'descripcion', 'correctas', 'total', 'porcentaje', 'minutos_usados']];
      const u = DB.users[userId] || {};
      Store.attempts(userId).forEach(a => rows.push([
        new Date(a.date).toLocaleString('es-MX'), u.nombre, u.matricula, u.grupo, a.mode, a.label, a.score, a.total,
        Math.round(a.score / a.total * 100), Math.round(a.timeUsed / 6) / 10
      ]));
      return rows.map(r => r.map(x => '"' + String(x == null ? '' : x).replace(/"/g, '""') + '"').join(',')).join('\n');
    }
  };
  G.Store = Store;
})(window);
