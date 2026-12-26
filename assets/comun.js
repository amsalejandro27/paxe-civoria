// PAXE · código común de subpáginas: nav, pie, modo oscuro, idiomas, datos
(function(){
  try { localStorage.removeItem('paxe-oscuro'); } catch(e){}

  // Navegación y pie comunes: principales visibles + resto en «Más»
  const PRINCIPALES = [
    ['index.html','Inicio'],['index.html#manifiesto','Manifiesto'],
    ['pueblos.html','Pueblos'],['herramientas.html','Herramientas'],
    ['elecciones.html','Elecciones'],['art.html','ART'],['tablon.html','La Almena']
  ];
  const SECUNDARIAS = [
    ['index.html#equipo','Equipo'],['index.html#mapa','Mapa'],
    ['votaciones.html','Votaciones'],['espana-soberana.html','España Soberana'],['candidatura.html','Candidatura'],
    ['redes.html','Redes'],['legal.html','Legal'],['api.html','API']
  ];
  const PAGINAS = [...PRINCIPALES, ...SECUNDARIAS];
  const FLECHA_MAS = '<svg class="nav-mas-flecha" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';

  // Menú móvil + desplegable «Más» (también para la cabecera fija de index.html)
  function initNav(raiz){
    const mb = raiz.querySelector('#menuBtn'), nl = raiz.querySelector('#navLinks');
    const masBtn = raiz.querySelector('#masBtn'), masMenu = raiz.querySelector('#masMenu');
    if (!nl) return;
    const enlacesMas = masMenu ? [...masMenu.querySelectorAll('a')] : [];
    const esMovil = () => matchMedia('(max-width:1120px)').matches;
    const cerrarMas = () => {
      if (!masMenu) return;
      masMenu.classList.remove('abierto');
      masBtn.setAttribute('aria-expanded', esMovil() ? 'true' : 'false');
    };
    const abrirMas = () => {
      if (!masMenu) return;
      masMenu.classList.add('abierto');
      masBtn.setAttribute('aria-expanded', 'true');
    };
    const masAbierto = () => masMenu && masMenu.classList.contains('abierto');
    // En móvil el grupo «Más» va siempre desplegado dentro del menú completo
    const sincronizar = () => { if (masBtn) masBtn.setAttribute('aria-expanded',
      String(esMovil() || masAbierto())); };
    sincronizar();
    addEventListener('resize', sincronizar, {passive:true});

    if (mb) mb.onclick = () => {
      const abierto = nl.classList.toggle('open');
      nl.classList.toggle('abierto', abierto);
      mb.setAttribute('aria-expanded', String(abierto));
      if (!abierto) cerrarMas();
    };
    if (masBtn && masMenu) {
      masBtn.addEventListener('click', () => {
        if (esMovil()) return; // en móvil es solo el rótulo del grupo
        masAbierto() ? cerrarMas() : abrirMas();
      });
      masBtn.addEventListener('keydown', ev => {
        if (esMovil()) return;
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
          ev.preventDefault(); abrirMas();
          (ev.key === 'ArrowDown' ? enlacesMas[0] : enlacesMas[enlacesMas.length - 1])?.focus();
        } else if (ev.key === 'Escape' && masAbierto()) { cerrarMas(); }
      });
      masMenu.addEventListener('keydown', ev => {
        const i = enlacesMas.indexOf(document.activeElement);
        if (ev.key === 'Escape') { ev.preventDefault(); cerrarMas(); masBtn.focus(); }
        else if (ev.key === 'ArrowDown') { ev.preventDefault(); enlacesMas[(i + 1) % enlacesMas.length]?.focus(); }
        else if (ev.key === 'ArrowUp') { ev.preventDefault(); enlacesMas[(i - 1 + enlacesMas.length) % enlacesMas.length]?.focus(); }
        else if (ev.key === 'Home') { ev.preventDefault(); enlacesMas[0]?.focus(); }
        else if (ev.key === 'End') { ev.preventDefault(); enlacesMas[enlacesMas.length - 1]?.focus(); }
        else if (ev.key === 'Tab') cerrarMas();
      });
      // Apertura al pasar el ratón (solo escritorio con hover real)
      const zona = masBtn.closest('.nav-mas');
      if (zona && matchMedia('(hover:hover)').matches) {
        zona.addEventListener('mouseenter', () => { if (!esMovil()) abrirMas(); });
        zona.addEventListener('mouseleave', () => { if (!esMovil()) cerrarMas(); });
      }
      document.addEventListener('click', ev => {
        if (!esMovil() && masAbierto() && !zona.contains(ev.target)) cerrarMas();
      });
    }
    nl.addEventListener('click', ev => {
      if (ev.target.closest('a')) {
        nl.classList.remove('open', 'abierto');
        if (mb) mb.setAttribute('aria-expanded', 'false');
        cerrarMas();
      }
    });
    document.addEventListener('keydown', ev => {
      if (ev.key !== 'Escape') return;
      if (masAbierto() && !esMovil()) { cerrarMas(); masBtn?.focus(); }
      else if (nl.classList.contains('open')) {
        nl.classList.remove('open', 'abierto');
        if (mb) { mb.setAttribute('aria-expanded', 'false'); mb.focus(); }
      }
    });

    // Página actual: subrayado lima (y «Más» marcado si estás en una secundaria)
    const fichero = (location.pathname.split('/').pop() || 'index.html');
    nl.querySelectorAll('a[href]').forEach(a => {
      const href = a.getAttribute('href');
      if (!href || href.startsWith('http')) return;
      const [destino, ancla] = href.split('#');
      const destinoFichero = destino || 'index.html';
      const actual = destinoFichero === fichero &&
        (!ancla || ancla === location.hash.slice(1) ||
         (fichero === 'index.html' && !location.hash && (ancla === 'inicio')));
      if (actual) {
        a.setAttribute('aria-current', 'page');
        a.classList.add('actual');
        if (masMenu && masMenu.contains(a) && masBtn) masBtn.classList.add('actual');
      }
    });
  }
  document.addEventListener('DOMContentLoaded', () => {
    const hueco = document.getElementById('navComun');
    if (hueco) {
      hueco.innerHTML = `<header class="nav scrolled" id="nav"><div class="wrap nav-in">
        <a class="brand" href="index.html" aria-label="PAXE, inicio">
          <img class="emblem" src="assets/logo-simbolo.png" alt="" aria-hidden="true">
          <span><img src="assets/logo-letras.png" alt="PAXE" style="height:26px;width:auto;display:block;margin-bottom:2px">
          <small>Ávila, en el mapa</small></span></a>
        <button class="menu-btn" id="menuBtn" aria-expanded="false" aria-controls="navLinks">Menú</button>
        <nav class="nav-links" id="navLinks" aria-label="Principal">
          ${PRINCIPALES.map(([h,t]) => `<a href="${h}">${t}</a>`).join('')}
          <div class="nav-mas">
            <button type="button" class="nav-mas-btn" id="masBtn" aria-haspopup="true" aria-expanded="false" aria-controls="masMenu">Más ${FLECHA_MAS}</button>
            <div class="nav-mas-menu" id="masMenu" role="menu" aria-label="Más">
              ${SECUNDARIAS.map(([h,t]) => `<a role="menuitem" href="${h}">${t}</a>`).join('')}
            </div>
          </div>
          <a class="nav-afiliate-movil" href="https://civoria.es/u/5qydanc" target="_blank" rel="noopener">Afíliate</a>
        </nav>
        <a class="btn small" href="https://civoria.es/u/5qydanc" target="_blank" rel="noopener">Afíliate</a>
      </div></header>`;
      initNav(hueco);
    } else {
      // Portada: cabecera fija en el HTML, misma estructura y comportamiento
      const cabecera = document.getElementById('nav');
      if (cabecera) initNav(cabecera);
    }
    const pie = document.getElementById('pieComun');
    if (pie) pie.innerHTML = `<footer><div class="wrap">
      <p><b>PAXE · Partido Abulense por España</b> — Ávila, en el mapa.</p>
      <nav class="foot-links" aria-label="Pie de página">
        ${PAGINAS.filter(([,t]) => t !== 'Legal').map(([h,t]) => `<a href="${h}">${t}</a>`).join(' · ')} · <a href="legal.html">Aviso legal, privacidad y cookies</a>
      </nav>

      <nav class="redes" aria-label="Redes del PAXE" style="display:flex;gap:1.2rem;flex-wrap:wrap;margin:1rem 0">
        <a href="https://www.instagram.com/paxe_es/" target="_blank" rel="noopener">
          <svg width="20" height="20" viewBox="0 0 24 24" style="vertical-align:-4px" aria-hidden="true"><defs><linearGradient id="igGradPie" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#feda75"/><stop offset=".35" stop-color="#fa7e1e"/><stop offset=".65" stop-color="#d62976"/><stop offset=".85" stop-color="#962fbf"/><stop offset="1" stop-color="#4f5bd5"/></linearGradient></defs><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" fill="url(#igGradPie)"/><circle cx="12" cy="12" r="4.2" fill="none" stroke="#fff" stroke-width="1.8"/><circle cx="17.4" cy="6.6" r="1.3" fill="#fff"/></svg>
          Instagram @paxe_es</a>
        <a href="https://civly.es/u/paxe_es" target="_blank" rel="noopener">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px"><path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/></svg>
          Civly @paxe_es</a>
        <a href="https://civoria.es/u/5qydanc" target="_blank" rel="noopener"><b>Afíliate al PAXE</b></a>
      </nav>
      <p class="nota">Código abierto con atribución: © Alejandro Muñoz Serrano (amsalejandro27), código MIT y contenido CC BY 4.0. <a href="legal.html#licencia">Licencia</a> · <a href="https://github.com/amsalejandro27/paxe-civoria" target="_blank" rel="noopener">Repositorio original</a></p>
      <p class="nota">Partido ficticio dentro de Civoria, juego de simulación política.
      Instituciones reales; partidos, candidatos y resultados ficticios.</p></div></footer>`;
    initIdiomas();
  });

  // ---- Idiomas: diccionario por texto exacto (ES base) ----
  const BASE = {
    gl:{'Inicio':'Inicio','Manifiesto':'Manifesto','Equipo':'Equipo','Pueblos':'Pobos','Mapa':'Mapa',
      'Herramientas':'Ferramentas','Elecciones':'Eleccións','Candidatura':'Candidatura','La Almena':'A Almena',
      'Afíliate':'Afíliate','Menú':'Menú','Ávila, en el mapa':'Ávila, no mapa',
      'Ávila, en el mapa.':'Ávila, no mapa.','Vivienda':'Vivenda','Transporte':'Transporte',
      'Mundo rural':'Mundo rural','Alcaldías':'Alcaldías','Afiliados':'Afiliados',
      'En la oposición':'Na oposición','Ranking nacional':'Clasificación nacional',
      'Oscuro':'Escuro','Claro':'Claro'},
    ca:{'Inicio':'Inici','Manifiesto':'Manifest','Equipo':'Equip','Pueblos':'Pobles','Mapa':'Mapa',
      'Herramientas':'Eines','Elecciones':'Eleccions','Candidatura':'Candidatura','La Almena':'La Almena',
      'Afíliate':'Afilia-t','Menú':'Menú','Ávila, en el mapa':'Àvila, al mapa',
      'Ávila, en el mapa.':'Àvila, al mapa.','Vivienda':'Habitatge','Transporte':'Transport',
      'Mundo rural':'Món rural','Alcaldías':'Alcaldies','Afiliados':'Afiliats',
      'En la oposición':"A l'oposició",'Ranking nacional':'Rànquing nacional','Oscuro':'Fosc','Claro':'Clar'},
    va:{'Inicio':'Inici','Manifiesto':'Manifest','Equipo':'Equip','Pueblos':'Pobles','Mapa':'Mapa',
      'Herramientas':'Ferramentes','Elecciones':'Eleccions','Candidatura':'Candidatura','La Almena':'La Almena',
      'Afíliate':"Afilia't",'Menú':'Menú','Ávila, en el mapa':'Àvila, en el mapa',
      'Ávila, en el mapa.':'Àvila, en el mapa.','Vivienda':'Vivenda','Transporte':'Transport',
      'Mundo rural':'Món rural','Alcaldías':'Alcaldies','Afiliados':'Afiliats',
      'En la oposición':"En l'oposició",'Ranking nacional':'Rànquing nacional','Oscuro':'Fosc','Claro':'Clar'},
    eu:{'Inicio':'Hasiera','Manifiesto':'Manifestua','Equipo':'Taldea','Pueblos':'Herriak','Mapa':'Mapa',
      'Herramientas':'Tresnak','Elecciones':'Hauteskundeak','Candidatura':'Hautagaitza','La Almena':'La Almena',
      'Afíliate':'Afiliatu','Menú':'Menua','Ávila, en el mapa':'Ávila, mapan',
      'Ávila, en el mapa.':'Ávila, mapan.','Vivienda':'Etxebizitza','Transporte':'Garraioa',
      'Mundo rural':'Landa-mundua','Alcaldías':'Alkatetzak','Afiliados':'Afiliatuak',
      'En la oposición':'Oposizioan','Ranking nacional':'Sailkapen nazionala','Oscuro':'Iluna','Claro':'Argia'}
  };
  const extra = window.PAXE_I18N_EXTRA || {};
  for (const k of Object.keys(BASE)) Object.assign(BASE[k], extra[k] || {});

  function initIdiomas(){ return; // lo gestiona assets/i18n.js (diccionario completo)
    if (document.getElementById('selectorIdioma')) return;
    const banderas = {
      es:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#AA151B"/><rect y="3.5" width="20" height="7" fill="#F1BF00"/></svg>',
      gl:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#fff"/><path d="M0 0 L20 8.5 L20 12 L0 3.5 Z" fill="#009BDB"/></svg>',
      ca:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#FCDD09"/><path d="M0 1.6h20v1.6H0zM0 4.8h20v1.6H0zM0 8h20v1.6H0zM0 11.2h20v1.6H0z" fill="#DA121A"/></svg>',
      va:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#FCDD09"/><path d="M4 1.6h16v1.6H4zM4 4.8h16v1.6H4zM4 8h16v1.6H4zM4 11.2h16v1.6H4z" fill="#DA121A"/><rect width="4" height="14" fill="#0057A8"/></svg>',
      eu:'<svg viewBox="0 0 20 14"><rect width="20" height="14" fill="#D52B1E"/><path d="M0 0 L20 14 M20 0 L0 14" stroke="#009B48" stroke-width="2.4"/><path d="M10 0v14M0 7h20" stroke="#fff" stroke-width="2.2"/></svg>'
    };
    const sel = document.createElement('div');
    sel.id = 'selectorIdioma'; sel.title = 'Idioma';
    sel.innerHTML = Object.keys(banderas).map(k =>
      `<button type="button" data-idioma="${k}" aria-pressed="${k==='es'}">${banderas[k]}${k.toUpperCase()}</button>`).join('');
    document.body.appendChild(sel);
    const originales = new Map();
    let activo = 'es';
    try { activo = localStorage.getItem('paxe-idioma') || 'es'; } catch(e){}
    const aplicar = () => {
      const dic = BASE[activo] || {};
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const nodos = [];
      while (walker.nextNode()) nodos.push(walker.currentNode);
      for (const nodo of nodos) {
        if (!originales.has(nodo)) originales.set(nodo, nodo.nodeValue);
        const orig = originales.get(nodo), limpio = orig.trim();
        nodo.nodeValue = (activo !== 'es' && dic[limpio])
          ? orig.replace(limpio, dic[limpio]) : orig;
      }
      document.documentElement.lang = activo === 'va' ? 'ca' : activo;
      sel.querySelectorAll('button').forEach(b =>
        b.setAttribute('aria-pressed', String(b.dataset.idioma === activo)));
      try { localStorage.setItem('paxe-idioma', activo); } catch(e){}
    };
    sel.addEventListener('click', ev => {
      const b = ev.target.closest('button');
      if (!b) { sel.classList.toggle('abierto'); return; }
      if (activo !== b.dataset.idioma) { activo = b.dataset.idioma; aplicar(); }
      sel.classList.remove('abierto');
      ev.stopPropagation();
    });
    document.addEventListener('click', ev => {
      if (!sel.contains(ev.target)) sel.classList.remove('abierto');
    });
    if (activo !== 'es') aplicar();
    window.PAXE_APLICAR_IDIOMA = aplicar;
  }

  // ---- Textos que dependen de los datos: se pintan desde data.json ----
  // Marcados con data-paxe="..." en el HTML; el texto fijo es solo respaldo.
  document.addEventListener('DOMContentLoaded', () => {
    const marcados = document.querySelectorAll('[data-paxe]');
    if (!marcados.length) return;
    const NUM = ['cero','una','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez',
      'once','doce','trece','catorce','quince','dieciséis','diecisiete','dieciocho','diecinueve','veinte'];
    const palabra = n => NUM[n] || String(n);
    const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
    const lista = ms => ms.map(m => m.pueblo).join(', ').replace(/, ([^,]*)$/, ' y $1');
    fetch('data.json', {cache:'no-store'}).then(r => r.json()).then(d => {
      const miembros = d.miembros || [];
      const alc = miembros.filter(m => m.estado === 'alcaldia');
      const opo = miembros.filter(m => m.estado === 'oposicion');
      const sin = miembros.filter(m => !m.pueblo);
      marcados.forEach(el => {
        if (el.dataset.paxe === 'defendemos' && alc.length)
          el.textContent = 'Defendemos ' + lista(alc) +
            (opo.length ? ', y peleamos cada concejal en ' + lista(opo) : '') + '.';
        else if (el.dataset.paxe === 'plenos' && miembros.length)
          el.textContent = 'Se renuevan los plenos de nuestros pueblos: ' +
            lista(miembros.filter(m => m.pueblo)) + '.';
        else if (el.dataset.paxe === 'candidatura-alcaldias' && alc.length)
          el.textContent = 'El partido ya suma ' + palabra(alc.length) +
            (alc.length === 1 ? ' alcaldía' : ' alcaldías') + ' —' + lista(alc) + '—' +
            (opo.length ? ' y presencia en la oposición de ' + lista(opo) : '') + '.';
        else if (el.dataset.paxe === 'pueblos-lead')
          el.textContent = cap(palabra(alc.length)) + (alc.length === 1 ? ' alcaldía' : ' alcaldías') +
            (opo.length ? ' y oposición que vigila en ' + palabra(opo.length) +
              (opo.length === 1 ? ' municipio' : ' municipios') : '') +
            (sin.length ? ', con ' + palabra(sin.length) +
              (sin.length === 1 ? ' afiliado/a buscando su pueblo' : ' afiliados buscando su pueblo') : '') +
            '. Datos de la ficha oficial del partido en Civoria, actualizados cada media hora.';
      });
    }).catch(() => { /* queda el texto de respaldo */ });
  });

  // ---- Utilidades compartidas ----
  window.PAXE = {
    esc: s => String(s ?? '').replace(/[&<>"']/g, c =>
      ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    slug: s => String(s || '').toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    async datos(){
      const r = await fetch('data.json', {cache:'no-store'});
      if (!r.ok) throw new Error(r.status);
      return r.json();
    },
    dhondt(partidos, pleno, barrera = 5){
      const reparto = {};
      partidos.forEach(p => reparto[p.nombre] = 0);
      const cocientes = [];
      partidos.filter(p => p.voto >= barrera).forEach(p => {
        for (let i = 1; i <= pleno; i++) cocientes.push({nombre:p.nombre, q:p.voto / i});
      });
      cocientes.sort((a,b) => b.q - a.q).slice(0, pleno)
        .forEach(c => reparto[c.nombre]++);
      return reparto;
    },
    // Próxima cita semanal: diaSemana 0=domingo..6=sábado, hora peninsular
    proximaCita(diaSemana, hora = 21){
      const ahora = new Date(new Date().toLocaleString('en-US', {timeZone:'Europe/Madrid'}));
      const objetivo = new Date(ahora);
      objetivo.setHours(hora, 0, 0, 0);
      let dias = (diaSemana - ahora.getDay() + 7) % 7;
      if (dias === 0 && ahora >= objetivo) dias = 7;
      objetivo.setDate(objetivo.getDate() + dias);
      return objetivo;
    },
    // Cita periódica anclada a una fecha real (hora peninsular):
    // autonómicas cada 14 días desde el 23-12-2026, generales cada
    // 28 días desde el 31-12-2026 (antes de esa fecha no hay generales).
    proximaPeriodica(ancla, diasPeriodo, desdeAncla = false){
      const ahora = new Date(new Date().toLocaleString('en-US', {timeZone:'Europe/Madrid'}));
      if (desdeAncla && ahora < ancla) return new Date(ancla);
      const periodo = diasPeriodo * 864e5;
      const k = Math.floor((ahora - ancla) / periodo) + 1;
      return new Date(ancla.getTime() + k * periodo);
    },
    proximaAutonomica(){
      return window.PAXE.proximaPeriodica(new Date(2026, 11, 23, 21, 0, 0), 14);
    },
    proximaGeneral(){
      return window.PAXE.proximaPeriodica(new Date(2026, 11, 31, 21, 0, 0), 28, true);
    },
    cuentaAtras(el, objetivo){
      if (!el) return;
      const pintar = () => {
        const ahora = new Date(new Date().toLocaleString('en-US', {timeZone:'Europe/Madrid'}));
        let ms = Math.max(0, objetivo - ahora);
        const d = Math.floor(ms / 864e5); ms -= d * 864e5;
        const h = Math.floor(ms / 36e5); ms -= h * 36e5;
        const m = Math.floor(ms / 6e4), s = Math.floor((ms - m * 6e4) / 1e3);
        el.innerHTML = [[d,'días'],[h,'horas'],[m,'minutos'],[s,'segundos']]
          .map(([v,t]) => `<div><b>${v}</b><span>${t}</span></div>`).join('');
      };
      pintar(); setInterval(pintar, 1000);
    }
  };
})();
