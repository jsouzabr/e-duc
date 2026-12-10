/* e-DUC · núcleo: utilidades, dimensões, estado (localStorage) e consultas */
(function () {
  'use strict';
  var E = window.EDUC;
  var S = E.SEED;

  /* ---------- Dimensões e marcadores ---------- */
  E.DIMS = [
    { k: 'apr', nome: 'Aprendizagem', icon: 'book', marc: ['leitura', 'escrita', 'matemática', 'participação', 'avanço', 'dificuldade'] },
    { k: 'com', nome: 'Comportamento', icon: 'flag', marc: ['colaborou', 'liderança', 'conflito', 'desatenção'] },
    { k: 'soc', nome: 'Socioemocional', icon: 'heart', marc: ['confiante', 'empático', 'ansioso', 'isolado'] },
    { k: 'sau', nome: 'Saúde e atenção', icon: 'cross', sensivel: true, marc: ['mal-estar', 'alergia', 'acidente', 'medicação'] },
    { k: 'fam', nome: 'Família', icon: 'home', marc: ['contato feito', 'reunião', 'combinado'] }
  ];
  E.DIM = {};
  E.DIMS.forEach(function (d) { E.DIM[d.k] = d; });

  E.MARC_TOM = {
    'leitura': 'neutro', 'escrita': 'neutro', 'matemática': 'neutro', 'participação': 'positivo', 'avanço': 'positivo', 'dificuldade': 'atencao',
    'colaborou': 'positivo', 'liderança': 'positivo', 'conflito': 'atencao', 'desatenção': 'atencao',
    'confiante': 'positivo', 'empático': 'positivo', 'ansioso': 'atencao', 'isolado': 'atencao',
    'mal-estar': 'atencao', 'alergia': 'atencao', 'acidente': 'atencao', 'medicação': 'neutro',
    'contato feito': 'neutro', 'reunião': 'neutro', 'combinado': 'positivo'
  };
  E.TOM_NOME = { positivo: 'Positivo', neutro: 'Neutro', atencao: 'Atenção' };
  E.tomDe = function (marc) {
    var t = marc.map(function (m) { return E.MARC_TOM[m] || 'neutro'; });
    if (t.indexOf('atencao') >= 0) return 'atencao';
    if (t.indexOf('positivo') >= 0) return 'positivo';
    return 'neutro';
  };

  /* ---------- Utilidades ---------- */
  var U = E.u = {};
  U.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  U.pad = function (n) { return (n < 10 ? '0' : '') + n; };
  U.parse = function (iso) { var p = iso.slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  U.dataBR = function (iso) { var p = iso.slice(0, 10).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
  U.dataCurta = function (iso) { var p = iso.slice(0, 10).split('-'); return p[2] + '/' + p[1]; };
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var DIAS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  U.dataLonga = function (iso) { var d = U.parse(iso); return d.getDate() + ' ' + MESES[d.getMonth()] + ' ' + d.getFullYear(); };
  U.dataDia = function (iso) { var d = U.parse(iso); return DIAS[d.getDay()] + ', ' + d.getDate() + ' ' + MESES[d.getMonth()]; };
  U.entre = function (iso, ini, fim) { var d = iso.slice(0, 10); return d >= ini && d <= fim; };
  U.diasEntre = function (a, b) { return Math.round((U.parse(b) - U.parse(a)) / 86400000); };
  U.trimestre = function (iso) {
    var md = iso.slice(5, 10);
    var t = md <= '05-15' ? 1 : (md <= '08-15' ? 2 : 3);
    return { ano: +iso.slice(0, 4), t: t, chave: iso.slice(0, 4) + '-' + t };
  };
  U.primeiro = function (nome) {
    var p = nome.split(' ');
    return p.length > 2 && ['Ana', 'João', 'Pedro', 'Maria'].indexOf(p[0]) >= 0 ? p[0] + ' ' + p[1] : p[0];
  };
  U.iniciais = function (nome) { var p = nome.split(' '); return (p[0][0] + (p[p.length - 1][0] || '')).toUpperCase(); };
  U.plural = function (n, um, varios) { return n + ' ' + (n === 1 ? um : varios); };
  U.lista = function (arr) {
    if (arr.length <= 1) return arr.join('');
    return arr.slice(0, -1).join(', ') + ' e ' + arr[arr.length - 1];
  };
  U.minuscula1 = function (s) { return s ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
  U.semPonto = function (s) { return String(s).replace(/[.\s]+$/, ''); };
  U.clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  U.agoraHora = function () { var d = new Date(); return U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()); };
  U.seg = function (ms) { return (ms / 1000).toFixed(1).replace('.', ','); };
  U.num = function (n, casas) { return (casas ? n.toFixed(casas) : String(Math.round(n))).replace('.', ','); };
  U.bytes = function (b) {
    b = Number(b) || 0;
    if (b < 1024) return b + ' B';
    if (b < 1048576) return Math.round(b / 1024) + ' KB';
    return (b / 1048576).toFixed(1).replace('.', ',') + ' MB';
  };

  var AV_CORES = ['#DCEBEA', '#E3E7F1', '#F6E7DA', '#E9E3F1', '#E0ECDF', '#F1E1E4', '#E4EEF3'];
  var AV_TXT = ['#0B5F5E', '#2B3A67', '#8A4B17', '#4E3A73', '#2F5E2B', '#8A2F3F', '#255468'];
  U.avatar = function (aluno, tam, extra) {
    var h = 0; for (var i = 0; i < aluno.id.length; i++) h = (h * 31 + aluno.id.charCodeAt(i)) >>> 0;
    var c = h % AV_CORES.length;
    return '<span class="avatar ' + (tam || '') + '" style="background:' + AV_CORES[c] + ';color:' + AV_TXT[c] + '" aria-hidden="true">' + U.iniciais(aluno.nome) + (extra || '') + '</span>';
  };

  /* ---------- Ícones (SVG em linha) ---------- */
  var IC = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5l-4.2-4.2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    chev: '<path d="M9 18l6-6-6-6"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    alert: '<path d="M12 3.5l9 16H3z"/><path d="M12 10v4.5M12 17.4v.1"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M21.5 20a6.5 6.5 0 0 0-4-6"/>',
    book: '<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H20v15H5.5A1.5 1.5 0 0 0 4 19.5z"/><path d="M4 19.5A1.5 1.5 0 0 0 5.5 21H20"/>',
    flag: '<path d="M5 21V4M5 4h12l-2.5 4L17 12H5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>',
    cross: '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5.5 9.5V20h13V9.5"/>',
    clip: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3"/>',
    swap: '<path d="M4 7h13l-3.5-3.5M20 17H7l3.5 3.5"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-6M2.5 20.5h19"/>',
    shield: '<path d="M12 3l8 3v6c0 4.8-3.4 7.9-8 9-4.6-1.1-8-4.2-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 20.5h16"/>',
    reset: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/>',
    edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
    send: '<path d="M21.5 2.5L10.5 13.5M21.5 2.5l-7 19-4-8-8-4z"/>',
    file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    plusc: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    copy: '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h2"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
    timeline: '<path d="M6 3v18"/><circle cx="6" cy="7" r="2"/><circle cx="6" cy="17" r="2"/><path d="M11 7h9M11 17h9M11 12h6"/>',
    inbox: '<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1.5 2.5h5L16 13h5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M8 3v4M16 3v4M3.5 10h17"/><path d="M8.5 15l2.2 2.2L15.5 13"/>',
    msg: '<path d="M21 12a8.5 8.5 0 0 1-12.5 7.5L3 21l1.6-4.8A8.5 8.5 0 1 1 21 12z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
    logout: '<path d="M10 17l5-5-5-5M15 12H3M15 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/>',
    image: '<rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><circle cx="9" cy="9.5" r="1.5"/><path d="M20.5 16l-4.5-4.5L7 20"/>',
    video: '<rect x="3" y="6" width="13.5" height="12" rx="2.2"/><path d="M16.5 10.5l4.5-2.8v8.6l-4.5-2.8z"/>',
    paperclip: '<path d="M20.5 11.5l-8.4 8.4a5 5 0 0 1-7.1-7.1l9.2-9.2a3.3 3.3 0 0 1 4.7 4.7l-9.2 9.2a1.7 1.7 0 0 1-2.4-2.4l8.1-8.1"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    feed: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M7.5 8.5h9M7.5 12.5h9M7.5 16h5.5"/>'
  };
  U.icon = function (n, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IC[n] || '') + '</svg>';
  };

  /* ---------- Estado ---------- */
  var KEY = 'educ_prototipo_v1';
  var VER = 3;
  var memoria = null; // fallback quando localStorage não está disponível
  var store = E.store = { state: null, persistente: true };
  function novoEstado() {
    return {
      v: VER,
      registros: U.clone(S.registros),
      fechamentos: U.clone(S.fechamentos),
      dossiesPrep: U.clone(S.dossiesPrep),
      lidos2027: {},
      acessos: U.clone(S.acessos),
      presencas: U.clone(S.presencas),
      interacoes: U.clone(S.interacoes),
      posts: U.clone(S.posts),
      postAttachments: U.clone(S.postAttachments),
      sessaoAluno: { responsavel_id: null, aluno_id: null, autenticado_em: null },
      testLog: [],
      participante: '',
      seq: 0
    };
  }
  store.load = function () {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { store.persistente = false; raw = memoria; }
    if (raw) {
      try {
        var s = JSON.parse(raw);
        if (s && s.v === VER) {
          if (!s.presencas) s.presencas = U.clone(S.presencas);
          if (!s.interacoes) s.interacoes = U.clone(S.interacoes);
          if (!s.posts) s.posts = U.clone(S.posts);
          if (!s.postAttachments) s.postAttachments = U.clone(S.postAttachments);
          if (!s.sessaoAluno) s.sessaoAluno = { responsavel_id: null, aluno_id: null, autenticado_em: null };
          store.state = s;
          return;
        }
      } catch (e) { /* ignora */ }
    }
    store.state = novoEstado();
    store.save();
  };
  store.save = function () {
    var raw = JSON.stringify(store.state);
    try { window.localStorage.setItem(KEY, raw); } catch (e) { store.persistente = false; memoria = raw; }
  };
  store.reset = function () { store.state = novoEstado(); store.save(); };
  store.novoId = function () { store.state.seq += 1; return 'n' + store.state.seq + '_' + Date.now().toString(36); };
  store.logAcesso = function (acao, alvo, sensivel, quem, perfil, extra) {
    extra = extra || {};
    var d = new Date();
    var iso = S.HOJE + 'T' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes());
    store.state.acessos.unshift({
      quando: iso,
      quem: quem || 'Marta Azevedo',
      perfil: perfil || 'Direção',
      acao: acao,
      alvo: alvo,
      sensivel: !!sensivel,
      responsavel_id: extra.responsavel_id || null,
      negado: !!extra.negado,
      novo: true
    });
    store.save();
  };

  /* ---------- Consultas ---------- */
  var Q = E.q = {};
  var ALUNO = {};
  S.alunos.forEach(function (a) { ALUNO[a.id] = a; });
  Q.aluno = function (id) { return ALUNO[id]; };
  Q.alunosTurma = function (t) {
    return S.alunos.filter(function (a) { return a.turma === t; }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  };
  Q.prof = function (k) { return S.professoras[k] || { nome: k, curto: k }; };
  Q.turma = function (id) { for (var i = 0; i < S.turmas.length; i++) if (S.turmas[i].id === id) return S.turmas[i]; return null; };
  Q.tom = function (r) { return r.tom || E.tomDe(r.marc); };
  function ordemDesc(a, b) {
    var ka = a.data + (a.hora || ''), kb = b.data + (b.hora || '');
    if (ka !== kb) return ka < kb ? 1 : -1;
    return a.id < b.id ? 1 : -1;
  }
  Q.regsAluno = function (id) {
    return store.state.registros.filter(function (r) { return r.aluno === id; }).sort(ordemDesc);
  };
  Q.regsTurmaPeriodo = function (turma, ini, fim) {
    var ids = {}; Q.alunosTurma(turma).forEach(function (a) { ids[a.id] = 1; });
    return store.state.registros.filter(function (r) { return ids[r.aluno] && U.entre(r.data, ini, fim); });
  };
  Q.semana = function () { return S.escola.semana; };
  Q.regsSemanaAluno = function (id) {
    var w = S.escola.semana;
    return Q.regsAluno(id).filter(function (r) { return U.entre(r.data, w.ini, w.fim); });
  };
  Q.regsTrimestre = function (id) {
    var t = S.escola.trimestre;
    return Q.regsAluno(id).filter(function (r) { return U.entre(r.data, t.ini, t.fim); });
  };
  Q.anoDoRegistro = function (aluno, r) {
    var ano = +r.data.slice(0, 4);
    for (var i = 0; i < aluno.hist.length; i++) if (aluno.hist[i].ano === ano) return aluno.hist[i];
    return { ano: ano, turma: '—', prof: r.autora };
  };
  /* Sinais de atenção: 2+ registros de atenção (fora saúde) no trimestre, ou registro de saúde nos últimos 30 dias */
  Q.sinais = function (id) {
    var t = S.escola.trimestre, out = [];
    var regs = Q.regsAluno(id);
    var att = regs.filter(function (r) { return r.dim !== 'sau' && Q.tom(r) === 'atencao' && U.entre(r.data, t.ini, t.fim); });
    if (att.length >= 2) {
      var temas = {};
      att.forEach(function (r) { r.marc.forEach(function (m) { if (m !== 'dificuldade') temas[m] = 1; }); });
      out.push(U.plural(att.length, 'registro de atenção', 'registros de atenção') + ' no trimestre (' + Object.keys(temas).join(', ') + ')');
    }
    var sau = regs.filter(function (r) { return r.dim === 'sau' && U.diasEntre(r.data, S.HOJE) <= 30 && U.diasEntre(r.data, S.HOJE) >= 0; });
    if (sau.length) out.push('Saúde: registro em ' + U.dataCurta(sau[0].data) + ' (' + sau[0].marc.join(', ') + ')');
    return out;
  };
  Q.statsTurmaLive = function (turma) {
    var w = S.escola.semana;
    var al = Q.alunosTurma(turma);
    var regs = Q.regsTurmaPeriodo(turma, w.ini, w.fim);
    var com = {}; regs.forEach(function (r) { com[r.aluno] = 1; });
    var atencao = al.filter(function (a) { return Q.sinais(a.id).length; }).length;
    var todos = store.state.registros.filter(function (r) { return al.some(function (a) { return a.id === r.aluno; }); });
    var ultimo = todos.reduce(function (m, r) { return r.data > m ? r.data : m; }, '');
    return { regSemana: regs.length, comRegistro: Object.keys(com).length, atencao: atencao, ultimo: ultimo };
  };
  Q.fechamento = function (id) { return store.state.fechamentos[id] || { status: 'pendente' }; };
  Q.dossiePrep = function (id) { return store.state.dossiesPrep[id] || { status: 'rascunho' }; };

  /* ---------- Consultas de presença (chamada) ---------- */
  E.PRES_STATUS = {
    P: { k: 'P', nome: 'Presente', curto: 'P' },
    F: { k: 'F', nome: 'Falta', curto: 'F' },
    A: { k: 'A', nome: 'Atraso', curto: 'A' },
    J: { k: 'J', nome: 'Justificada', curto: 'J' }
  };
  Q.diasPresenca = function () {
    var base = ['2026-11-30', '2026-12-01', '2026-12-02', S.HOJE];
    var extras = Object.keys(store.state.presencas || {}).filter(function (d) { return base.indexOf(d) < 0; });
    return base.concat(extras).sort();
  };
  Q.presencaDia = function (iso) {
    var p = (store.state.presencas || {})[iso];
    return p || { salva: false, hora: '', registros: {} };
  };
  Q.statusPresenca = function (iso, alunoId) {
    var d = Q.presencaDia(iso);
    var r = d.registros && d.registros[alunoId];
    return r ? { s: r.s || 'P', obs: r.obs || '' } : { s: 'P', obs: '' };
  };
  Q.resumoPresencaDia = function (iso, turma) {
    var al = Q.alunosTurma(turma || '4B');
    var d = Q.presencaDia(iso);
    var p = 0, f = 0, a = 0, j = 0;
    al.forEach(function (x) {
      var s = Q.statusPresenca(iso, x.id).s;
      if (s === 'F') f++;
      else if (s === 'A') a++;
      else if (s === 'J') j++;
      else p++;
    });
    return {
      total: al.length, presentes: p, faltas: f, atrasos: a, justificadas: j,
      salva: !!d.salva, hora: d.hora || '',
      taxa: al.length ? (p + a) / al.length : 1
    };
  };
  Q.resumoPresencaAluno = function (alunoId) {
    var pres = store.state.presencas || {};
    var datas = Object.keys(pres).filter(function (k) { return pres[k] && pres[k].salva; }).sort();
    var p = 0, f = 0, a = 0, j = 0, hist = [];
    datas.forEach(function (iso) {
      var st = Q.statusPresenca(iso, alunoId);
      if (st.s === 'F') f++;
      else if (st.s === 'A') a++;
      else if (st.s === 'J') j++;
      else p++;
      hist.push({ data: iso, s: st.s, obs: st.obs });
    });
    var dias = datas.length;
    return { dias: dias, presentes: p, faltas: f, atrasos: a, justificadas: j, taxa: dias ? (p + a) / dias : 1, hist: hist.reverse() };
  };
  Q.taxaPresencaTurma = function (turma) {
    var pres = store.state.presencas || {};
    var datas = Object.keys(pres).filter(function (k) { return pres[k] && pres[k].salva; });
    if (!datas.length) return { dias: 0, taxa: null };
    var soma = 0;
    datas.forEach(function (iso) { soma += Q.resumoPresencaDia(iso, turma || '4B').taxa; });
    return { dias: datas.length, taxa: soma / datas.length };
  };

  /* ---------- Consultas N:N (Responsáveis <-> Alunos) e Interações ---------- */
  var RESP_MAP = {};
  (S.responsaveis || []).forEach(function (r) { RESP_MAP[r.id] = r; });

  Q.responsaveis = function () { return (S.responsaveis || []).filter(function (r) { return r.ativo; }); };
  Q.responsavel = function (id) { return RESP_MAP[id] || null; };
  Q.responsavelPorEmail = function (email) {
    var e = String(email || '').trim().toLowerCase();
    for (var i = 0; i < S.responsaveis.length; i++) {
      if (S.responsaveis[i].email.toLowerCase() === e || S.responsaveis[i].id.toLowerCase() === e) return S.responsaveis[i];
    }
    return null;
  };
  Q.vinculosDoResponsavel = function (respId) {
    return (S.alunoResponsaveis || []).filter(function (v) { return v.responsavel_id === respId; });
  };
  Q.alunosDoResponsavel = function (respId) {
    return Q.vinculosDoResponsavel(respId).map(function (v) {
      return { aluno: Q.aluno(v.aluno_id), vinculo: v };
    }).filter(function (x) { return !!x.aluno; });
  };
  Q.responsaveisDoAluno = function (alunoId) {
    return (S.alunoResponsaveis || []).filter(function (v) { return v.aluno_id === alunoId; }).map(function (v) {
      return { responsavel: Q.responsavel(v.responsavel_id), vinculo: v };
    }).filter(function (x) { return !!x.responsavel; });
  };
  Q.vinculo = function (respId, alunoId) {
    var list = S.alunoResponsaveis || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].responsavel_id === respId && list[i].aluno_id === alunoId) return list[i];
    }
    return null;
  };
  Q.interacoesAluno = function (alunoId) {
    return (store.state.interacoes || []).filter(function (x) { return x.aluno_id === alunoId; }).sort(function (a, b) {
      var ka = a.data + 'T' + (a.hora || '00:00'), kb = b.data + 'T' + (b.hora || '00:00');
      if (ka !== kb) return ka < kb ? -1 : 1;
      return a.id < b.id ? -1 : 1;
    });
  };
  Q.naoLidosComunicados = function (alunoId, respId) {
    return Q.interacoesAluno(alunoId).filter(function (x) {
      if (x.origem !== 'escola' || x.tipo !== 'comunicado') return false;
      return !(x.lido_por || []).some(function (l) { return l.responsavel_id === respId; });
    }).length;
  };

  /* ---------- Controle de Acesso e Sessão do Perfil "Aluno" (via Responsável) ---------- */
  var auth = E.auth = {};
  auth.assinatura = function (resp, vinculo, aluno) {
    return resp.nome + ' — ' + vinculo.parentesco + ' de ' + aluno.nome;
  };
  auth.atual = function () {
    var ses = store.state && store.state.sessaoAluno;
    if (!ses || !ses.responsavel_id) return null;
    var resp = Q.responsavel(ses.responsavel_id);
    if (!resp) return null;
    var vinculados = Q.alunosDoResponsavel(resp.id);
    if (!vinculados.length) return null;
    var escolhido = null;
    for (var i = 0; i < vinculados.length; i++) {
      if (vinculados[i].aluno.id === ses.aluno_id) { escolhido = vinculados[i]; break; }
    }
    if (!escolhido) {
      escolhido = vinculados[0];
      ses.aluno_id = escolhido.aluno.id;
      store.save();
    }
    return {
      responsavel: resp,
      aluno: escolhido.aluno,
      vinculo: escolhido.vinculo,
      alunosVinculados: vinculados,
      assinatura: auth.assinatura(resp, escolhido.vinculo, escolhido.aluno)
    };
  };
  auth.login = function (identificador, pin, alunoPreferido) {
    var resp = Q.responsavel(identificador) || Q.responsavelPorEmail(identificador);
    if (!resp) return { ok: false, erro: 'Responsável não encontrado. Confira o e-mail ou escolha um perfil abaixo.' };
    if (pin != null && String(pin).trim() !== '' && String(pin).trim() !== resp.pin) {
      store.logAcesso('Tentativa de login com PIN inválido', resp.email, false, resp.nome, 'Responsável', { responsavel_id: resp.id, negado: true });
      return { ok: false, erro: 'PIN incorreto. No protótipo, o PIN de demonstração é 1234.' };
    }
    var vinculados = Q.alunosDoResponsavel(resp.id);
    if (!vinculados.length) return { ok: false, erro: 'Nenhum aluno vinculado a este responsável.' };
    var alvo = vinculados[0];
    if (alunoPreferido) {
      for (var i = 0; i < vinculados.length; i++) {
        if (vinculados[i].aluno.id === alunoPreferido) { alvo = vinculados[i]; break; }
      }
    }
    store.state.sessaoAluno = {
      responsavel_id: resp.id,
      aluno_id: alvo.aluno.id,
      autenticado_em: S.HOJE + 'T' + U.agoraHora()
    };
    store.save();
    store.logAcesso(
      'Acessou sessão Aluno (login autenticado)',
      alvo.aluno.nome + ' (' + Q.turma(alvo.aluno.turma).nome + ')',
      false,
      resp.nome,
      'Responsável · ' + alvo.vinculo.parentesco,
      { responsavel_id: resp.id }
    );
    return { ok: true, sessao: auth.atual() };
  };
  auth.logout = function () {
    var cur = auth.atual();
    if (cur) {
      store.logAcesso('Encerrou sessão Aluno', cur.aluno.nome, false, cur.responsavel.nome, 'Responsável · ' + cur.vinculo.parentesco, { responsavel_id: cur.responsavel.id });
    }
    store.state.sessaoAluno = { responsavel_id: null, aluno_id: null, autenticado_em: null };
    store.save();
  };
  auth.selecionarAluno = function (alunoId) {
    var cur = auth.atual();
    if (!cur) return { ok: false, erro: 'Sessão não autenticada.' };
    var v = Q.vinculo(cur.responsavel.id, alunoId);
    var al = Q.aluno(alunoId);
    if (!v || !al) {
      store.logAcesso('Tentativa de acesso a aluno não vinculado — negado', alunoId, false, cur.responsavel.nome, 'Responsável', { responsavel_id: cur.responsavel.id, negado: true });
      return { ok: false, erro: 'Acesso negado: este aluno não está vinculado ao seu perfil de responsável.' };
    }
    store.state.sessaoAluno.aluno_id = alunoId;
    store.save();
    store.logAcesso(
      'Alternou visualização para aluno vinculado',
      al.nome + ' (' + Q.turma(al.turma).nome + ')',
      false,
      cur.responsavel.nome,
      'Responsável · ' + v.parentesco,
      { responsavel_id: cur.responsavel.id }
    );
    return { ok: true, sessao: auth.atual() };
  };
  auth.enviarInteracao = function (tipo, texto, extra) {
    extra = extra || {};
    var cur = auth.atual();
    if (!cur) return { ok: false, erro: 'Faça login como responsável para enviar.' };
    var limpo = String(texto || '').trim();
    if (!limpo) return { ok: false, erro: 'Escreva uma mensagem antes de enviar.' };
    var t = tipo === 'justificativa' ? 'justificativa' : 'mensagem';
    var hora = U.agoraHora();
    var item = {
      id: store.novoId(),
      aluno_id: cur.aluno.id,
      tipo: t,
      origem: 'responsavel',
      autora_id: null,
      autora_nome: null,
      responsavel_id: cur.responsavel.id,
      responsavel_nome: cur.responsavel.nome,
      parentesco: cur.vinculo.parentesco,
      titulo: t === 'justificativa' ? ('Justificativa de ausência · ' + U.dataBR(extra.data_ref || S.HOJE)) : null,
      texto: limpo,
      data_ref: t === 'justificativa' ? (extra.data_ref || S.HOJE) : null,
      data: S.HOJE,
      hora: hora,
      lido_por: []
    };
    store.state.interacoes = store.state.interacoes || [];
    store.state.interacoes.push(item);

    // Se for justificativa de falta de aluno do 4º B, atualiza automaticamente a chamada do dia
    if (t === 'justificativa' && cur.aluno.turma === '4B' && item.data_ref) {
      store.state.presencas = store.state.presencas || {};
      var dia = store.state.presencas[item.data_ref] || { salva: true, hora: hora, registros: {} };
      dia.registros = dia.registros || {};
      dia.registros[cur.aluno.id] = {
        s: 'J',
        obs: cur.responsavel.nome + ' (' + cur.vinculo.parentesco + '): ' + limpo.slice(0, 90)
      };
      store.state.presencas[item.data_ref] = dia;
    }

    store.save();
    store.logAcesso(
      t === 'justificativa' ? ('Enviou justificativa de falta (' + U.dataCurta(item.data_ref) + ')') : 'Enviou mensagem à escola',
      cur.aluno.nome + ' (' + Q.turma(cur.aluno.turma).nome + ')',
      false,
      cur.responsavel.nome,
      'Responsável · ' + cur.vinculo.parentesco,
      { responsavel_id: cur.responsavel.id }
    );
    return { ok: true, item: item };
  };
  auth.confirmarLeitura = function (interacaoId) {
    var cur = auth.atual();
    if (!cur) return { ok: false };
    var list = store.state.interacoes || [];
    var item = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === interacaoId && list[i].aluno_id === cur.aluno.id) { item = list[i]; break; }
    }
    if (!item) return { ok: false };
    item.lido_por = item.lido_por || [];
    var ja = item.lido_por.some(function (l) { return l.responsavel_id === cur.responsavel.id; });
    if (!ja) {
      var quando = S.HOJE + 'T' + U.agoraHora();
      item.lido_por.push({
        responsavel_id: cur.responsavel.id,
        nome: cur.responsavel.nome,
        parentesco: cur.vinculo.parentesco,
        quando: quando
      });
      store.save();
      store.logAcesso(
        'Confirmou leitura de comunicado ("' + (item.titulo || 'Aviso').slice(0, 36) + '")',
        cur.aluno.nome + ' (' + Q.turma(cur.aluno.turma).nome + ')',
        false,
        cur.responsavel.nome,
        'Responsável · ' + cur.vinculo.parentesco,
        { responsavel_id: cur.responsavel.id }
      );
    }
    return { ok: true, item: item };
  };
  auth.enviarDaEscola = function (alunoId, tipo, titulo, texto, autoraId) {
    var al = Q.aluno(alunoId);
    var limpo = String(texto || '').trim();
    if (!al || !limpo) return { ok: false };
    var prof = Q.prof(autoraId || 'helena');
    var item = {
      id: store.novoId(),
      aluno_id: alunoId,
      tipo: tipo === 'comunicado' ? 'comunicado' : 'mensagem',
      origem: 'escola',
      autora_id: autoraId || 'helena',
      autora_nome: prof.nome,
      responsavel_id: null,
      responsavel_nome: null,
      parentesco: null,
      titulo: titulo ? String(titulo).trim() : null,
      texto: limpo,
      data: S.HOJE,
      hora: U.agoraHora(),
      lido_por: []
    };
    store.state.interacoes = store.state.interacoes || [];
    store.state.interacoes.push(item);
    store.save();
    store.logAcesso(
      tipo === 'comunicado' ? 'Enviou comunicado à família' : 'Respondeu mensagem da família',
      al.nome + ' (' + Q.turma(al.turma).nome + ')',
      false,
      prof.nome,
      'Professora'
    );
    return { ok: true, item: item };
  };

  /* ---------- Mural / Feed de Postagens: Consultas RBAC e Publicação ---------- */
  E.mediaCache = {}; // Blob URLs em memória para anexos grandes (vídeos/fotos) sem estourar cota do localStorage

  Q.anexosDoPost = function (postId) {
    return (store.state.postAttachments || []).filter(function (a) { return a.post_id === postId; }).map(function (a) {
      var url = E.mediaCache[a.id] || a.url || '';
      return {
        id: a.id, post_id: a.post_id, media_type: a.media_type,
        file_name: a.file_name, mime_type: a.mime_type, file_size: a.file_size,
        caption: a.caption || '', url: url, ephemeral: !!(E.mediaCache[a.id] && !a.url)
      };
    });
  };

  /* Filtragem estrita de visibilidade por perfil (garante isolamento entre famílias):
     - responsavel: exige vínculo N:N válido; vê apenas ALL ou STUDENT_SPECIFIC do aluno ativo.
     - professora / gestao: vê ALL e STUDENT_SPECIFIC (filtros opcionais por escopo/aluno/mídia). */
  Q.postsVisiveis = function (viewer, filtros) {
    viewer = viewer || {};
    filtros = filtros || {};
    var lista = (store.state.posts || []).slice();

    if (viewer.role === 'responsavel') {
      if (!viewer.responsavel_id || !viewer.aluno_id || !Q.vinculo(viewer.responsavel_id, viewer.aluno_id)) {
        return [];
      }
      lista = lista.filter(function (p) {
        if (p.visibility_scope === 'ALL') return true;
        return p.visibility_scope === 'STUDENT_SPECIFIC' && p.target_student_id === viewer.aluno_id;
      });
    } else if (viewer.role !== 'professora' && viewer.role !== 'gestao') {
      return [];
    }

    if (filtros.scope && filtros.scope !== 'todos') {
      lista = lista.filter(function (p) { return p.visibility_scope === filtros.scope; });
    }
    if (filtros.studentId && filtros.studentId !== 'todos') {
      lista = lista.filter(function (p) { return p.target_student_id === filtros.studentId; });
    }
    if (filtros.media && filtros.media !== 'todos') {
      lista = lista.filter(function (p) {
        return Q.anexosDoPost(p.id).some(function (a) { return a.media_type === filtros.media; });
      });
    }

    return lista.sort(function (a, b) {
      if (a.criado_em !== b.criado_em) return a.criado_em < b.criado_em ? 1 : -1;
      return a.id < b.id ? 1 : -1;
    });
  };

  var postsSvc = E.posts = {};
  postsSvc.criar = function (opts) {
    opts = opts || {};
    var texto = String(opts.texto || '').trim();
    var anexos = Array.isArray(opts.anexos) ? opts.anexos : [];
    if (!texto && !anexos.length) {
      return { ok: false, erro: 'Escreva um texto ou adicione ao menos um anexo antes de publicar.' };
    }

    var role = opts.role;
    var authorId, authorName, authorParentesco = null, scope, targetStudentId = null, turmaId = '4B';

    if (role === 'responsavel') {
      var ses = auth.atual();
      if (!ses) return { ok: false, erro: 'Faça login como responsável para publicar no mural.' };
      if (!Q.vinculo(ses.responsavel.id, ses.aluno.id)) {
        store.logAcesso('Tentativa de postagem sem vínculo N:N — negado', ses.aluno.id, false, ses.responsavel.nome, 'Responsável', { responsavel_id: ses.responsavel.id, negado: true });
        return { ok: false, erro: 'Acesso negado: vínculo com o aluno inválido.' };
      }
      // Regra de negócio 4: responsável nunca define escopo público; força STUDENT_SPECIFIC para o aluno ativo
      authorId = ses.responsavel.id;
      authorName = ses.responsavel.nome;
      authorParentesco = ses.vinculo.parentesco;
      scope = 'STUDENT_SPECIFIC';
      targetStudentId = ses.aluno.id;
      turmaId = ses.aluno.turma;
    } else if (role === 'professora' || role === 'gestao') {
      scope = opts.visibility_scope === 'STUDENT_SPECIFIC' ? 'STUDENT_SPECIFIC' : 'ALL';
      if (scope === 'STUDENT_SPECIFIC') {
        var al = Q.aluno(opts.target_student_id);
        if (!al) return { ok: false, erro: 'Selecione um aluno específico para este post privado.' };
        targetStudentId = al.id;
        turmaId = al.turma;
      } else {
        targetStudentId = null;
        turmaId = role === 'gestao' ? 'escola' : '4B';
      }
      authorId = role === 'gestao' ? 'marta' : 'helena';
      authorName = role === 'gestao' ? 'Marta Azevedo' : 'Prof.ª Helena Duarte';
    } else {
      return { ok: false, erro: 'Perfil sem permissão para publicar.' };
    }

    var postId = store.novoId();
    var post = {
      id: postId,
      author_id: authorId,
      author_name: authorName,
      author_role: role,
      author_parentesco: authorParentesco,
      visibility_scope: scope,
      target_student_id: targetStudentId,
      turma_id: turmaId,
      texto: texto,
      criado_em: S.HOJE + 'T' + U.agoraHora()
    };

    store.state.posts = store.state.posts || [];
    store.state.postAttachments = store.state.postAttachments || [];
    store.state.posts.unshift(post);

    anexos.forEach(function (a) {
      var attId = store.novoId();
      var persistUrl = '';
      if (a.dataUrl && a.dataUrl.length <= 260000) {
        persistUrl = a.dataUrl;
      }
      if (a.blobUrl) {
        E.mediaCache[attId] = a.blobUrl;
      } else if (a.dataUrl && !persistUrl) {
        E.mediaCache[attId] = a.dataUrl;
      }
      store.state.postAttachments.push({
        id: attId,
        post_id: postId,
        media_type: a.media_type,
        file_name: a.file_name,
        mime_type: a.mime_type || 'application/octet-stream',
        file_size: a.file_size || 0,
        caption: a.caption || '',
        url: persistUrl
      });
    });

    store.save();

    var alvoAl = targetStudentId ? Q.aluno(targetStudentId) : null;
    var alvoTxt = scope === 'ALL'
      ? (turmaId === 'escola' ? 'Mural · Toda a escola' : 'Mural · Turma 4º ano B')
      : (alvoAl ? alvoAl.nome + ' (' + Q.turma(alvoAl.turma).nome + ')' : targetStudentId);
    var acaoTxt = 'Publicou no mural (' + (scope === 'ALL' ? 'Público' : 'Privado do aluno') + (anexos.length ? ' · ' + U.plural(anexos.length, 'anexo', 'anexos') : '') + ')';
    var perfilLog = role === 'responsavel' ? ('Responsável · ' + authorParentesco) : (role === 'gestao' ? 'Direção' : 'Professora');
    store.logAcesso(acaoTxt, alvoTxt, false, authorName, perfilLog, role === 'responsavel' ? { responsavel_id: authorId } : null);

    return { ok: true, post: post };
  };
})();
