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
    feed: '<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M7.5 8.5h9M7.5 12.5h9M7.5 16h5.5"/>',
    grade: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5.5c0 1.4 2.7 3 6 3s6-1.6 6-3V11"/><path d="M22 9v6"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'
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
      gradeConfig: U.clone(S.gradeConfig),
      subjects: U.clone(S.subjects),
      grades: U.clone(S.grades),
      gradeViews: U.clone(S.gradeViews),
      riscoConfig: U.clone(S.riscoConfig || {}),
      riscoAcoes: U.clone(S.riscoAcoes || []),
      riscoSilenciados: U.clone(S.riscoSilenciados || {}),
      turmaAtiva: '4B',
      sessao: null,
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
          if (!s.gradeConfig) s.gradeConfig = U.clone(S.gradeConfig);
          if (!s.subjects) s.subjects = U.clone(S.subjects);
          if (!s.grades) s.grades = U.clone(S.grades);
          if (!s.gradeViews) s.gradeViews = U.clone(S.gradeViews);
          if (!s.riscoConfig) s.riscoConfig = U.clone(S.riscoConfig || {});
          if (!s.riscoAcoes) s.riscoAcoes = U.clone(S.riscoAcoes || []);
          if (!s.riscoSilenciados) s.riscoSilenciados = U.clone(S.riscoSilenciados || {});
          if (!s.turmaAtiva) s.turmaAtiva = '4B';
          if (typeof s.sessao === 'undefined') s.sessao = null;
          if (!s.sessaoAluno) s.sessaoAluno = { responsavel_id: null, aluno_id: null, autenticado_em: null };
          /* Migração automática de fechamentos legados (formato plano por aluno) para mapa composto por bimestre */
          if (!s.fechamentos || typeof s.fechamentos !== 'object') {
            s.fechamentos = U.clone(S.fechamentos);
          } else {
            Object.keys(s.fechamentos).forEach(function (alId) {
              var cur = s.fechamentos[alId];
              if (cur && typeof cur.status === 'string') {
                var baseSeed = S.fechamentos && S.fechamentos[alId] ? U.clone(S.fechamentos[alId]) : {};
                cur.bimestre = '4';
                cur.status_code = cur.status === 'concluido' ? 'PUBLISHED' : (cur.status === 'revisao' ? 'DRAFT' : 'PENDING');
                if (typeof cur.observacoes !== 'string') cur.observacoes = '';
                if (!cur.updated_by && cur.publicado_por) cur.updated_by = cur.publicado_por;
                baseSeed['4'] = cur;
                s.fechamentos[alId] = baseSeed;
              }
            });
          }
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

  /* Contexto global da turma ativa (controlado pelo cabeçalho superior) */
  E.turmaAtiva = {
    get: function (role) {
      if (role === 'professora' || role === 'prof') {
        var ses = E.auth && E.auth.sessao ? E.auth.sessao() : null;
        if (ses && ses.role === 'prof' && ses.user && ses.user.turma) return ses.user.turma;
        return '4B';
      }
      return (store.state && store.state.turmaAtiva) || '4B';
    },
    set: function (turmaId) {
      if (turmaId !== '4B' && turmaId !== '4A') return;
      if (!store.state) return;
      store.state.turmaAtiva = turmaId;
      store.save();
    }
  };
  store.reset = function () {
    if (E.auth && E.auth._limparMemoria) E.auth._limparMemoria();
    store.state = novoEstado();
    store.save();
  };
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
  Q.fechamento = function (id, bim) {
    return E.fechamento ? E.fechamento.get(id, bim) : { status: 'pendente', status_code: 'PENDING', bimestre: bim || '4', ciencia_por: [] };
  };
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

  /* ---------- Controle de Acesso Unificado (AuthContext · Professor, Aluno/Responsável, Gestão) ---------- */
  var ROLE_INFO = {
    prof:   { id: 'prof',   label: 'Professor',  home: '#/turma' },
    aluno:  { id: 'aluno',  label: 'Aluno',      home: '#/portal' },
    gestao: { id: 'gestao', label: 'Gestão',     home: '#/gestao' }
  };

  function buscarUsuarioPorCred(ident) {
    var q = String(ident || '').trim().toLowerCase();
    if (!q) return null;
    var users = S.usuarios || [];
    for (var i = 0; i < users.length; i++) {
      var u = users[i];
      if (u.id.toLowerCase() === q || (u.usuario && u.usuario.toLowerCase() === q) || u.email.toLowerCase() === q) {
        return { role: u.role, conta: u };
      }
    }
    var resps = S.responsaveis || [];
    for (var j = 0; j < resps.length; j++) {
      var r = resps[j];
      if (r.id.toLowerCase() === q || r.email.toLowerCase() === q || r.nome.toLowerCase() === q) {
        return { role: 'aluno', conta: r };
      }
    }
    return null;
  }

  var auth = E.auth = { ROLE_INFO: ROLE_INFO };
  var memSessao = null; // sessão em memória quando "Lembrar acesso" não está marcado

  auth._limparMemoria = function () { memSessao = null; };

  function rawSessao() {
    if (memSessao) return memSessao;
    if (store.state && store.state.sessao && store.state.sessao.role) return store.state.sessao;
    return null;
  }

  function gravarSessao(raw, lembrar) {
    memSessao = raw ? U.clone(raw) : null;
    if (!store.state) return;
    if (raw && lembrar) {
      store.state.sessao = U.clone(raw);
    } else {
      store.state.sessao = null;
    }
    if (raw && raw.role === 'aluno' && raw.responsavel_id) {
      store.state.sessaoAluno = {
        responsavel_id: raw.responsavel_id,
        aluno_id: raw.aluno_id || null,
        autenticado_em: raw.autenticado_em
      };
    } else {
      store.state.sessaoAluno = { responsavel_id: null, aluno_id: null, autenticado_em: null };
    }
    store.save();
  }

  auth.homePorRole = function (role) {
    return (ROLE_INFO[role] && ROLE_INFO[role].home) || '#/login';
  };

  auth.assinatura = function (resp, vinculo, aluno) {
    return resp.nome + ' — ' + vinculo.parentesco + ' de ' + aluno.nome;
  };

  auth.sessao = function () {
    var raw = rawSessao();
    if (!raw || !ROLE_INFO[raw.role]) return null;
    if (raw.role === 'prof' || raw.role === 'gestao') {
      var users = S.usuarios || [];
      var u = null;
      for (var i = 0; i < users.length; i++) { if (users[i].id === raw.user_id) { u = users[i]; break; } }
      if (!u || !u.ativo || u.role !== raw.role) return null;
      return {
        autenticado: true,
        role: u.role,
        roleLabel: ROLE_INFO[u.role].label,
        user: { id: u.id, nome: u.nome, email: u.email, cargo: u.cargo, turma: u.turma },
        responsavel: null,
        aluno: null,
        vinculo: null,
        alunosVinculados: [],
        pendenteSelecaoAluno: false,
        lembrar: !!raw.lembrar,
        autenticado_em: raw.autenticado_em
      };
    }
    if (raw.role === 'aluno') {
      var resp = Q.responsavel(raw.responsavel_id);
      if (!resp || !resp.ativo) return null;
      var vinculados = Q.alunosDoResponsavel(resp.id);
      if (!vinculados.length) return null;
      var escolhido = null;
      if (!raw.pendenteSelecaoAluno && raw.aluno_id) {
        for (var j = 0; j < vinculados.length; j++) {
          if (vinculados[j].aluno.id === raw.aluno_id) { escolhido = vinculados[j]; break; }
        }
      }
      var pendente = !!raw.pendenteSelecaoAluno || !escolhido;
      return {
        autenticado: true,
        role: 'aluno',
        roleLabel: 'Aluno (Responsável)',
        user: { id: resp.id, nome: resp.nome, email: resp.email, cargo: escolhido ? ('Responsável · ' + escolhido.vinculo.parentesco) : 'Responsável legal', turma: escolhido ? escolhido.aluno.turma : null },
        responsavel: resp,
        aluno: escolhido ? escolhido.aluno : null,
        vinculo: escolhido ? escolhido.vinculo : null,
        alunosVinculados: vinculados,
        assinatura: escolhido ? auth.assinatura(resp, escolhido.vinculo, escolhido.aluno) : null,
        pendenteSelecaoAluno: pendente,
        lembrar: !!raw.lembrar,
        autenticado_em: raw.autenticado_em
      };
    }
    return null;
  };

  /* Compatibilidade com módulos da sessão Aluno: só retorna sessão ativa quando role === 'aluno' e aluno já selecionado */
  auth.atual = function () {
    var s = auth.sessao();
    if (!s || s.role !== 'aluno' || s.pendenteSelecaoAluno || !s.aluno) return null;
    return {
      responsavel: s.responsavel,
      aluno: s.aluno,
      vinculo: s.vinculo,
      alunosVinculados: s.alunosVinculados,
      assinatura: s.assinatura
    };
  };

  auth.autenticar = function (opts) {
    opts = opts || {};
    var role = opts.role;
    var ident = String(opts.identificador || '').trim();
    var senha = String(opts.senha == null ? '' : opts.senha).trim();
    var lembrar = !!opts.lembrar;
    var modoDemo = !!opts.demo;
    var alunoPreferido = opts.alunoPreferido || null;

    if (!ROLE_INFO[role]) return { ok: false, erro: 'Selecione um perfil de acesso válido.' };
    if (!ident) return { ok: false, erro: 'Informe seu e-mail ou usuário para continuar.' };
    if (!modoDemo && !senha) return { ok: false, erro: 'Informe sua senha ou PIN de acesso.' };

    var achado = buscarUsuarioPorCred(ident);
    if (!achado) {
      store.logAcesso('Tentativa de login com usuário inexistente', ident, false, 'Visitante', ROLE_INFO[role].label, { negado: true });
      return { ok: false, erro: 'Credenciais não encontradas. Verifique o e-mail/usuário informado ou utilize o acesso de demonstração.' };
    }

    // Validação estrita de perfil (RBAC)
    if (achado.role !== role) {
      store.logAcesso(
        'Tentativa de login em perfil incompatível — negado',
        achado.conta.email + ' (tentou ' + ROLE_INFO[role].label + ', pertence a ' + ROLE_INFO[achado.role].label + ')',
        false,
        achado.conta.nome,
        ROLE_INFO[role].label,
        { negado: true }
      );
      return {
        ok: false,
        erro: 'Esta conta pertence ao perfil ' + ROLE_INFO[achado.role].label + '. Selecione "' + ROLE_INFO[achado.role].label + '" acima para entrar.'
      };
    }

    var conta = achado.conta;
    if (!modoDemo && senha !== conta.pin) {
      store.logAcesso(
        'Tentativa de login com senha incorreta',
        conta.email,
        false,
        conta.nome,
        ROLE_INFO[role].label,
        role === 'aluno' ? { responsavel_id: conta.id, negado: true } : { negado: true }
      );
      return { ok: false, erro: 'Senha incorreta. Para demonstração, utilize 1234.' };
    }

    var agora = S.HOJE + 'T' + U.agoraHora();

    if (role === 'prof' || role === 'gestao') {
      gravarSessao({
        role: role,
        user_id: conta.id,
        lembrar: lembrar,
        autenticado_em: agora
      }, lembrar);
      if (role === 'prof' && conta.turma && E.turmaAtiva) E.turmaAtiva.set(conta.turma);
      store.logAcesso('Login autenticado (' + ROLE_INFO[role].label + ')', conta.cargo || ROLE_INFO[role].label, false, conta.nome, ROLE_INFO[role].label);
      return { ok: true, redirect: ROLE_INFO[role].home, sessao: auth.sessao() };
    }

    // Perfil Aluno (Responsáveis)
    var vinculados = Q.alunosDoResponsavel(conta.id);
    if (!vinculados.length) return { ok: false, erro: 'Nenhum aluno vinculado a este responsável.' };

    var escolhido = null;
    if (alunoPreferido) {
      for (var i = 0; i < vinculados.length; i++) {
        if (vinculados[i].aluno.id === alunoPreferido) { escolhido = vinculados[i]; break; }
      }
      if (!escolhido) {
        return { ok: false, erro: 'O aluno informado não está vinculado a este responsável.' };
      }
    } else if (vinculados.length === 1) {
      escolhido = vinculados[0];
    }

    var precisaEscolher = !escolhido && vinculados.length > 1;
    gravarSessao({
      role: 'aluno',
      responsavel_id: conta.id,
      aluno_id: escolhido ? escolhido.aluno.id : null,
      pendenteSelecaoAluno: precisaEscolher,
      lembrar: lembrar,
      autenticado_em: agora
    }, lembrar);

    if (precisaEscolher) {
      store.logAcesso(
        'Login autenticado — aguardando seleção de aluno vinculado',
        vinculados.length + ' alunos vinculados',
        false,
        conta.nome,
        'Responsável',
        { responsavel_id: conta.id }
      );
      return { ok: true, precisaEscolherAluno: true, redirect: '#/login', sessao: auth.sessao() };
    }

    store.logAcesso(
      'Acessou sessão Aluno (login autenticado)',
      escolhido.aluno.nome + ' (' + Q.turma(escolhido.aluno.turma).nome + ')',
      false,
      conta.nome,
      'Responsável · ' + escolhido.vinculo.parentesco,
      { responsavel_id: conta.id }
    );
    return { ok: true, precisaEscolherAluno: false, redirect: '#/portal', sessao: auth.sessao() };
  };

  auth.autenticarDemo = function (role, userId, lembrar) {
    return auth.autenticar({ role: role, identificador: userId, demo: true, lembrar: !!lembrar });
  };

  auth.confirmarAlunoLogin = function (alunoId) {
    var raw = rawSessao();
    if (!raw || raw.role !== 'aluno' || !raw.responsavel_id) {
      return { ok: false, erro: 'Sessão de responsável não autenticada.' };
    }
    var resp = Q.responsavel(raw.responsavel_id);
    var v = Q.vinculo(raw.responsavel_id, alunoId);
    var al = Q.aluno(alunoId);
    if (!resp || !v || !al) {
      store.logAcesso('Tentativa de selecionar aluno não vinculado — negado', String(alunoId || ''), false, resp ? resp.nome : 'Responsável', 'Responsável', { responsavel_id: raw.responsavel_id, negado: true });
      return { ok: false, erro: 'Acesso negado: este aluno não está vinculado ao seu perfil.' };
    }
    gravarSessao({
      role: 'aluno',
      responsavel_id: resp.id,
      aluno_id: al.id,
      pendenteSelecaoAluno: false,
      lembrar: !!raw.lembrar,
      autenticado_em: raw.autenticado_em || (S.HOJE + 'T' + U.agoraHora())
    }, !!raw.lembrar);
    store.logAcesso(
      'Selecionou aluno vinculado após login',
      al.nome + ' (' + Q.turma(al.turma).nome + ')',
      false,
      resp.nome,
      'Responsável · ' + v.parentesco,
      { responsavel_id: resp.id }
    );
    return { ok: true, redirect: '#/portal', sessao: auth.sessao() };
  };

  /* Compatibilidade direta para chamadas legadas de login de responsável */
  auth.login = function (identificador, pin, alunoPreferido) {
    return auth.autenticar({
      role: 'aluno',
      identificador: identificador,
      senha: pin == null || String(pin).trim() === '' ? '1234' : pin,
      alunoPreferido: alunoPreferido || null,
      lembrar: false
    });
  };

  auth.sair = function () {
    var s = auth.sessao();
    if (s) {
      if (s.role === 'aluno' && s.responsavel) {
        store.logAcesso('Encerrou sessão Aluno', s.aluno ? s.aluno.nome : 'Seleção de aluno', false, s.responsavel.nome, s.vinculo ? ('Responsável · ' + s.vinculo.parentesco) : 'Responsável', { responsavel_id: s.responsavel.id });
      } else if (s.user) {
        store.logAcesso('Encerrou sessão (' + s.roleLabel + ')', s.user.cargo || s.roleLabel, false, s.user.nome, s.roleLabel);
      }
    }
    gravarSessao(null, false);
  };
  auth.logout = auth.sair;

  auth.selecionarAluno = function (alunoId) {
    var cur = auth.atual();
    if (!cur) return { ok: false, erro: 'Sessão não autenticada.' };
    var v = Q.vinculo(cur.responsavel.id, alunoId);
    var al = Q.aluno(alunoId);
    if (!v || !al) {
      store.logAcesso('Tentativa de acesso a aluno não vinculado — negado', alunoId, false, cur.responsavel.nome, 'Responsável', { responsavel_id: cur.responsavel.id, negado: true });
      return { ok: false, erro: 'Acesso negado: este aluno não está vinculado ao seu perfil de responsável.' };
    }
    var raw = rawSessao() || {};
    gravarSessao({
      role: 'aluno',
      responsavel_id: cur.responsavel.id,
      aluno_id: alunoId,
      pendenteSelecaoAluno: false,
      lembrar: !!raw.lembrar,
      autenticado_em: raw.autenticado_em || (S.HOJE + 'T' + U.agoraHora())
    }, !!raw.lembrar);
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

    if (filtros.turmaId && filtros.turmaId !== 'todas') {
      lista = lista.filter(function (p) {
        if (p.visibility_scope === 'ALL') {
          return p.turma_id === filtros.turmaId || p.turma_id === 'escola';
        }
        if (p.target_student_id) {
          var alAlvo = Q.aluno(p.target_student_id);
          if (alAlvo) return alAlvo.turma === filtros.turmaId;
        }
        return p.turma_id === filtros.turmaId;
      });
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
      var sesEsc = auth.sessao ? auth.sessao() : null;
      var turmaProf = opts.turma_id || (E.turmaAtiva ? E.turmaAtiva.get('professora') : '4B');
      scope = opts.visibility_scope === 'STUDENT_SPECIFIC' ? 'STUDENT_SPECIFIC' : 'ALL';
      if (scope === 'STUDENT_SPECIFIC') {
        var al = Q.aluno(opts.target_student_id);
        if (!al) return { ok: false, erro: 'Selecione um aluno específico para este post privado.' };
        targetStudentId = al.id;
        turmaId = al.turma;
      } else {
        targetStudentId = null;
        turmaId = role === 'gestao' ? 'escola' : turmaProf;
      }
      authorId = role === 'gestao' ? 'marta' : (sesEsc && sesEsc.role === 'prof' && sesEsc.user ? sesEsc.user.id : 'helena');
      authorName = role === 'gestao' ? 'Marta Azevedo' : (sesEsc && sesEsc.role === 'prof' && sesEsc.user ? sesEsc.user.nome : 'Prof.ª Helena Duarte');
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

  /* ---------- Fechamento por Bimestre (chave composta aluno_id + bimestre + RBAC + Ciência Auditada) ---------- */
  var fechSvc = E.fechamento = {};

  fechSvc.BIMESTRE_ATUAL = '4';
  fechSvc.PERIODOS = [
    { id: '1', nome: '1º Bimestre', curto: '1º Bim', ini: '2026-02-02', fim: '2026-04-17', prazo: '17/04/2026', ordem: 1 },
    { id: '2', nome: '2º Bimestre', curto: '2º Bim', ini: '2026-04-20', fim: '2026-06-30', prazo: '30/06/2026', ordem: 2 },
    { id: '3', nome: '3º Bimestre', curto: '3º Bim', ini: '2026-08-03', fim: '2026-09-30', prazo: '30/09/2026', ordem: 3 },
    { id: '4', nome: '4º Bimestre', curto: '4º Bim', ini: '2026-10-01', fim: '2026-12-18', prazo: '18/12/2026', ordem: 4 },
    { id: 'FINAL', nome: 'Fechamento Final / Anual', curto: 'Final', ini: '2026-02-02', fim: '2026-12-18', prazo: '22/12/2026', ordem: 5, anual: true }
  ];

  fechSvc.normalizarBim = function (bim) {
    if (bim === null || typeof bim === 'undefined' || bim === '') return fechSvc.BIMESTRE_ATUAL;
    var s = String(bim).trim().toUpperCase();
    if (s === '1' || s === '2' || s === '3' || s === '4' || s === 'FINAL') return s;
    return fechSvc.BIMESTRE_ATUAL;
  };

  fechSvc.periodoInfo = function (bim) {
    var id = fechSvc.normalizarBim(bim);
    for (var i = 0; i < fechSvc.PERIODOS.length; i++) {
      if (fechSvc.PERIODOS[i].id === id) return fechSvc.PERIODOS[i];
    }
    return fechSvc.PERIODOS[3];
  };

  function statusParaCodigo(st) {
    if (st === 'concluido') return 'PUBLISHED';
    if (st === 'revisao') return 'DRAFT';
    return 'PENDING';
  }

  function novoRegistroFechamento(alunoId, bim) {
    return {
      aluno_id: alunoId,
      bimestre: bim,
      status: 'pendente',
      status_code: 'PENDING',
      data: null,
      sintese: null,
      observacoes: '',
      devolutiva: null,
      updated_by: null,
      updated_role: null,
      atualizado_em: null,
      publicado_por: null,
      publicado_role: null,
      ciencia_por: []
    };
  }

  function normalizarRegistro(raw, alunoId, bim) {
    if (!raw || typeof raw !== 'object') return novoRegistroFechamento(alunoId, bim);
    if (!raw.aluno_id) raw.aluno_id = alunoId;
    raw.bimestre = bim;
    if (!raw.status) raw.status = 'pendente';
    raw.status_code = statusParaCodigo(raw.status);
    if (typeof raw.observacoes !== 'string') raw.observacoes = '';
    if (!Array.isArray(raw.ciencia_por)) raw.ciencia_por = [];
    if (!raw.updated_by && raw.atualizado_por) raw.updated_by = raw.atualizado_por;
    if (!raw.updated_by && raw.publicado_por) raw.updated_by = raw.publicado_por;
    if (!raw.updated_role && raw.publicado_role) raw.updated_role = raw.publicado_role;
    return raw;
  }

  function garantirMapaAluno(alunoId) {
    store.state.fechamentos = store.state.fechamentos || {};
    var cur = store.state.fechamentos[alunoId];
    if (!cur || typeof cur !== 'object' || typeof cur.status === 'string') {
      var mapa = {};
      if (cur && typeof cur.status === 'string') {
        mapa[fechSvc.BIMESTRE_ATUAL] = cur;
      }
      store.state.fechamentos[alunoId] = mapa;
    }
    return store.state.fechamentos[alunoId];
  }

  function garantirFechamento(alunoId, bimestre) {
    var bim = fechSvc.normalizarBim(bimestre);
    var mapa = garantirMapaAluno(alunoId);
    if (!mapa[bim]) {
      mapa[bim] = novoRegistroFechamento(alunoId, bim);
    }
    return normalizarRegistro(mapa[bim], alunoId, bim);
  }

  fechSvc.get = function (alunoId, bimestre) {
    var bim = fechSvc.normalizarBim(bimestre);
    var mapa = (store.state.fechamentos || {})[alunoId];
    if (!mapa || typeof mapa !== 'object') return novoRegistroFechamento(alunoId, bim);
    if (typeof mapa.status === 'string') {
      return bim === fechSvc.BIMESTRE_ATUAL
        ? normalizarRegistro(mapa, alunoId, bim)
        : novoRegistroFechamento(alunoId, bim);
    }
    var raw = mapa[bim];
    if (!raw) return novoRegistroFechamento(alunoId, bim);
    return normalizarRegistro(raw, alunoId, bim);
  };

  fechSvc.todos = function (alunoId) {
    return fechSvc.PERIODOS.map(function (per) {
      return { periodo: per, fechamento: fechSvc.get(alunoId, per.id) };
    });
  };

  fechSvc.pendentesCiencia = function (alunoId, respId) {
    if (!alunoId || !respId) return [];
    return fechSvc.PERIODOS.filter(function (per) {
      var f = fechSvc.get(alunoId, per.id);
      if (f.status !== 'concluido') return false;
      return !(f.ciencia_por || []).some(function (c) { return c.responsavel_id === respId; });
    });
  };

  fechSvc.sinteseSugerida = function (alunoId, bimestre) {
    var bim = fechSvc.normalizarBim(bimestre);
    var al = Q.aluno(alunoId);
    var nome = al ? U.primeiro(al.nome) : 'o estudante';
    if (bim === '4') return E.sintese ? E.sintese.sugerir(alunoId) : '';
    if (bim === 'FINAL') {
      var bol = E.notas && al ? E.notas.boletimAluno(alunoId) : null;
      var mg = bol && bol.mediaGeral !== null ? ('Média anual consolidada: ' + bol.mediaGeral.toFixed(1).replace('.', ',') + '.') : '';
      return 'Consolidação anual de ' + nome + ' ao longo dos 4 bimestres de 2026. ' + mg + ' Evolução contínua nas competências de Língua Portuguesa, Matemática e participação em turma, pronta para transição ao próximo ano letivo.';
    }
    var info = fechSvc.periodoInfo(bim);
    return 'Parecer pedagógico do ' + info.nome + ' de ' + nome + ': acompanhou as atividades propostas no período com participação consistente em sala, avanços nas habilidades previstas e boa integração com a turma.';
  };

  fechSvc.devolutivaSugerida = function (alunoId, bimestre) {
    var bim = fechSvc.normalizarBim(bimestre);
    var al = Q.aluno(alunoId);
    var nome = al ? U.primeiro(al.nome) : 'o estudante';
    var respNome = al ? al.resp : 'Família';
    if (bim === '4') return E.sintese ? E.sintese.devolutiva(alunoId) : '';
    var info = fechSvc.periodoInfo(bim);
    if (bim === 'FINAL') {
      return 'Olá, ' + respNome + ',\n\nCompartilhamos o fechamento anual de ' + nome + ' em 2026. Agradecemos a parceria da família ao longo dos quatro bimestres e parabenizamos ' + nome + ' pela dedicação e conquistas deste ano.\n\nCom carinho,\nEquipe pedagógica · e-DUC';
    }
    return 'Olá, ' + respNome + ',\n\nCompartilhamos a devolutiva do ' + info.nome + ' de ' + nome + '. Seguimos acompanhando seu percurso de aprendizagem de perto e permanecemos à disposição para conversar com a família sempre que precisarem.\n\nUm abraço,\nEquipe pedagógica · e-DUC';
  };

  function validarEditorFechamento(actor, alunoId, bimInfo) {
    var role = actor && actor.role;
    if (role !== 'professora' && role !== 'gestao') {
      var ses = auth.atual();
      store.logAcesso(
        'Tentativa de editar/publicar fechamento (' + (bimInfo ? bimInfo.nome : 'período') + ') sem permissão — negado',
        alunoId,
        false,
        ses ? ses.responsavel.nome : 'Usuário sem permissão',
        ses ? ('Responsável · ' + ses.vinculo.parentesco) : 'Desconhecido',
        ses ? { responsavel_id: ses.responsavel.id, negado: true } : { negado: true }
      );
      return { ok: false, erro: 'Acesso negado: apenas Professora e Gestão podem editar ou publicar o fechamento.' };
    }
    var al = Q.aluno(alunoId);
    if (!al) return { ok: false, erro: 'Aluno não encontrado.' };
    var sesGeral = E.auth && E.auth.sessao ? E.auth.sessao() : null;
    var nomeAtor = (actor && actor.nome)
      || (sesGeral && sesGeral.user && sesGeral.user.nome)
      || (role === 'gestao' ? 'Marta Azevedo' : 'Prof.ª Helena Duarte');
    return {
      ok: true,
      aluno: al,
      nome: nomeAtor,
      perfil: role === 'gestao' ? 'Direção' : 'Professora',
      role: role
    };
  }

  fechSvc.salvarRascunho = function (alunoId, bimestre, payload, actor) {
    /* Compatibilidade caso chamador antigo passe (alunoId, payload, actor) */
    if (bimestre && typeof bimestre === 'object') {
      actor = payload;
      payload = bimestre;
      bimestre = fechSvc.BIMESTRE_ATUAL;
    }
    var bim = fechSvc.normalizarBim(bimestre);
    var info = fechSvc.periodoInfo(bim);
    var check = validarEditorFechamento(actor, alunoId, info);
    if (!check.ok) return check;
    payload = payload || {};
    var f = garantirFechamento(alunoId, bim);
    if (typeof payload.sintese === 'string') {
      f.sintese = payload.sintese === fechSvc.sinteseSugerida(alunoId, bim) ? null : payload.sintese;
    }
    if (typeof payload.observacoes === 'string') {
      f.observacoes = payload.observacoes;
    }
    if (typeof payload.devolutiva === 'string') {
      f.devolutiva = payload.devolutiva === fechSvc.devolutivaSugerida(alunoId, bim) ? null : payload.devolutiva;
    }
    if (f.status !== 'concluido') {
      f.status = 'revisao';
      f.status_code = 'DRAFT';
    }
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_por = check.nome;
    store.save();
    return { ok: true, fechamento: f, bimestre: bim };
  };

  fechSvc.publicar = function (alunoId, bimestre, payload, actor) {
    if (bimestre && typeof bimestre === 'object') {
      actor = payload;
      payload = bimestre;
      bimestre = fechSvc.BIMESTRE_ATUAL;
    }
    var bim = fechSvc.normalizarBim(bimestre);
    var info = fechSvc.periodoInfo(bim);
    var check = validarEditorFechamento(actor, alunoId, info);
    if (!check.ok) return check;
    payload = payload || {};
    var f = garantirFechamento(alunoId, bim);
    if (typeof payload.sintese === 'string') {
      f.sintese = payload.sintese === fechSvc.sinteseSugerida(alunoId, bim) ? null : payload.sintese;
    }
    if (typeof payload.observacoes === 'string') {
      f.observacoes = payload.observacoes;
    }
    if (typeof payload.devolutiva === 'string') {
      f.devolutiva = payload.devolutiva === fechSvc.devolutivaSugerida(alunoId, bim) ? null : payload.devolutiva;
    }
    f.status = 'concluido';
    f.status_code = 'PUBLISHED';
    f.data = S.HOJE;
    f.publicado_por = check.nome;
    f.publicado_role = check.role;
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    store.logAcesso(
      'Publicou fechamento · ' + info.nome,
      check.aluno.nome + ' (' + Q.turma(check.aluno.turma).nome + ')',
      false,
      check.nome,
      check.perfil
    );
    return { ok: true, fechamento: f, bimestre: bim };
  };

  fechSvc.reabrir = function (alunoId, bimestre, actor) {
    if (bimestre && typeof bimestre === 'object') {
      actor = bimestre;
      bimestre = fechSvc.BIMESTRE_ATUAL;
    }
    var bim = fechSvc.normalizarBim(bimestre);
    var info = fechSvc.periodoInfo(bim);
    var check = validarEditorFechamento(actor, alunoId, info);
    if (!check.ok) return check;
    var f = garantirFechamento(alunoId, bim);
    f.status = 'revisao';
    f.status_code = 'DRAFT';
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    store.logAcesso(
      'Reabriu fechamento · ' + info.nome + ' para edição',
      check.aluno.nome + ' (' + Q.turma(check.aluno.turma).nome + ')',
      false,
      check.nome,
      check.perfil
    );
    return { ok: true, fechamento: f, bimestre: bim };
  };

  fechSvc.resetCampo = function (alunoId, bimestre, campo, actor) {
    if (bimestre === 'sintese' || bimestre === 'devolutiva' || bimestre === 'observacoes') {
      actor = campo;
      campo = bimestre;
      bimestre = fechSvc.BIMESTRE_ATUAL;
    }
    var bim = fechSvc.normalizarBim(bimestre);
    var info = fechSvc.periodoInfo(bim);
    var check = validarEditorFechamento(actor, alunoId, info);
    if (!check.ok) return check;
    var f = garantirFechamento(alunoId, bim);
    if (campo === 'sintese') f.sintese = null;
    if (campo === 'devolutiva') f.devolutiva = null;
    if (campo === 'observacoes') f.observacoes = '';
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    return { ok: true, fechamento: f, bimestre: bim };
  };

  fechSvc.confirmarCiencia = function (alunoId, bimestre) {
    var bim = fechSvc.normalizarBim(bimestre);
    var info = fechSvc.periodoInfo(bim);
    var ses = auth.atual();
    if (!ses) return { ok: false, erro: 'Faça login como responsável para confirmar ciência.' };
    if (ses.aluno.id !== alunoId || !Q.vinculo(ses.responsavel.id, alunoId)) {
      store.logAcesso(
        'Tentativa de confirmar ciência do fechamento (' + info.nome + ') sem vínculo — negado',
        alunoId,
        false,
        ses.responsavel.nome,
        'Responsável',
        { responsavel_id: ses.responsavel.id, negado: true }
      );
      return { ok: false, erro: 'Acesso negado: aluno não vinculado à sessão ativa.' };
    }
    var f = garantirFechamento(alunoId, bim);
    if (f.status !== 'concluido') {
      return { ok: false, erro: 'O fechamento do ' + info.nome + ' ainda não foi publicado pela escola.' };
    }
    var ja = f.ciencia_por.some(function (c) { return c.responsavel_id === ses.responsavel.id; });
    if (!ja) {
      f.ciencia_por.push({
        responsavel_id: ses.responsavel.id,
        nome: ses.responsavel.nome,
        parentesco: ses.vinculo.parentesco,
        quando: S.HOJE + 'T' + U.agoraHora(),
        bimestre: bim
      });
      store.save();
      store.logAcesso(
        'Confirmou ciência do fechamento (' + info.nome + ')',
        ses.aluno.nome + ' (' + Q.turma(ses.aluno.turma).nome + ')',
        false,
        ses.responsavel.nome,
        'Responsável · ' + ses.vinculo.parentesco,
        { responsavel_id: ses.responsavel.id, bimestre: bim }
      );
    }
    return { ok: true, fechamento: f, bimestre: bim, jaConfirmado: ja };
  };

  /* ---------- Motor de Insights: Talentos e Potencialidades Observadas ---------- */
  var talSvc = E.talentos = {};

  var MAPA_DISC_TALENTO = {
    mat: { titulo: 'Pensamento Lógico-Matemático', area: 'raciocínio lógico e resolução de problemas' },
    port: { titulo: 'Expressão Escrita e Leitura', area: 'interpretação, leitura e produção textual' },
    arte: { titulo: 'Expressão Artística e Criatividade', area: 'criatividade, sensibilidade estética e produção visual' },
    cien: { titulo: 'Investigação Científica e Curiosidade', area: 'observação, hipóteses e curiosidade investigativa' },
    hist: { titulo: 'Leitura Histórica e Senso Crítico', area: 'compreensão de contextos históricos e argumentação' },
    geo: { titulo: 'Visão Espacial e Consciência Socioambiental', area: 'leitura de espaço, território e sustentabilidade' },
    edfis: { titulo: 'Expressão Corporal e Espírito de Equipe', area: 'coordenação motora, movimento e cooperação' },
    ing: { titulo: 'Abertura Linguística e Comunicação', area: 'aquisição de vocabulário e expressão em língua adicional' },
    relig: { titulo: 'Diálogo Ético e Empatia', area: 'escuta respeitosa, valores e convivência' }
  };

  function fmtNotaBR(v) {
    return (typeof v === 'number' && !isNaN(v)) ? v.toFixed(1).replace('.', ',') : '—';
  }

  talSvc.analisarAuto = function (alunoId) {
    var al = Q.aluno(alunoId);
    if (!al) return { itens: [], fontes: { notasCount: 0, mediaGeral: null, freqPct: null, regsPositivos: 0, postsRel: 0, bimsAnalisados: 0 } };

    var itens = [];
    var usados = {};
    function pushItem(obj) {
      if (usados[obj.id]) return;
      usados[obj.id] = true;
      itens.push({
        id: obj.id,
        titulo: obj.titulo,
        categoria: obj.categoria,
        fonte: obj.fonte,
        justificativa: obj.justificativa,
        validado: true,
        editado: false,
        origem: 'auto'
      });
    }

    /* 1. Cruzamento de Notas (desempenho por disciplina + evolução entre bimestres) */
    var bol = E.notas && E.notas.boletimAluno ? E.notas.boletimAluno(alunoId) : null;
    var notasValidas = [];
    var maiorEvolucao = null;
    if (bol && Array.isArray(bol.linhas)) {
      bol.linhas.forEach(function (lin) {
        if (lin.mediaFinal !== null && typeof lin.mediaFinal === 'number') {
          var b1 = lin.periodos && lin.periodos[1] ? lin.periodos[1].media : null;
          var b4 = lin.periodos && lin.periodos[4] ? lin.periodos[4].media : null;
          if (b4 === null && lin.periodos && lin.periodos[3]) b4 = lin.periodos[3].media;
          var delta = (typeof b1 === 'number' && typeof b4 === 'number') ? Math.round((b4 - b1) * 10) / 10 : 0;
          var itemNota = { id: lin.subject.id, nome: lin.subject.name, media: lin.mediaFinal, delta: delta, b1: b1, b4: b4 };
          notasValidas.push(itemNota);
          if (delta >= 0.7 && (!maiorEvolucao || delta > maiorEvolucao.delta)) {
            maiorEvolucao = itemNota;
          }
        }
      });
      notasValidas.sort(function (a, b) { return b.media - a.media; });
      notasValidas.slice(0, 2).forEach(function (n, idx) {
        if (idx === 0 || n.media >= 7.5) {
          var map = MAPA_DISC_TALENTO[n.id] || { titulo: 'Destaque em ' + n.nome, area: 'domínio consistente em ' + n.nome };
          var evolTxt = n.delta >= 0.5 ? (' e evolução de +' + fmtNotaBR(n.delta) + ' ponto(s) ao longo do ano') : ' com regularidade nos bimestres';
          pushItem({
            id: 'tal_nota_' + n.id,
            titulo: map.titulo,
            categoria: 'Notas',
            fonte: n.nome + ' · média ' + fmtNotaBR(n.media),
            justificativa: 'Destaque acadêmico em ' + n.nome + ' (média anual ' + fmtNotaBR(n.media) + ')' + evolTxt + ', evidenciando afinidade com ' + map.area + '.'
          });
        }
      });
      if (maiorEvolucao && !usados['tal_nota_' + maiorEvolucao.id]) {
        pushItem({
          id: 'tal_evol_' + maiorEvolucao.id,
          titulo: 'Superação e Evolução Contínua',
          categoria: 'Notas',
          fonte: maiorEvolucao.nome + ' · +' + fmtNotaBR(maiorEvolucao.delta) + ' pts',
          justificativa: 'Crescimento expressivo em ' + maiorEvolucao.nome + ' (de ' + fmtNotaBR(maiorEvolucao.b1) + ' para ' + fmtNotaBR(maiorEvolucao.b4) + '), mostrando resposta positiva às mediações pedagógicas.'
        });
      }
    }

    /* 2. Cruzamento de Frequência / Presença */
    var pa = Q.resumoPresencaAluno ? Q.resumoPresencaAluno(alunoId) : null;
    var freqPct = pa && pa.dias ? Math.round(pa.taxa * 100) : null;
    if (pa && pa.dias && freqPct >= 88) {
      pushItem({
        id: 'tal_freq',
        titulo: 'Assiduidade e Engajamento',
        categoria: 'Frequência',
        fonte: freqPct + '% de presença',
        justificativa: 'Frequência de ' + freqPct + '% nos registros da chamada (' + pa.presentes + ' presenças' + (pa.faltas === 0 ? ', sem faltas' : ', ' + U.plural(pa.faltas, 'falta', 'faltas')) + '), sustentando continuidade nas aprendizagens.'
      });
    }

    /* 3. Cruzamento de Registros Diários, "O que funciona" e Mural/Interações */
    var regs = Q.regsAluno(alunoId).filter(function (r) { return r.dim !== 'sau'; });
    var regsPos = regs.filter(function (r) { return Q.tom(r) === 'positivo'; });
    var postsRel = (store.state.posts || []).filter(function (p) { return p.target_student_id === alunoId || (p.scope === 'SPECIFIC_STUDENT' && p.target_student_id === alunoId); });
    var intsRel = Q.interacoesAluno ? Q.interacoesAluno(alunoId) : [];

    var corpusQual = []
      .concat(al.funciona || [])
      .concat(regsPos.map(function (r) { return (r.nota || '') + ' ' + (r.marc || []).join(' '); }))
      .concat(postsRel.map(function (p) { return p.content || ''; }));

    /* 4. Cruzamento de Fechamentos Bimestrais (1º ao 4º Bimestre) */
    var bimsComTexto = 0;
    ['1', '2', '3', '4'].forEach(function (bId) {
      var fb = fechSvc.get(alunoId, bId);
      var txtB = [fb.sintese || '', fb.observacoes || '', fb.devolutiva || ''].join(' ').trim();
      if (txtB) {
        bimsComTexto += 1;
        corpusQual.push(txtB);
      }
    });

    var textoLower = corpusQual.join(' ').toLowerCase();
    var padroesQual = [
      {
        id: 'tal_colab',
        titulo: 'Liderança e Colaboração',
        rx: /colabor|grupo|dupla|colega|ajud|mediaç|lider|compartilh|empatia|acolh/,
        justBase: 'Participação colaborativa com colegas e boa condução em atividades em grupo/dupla'
      },
      {
        id: 'tal_auton',
        titulo: 'Autonomia e Organização',
        rx: /autonom|iniciativ|organiza|sozinh|foco|rotina|persist|concentra/,
        justBase: 'Iniciativa própria, cuidado na organização das tarefas e autonomia crescente no dia a dia'
      },
      {
        id: 'tal_oral',
        titulo: 'Comunicação e Oralidade',
        rx: /oral|debate|roda|explic|apresent|argument|express|pergunt|fala/,
        justBase: 'Facilidade para argumentar, expor ideias em roda e engajar a turma nas discussões'
      },
      {
        id: 'tal_criat',
        titulo: 'Criatividade e Curiosidade',
        rx: /criativ|desenh|imagin|curios|invent|projeto|pesquis|explor/,
        justBase: 'Olhar criativo e curiosidade ativa na proposição de soluções e projetos autorais'
      }
    ];

    var qualAdicionados = 0;
    padroesQual.forEach(function (pq) {
      if (qualAdicionados >= 2) return;
      if (pq.rx.test(textoLower)) {
        var fontesTxt = [];
        if (regsPos.length) fontesTxt.push(U.plural(regsPos.length, 'registro positivo', 'registros positivos'));
        if (bimsComTexto) fontesTxt.push(U.plural(bimsComTexto, 'parecer bimestral', 'pareceres bimestrais'));
        if (postsRel.length) fontesTxt.push(U.plural(postsRel.length, 'postagem no mural', 'postagens no mural'));
        var detalheFunc = al.funciona && al.funciona.length ? (' Destaque recorrente: "' + U.semPonto(al.funciona[0]) + '".') : '.';
        pushItem({
          id: pq.id,
          titulo: pq.titulo,
          categoria: bimsComTexto >= 2 ? 'Registros & Fechamentos' : 'Registros & Mural',
          fonte: fontesTxt.length ? fontesTxt.slice(0, 2).join(' · ') : 'Observação pedagógica',
          justificativa: pq.justBase + ', confirmado nos registros do ano' + (bimsComTexto ? ' e nos fechamentos do 1º ao ' + bimsComTexto + 'º bimestre' : '') + detalheFunc
        });
        qualAdicionados += 1;
      }
    });

    if (intsRel.length >= 2 && itens.length < 5) {
      pushItem({
        id: 'tal_fam',
        titulo: 'Vínculo e Parceria Família-Escola',
        categoria: 'Mural & Interações',
        fonte: U.plural(intsRel.length + postsRel.length, 'interação registrada', 'interações registradas'),
        justificativa: 'Acompanhamento ativo dos responsáveis no portal e no mural escolar, favorecendo combinados consistentes para a transição de ano.'
      });
    }

    if (!itens.length) {
      pushItem({
        id: 'tal_geral',
        titulo: 'Potencial em Desenvolvimento',
        categoria: 'Fechamentos',
        fonte: 'Síntese anual 2026',
        justificativa: 'Percurso em construção ao longo do ano letivo; recomenda-se registrar e validar potencialidades específicas com a equipe pedagógica.'
      });
    }

    return {
      itens: itens.slice(0, 5),
      fontes: {
        notasCount: notasValidas.length,
        mediaGeral: bol ? bol.mediaGeral : null,
        freqPct: freqPct,
        regsPositivos: regsPos.length,
        postsRel: postsRel.length + intsRel.length,
        bimsAnalisados: bimsComTexto
      }
    };
  };

  talSvc.listar = function (alunoId) {
    var auto = talSvc.analisarAuto(alunoId);
    var f = fechSvc.get(alunoId, 'FINAL');
    if (Array.isArray(f.talentos)) {
      return { itens: f.talentos, fontes: auto.fontes, personalizado: true };
    }
    return { itens: auto.itens, fontes: auto.fontes, personalizado: false };
  };

  function garantirTalentosSalvos(alunoId) {
    var f = garantirFechamento(alunoId, 'FINAL');
    if (!Array.isArray(f.talentos)) {
      f.talentos = U.clone(talSvc.analisarAuto(alunoId).itens);
    }
    return f;
  }

  talSvc.alternarValidado = function (alunoId, talId, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    var f = garantirTalentosSalvos(alunoId);
    var alvo = f.talentos.filter(function (t) { return t.id === talId; })[0];
    if (!alvo) return { ok: false, erro: 'Insight não encontrado.' };
    alvo.validado = !alvo.validado;
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    return { ok: true, item: alvo, lista: f.talentos };
  };

  talSvc.editar = function (alunoId, talId, payload, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    payload = payload || {};
    var titulo = String(payload.titulo || '').trim();
    var just = String(payload.justificativa || '').trim();
    if (!titulo) return { ok: false, erro: 'Informe um título para o talento observado.' };
    var f = garantirTalentosSalvos(alunoId);
    var alvo = f.talentos.filter(function (t) { return t.id === talId; })[0];
    if (!alvo) return { ok: false, erro: 'Insight não encontrado.' };
    alvo.titulo = titulo;
    alvo.justificativa = just || alvo.justificativa;
    if (payload.categoria) alvo.categoria = String(payload.categoria).trim();
    alvo.editado = true;
    alvo.validado = true;
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    return { ok: true, item: alvo, lista: f.talentos };
  };

  talSvc.adicionar = function (alunoId, payload, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    payload = payload || {};
    var titulo = String(payload.titulo || '').trim();
    var just = String(payload.justificativa || '').trim();
    if (!titulo) return { ok: false, erro: 'Informe o nome do talento ou potencialidade.' };
    var f = garantirTalentosSalvos(alunoId);
    var novo = {
      id: 'tal_man_' + store.novoId(),
      titulo: titulo,
      categoria: String(payload.categoria || 'Observação Docente').trim(),
      fonte: 'Adicionado por ' + check.nome,
      justificativa: just || 'Potencialidade registrada diretamente pela equipe pedagógica no fechamento anual.',
      validado: true,
      editado: true,
      origem: 'manual'
    };
    f.talentos.push(novo);
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    return { ok: true, item: novo, lista: f.talentos };
  };

  talSvc.remover = function (alunoId, talId, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    var f = garantirTalentosSalvos(alunoId);
    f.talentos = f.talentos.filter(function (t) { return t.id !== talId; });
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    return { ok: true, lista: f.talentos };
  };

  talSvc.reanalisar = function (alunoId, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    var f = garantirFechamento(alunoId, 'FINAL');
    var manuais = Array.isArray(f.talentos) ? f.talentos.filter(function (t) { return t.origem === 'manual'; }) : [];
    f.talentos = U.clone(talSvc.analisarAuto(alunoId).itens).concat(manuais);
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.save();
    return { ok: true, lista: f.talentos };
  };

  /* ---------- Dossiê de Transição e Encerramento (unificado ao Fechamento Final) ---------- */
  fechSvc.transicaoMeta = function (alunoId) {
    var al = Q.aluno(alunoId);
    if (!al) return { origemTurma: '—', destinoTurma: '2027', profEntrega: 'Professora', profRecebe: 'Próxima professora' };
    var is4B = al.turma === '4B';
    return {
      origemTurma: is4B ? '4º ano B (2026)' : '4º ano A (2026)',
      destinoTurma: is4B ? '5º ano B (2027)' : '5º ano A (2027)',
      profEntrega: is4B ? 'Prof.ª Helena Duarte' : 'Prof.ª Patrícia Nunes',
      profRecebe: is4B ? 'Prof.ª Patrícia Nunes' : 'Prof.ª Helena Duarte',
      isRecebimentoProfAtual: !is4B
    };
  };

  function linhasParaTexto(v) {
    if (Array.isArray(v)) return v.join('\n');
    return typeof v === 'string' ? v : '';
  }

  fechSvc.getDossie = function (alunoId) {
    var al = Q.aluno(alunoId);
    var meta = fechSvc.transicaoMeta(alunoId);
    var fFinal = fechSvc.get(alunoId, 'FINAL');
    var saved = (fFinal && fFinal.dossie && typeof fFinal.dossie === 'object') ? fFinal.dossie : null;
    var dPrep = (store.state.dossiesPrep || {})[alunoId] || {};
    var dSeed2027 = (S.dossies2027 || {})[alunoId] || null;
    var rAuto = (al && E.sintese && E.sintese.dossieRascunho) ? E.sintese.dossieRascunho(alunoId) : { resumo: '', funciona: [], atencoes: [], pendencias: [], saude: null, fontes: { n: 0, anos: [], profs: 0 } };
    var base = dSeed2027 || rAuto;
    var lidoLegacy = !!(store.state.lidos2027 && store.state.lidos2027[alunoId]);

    var ciclo = 'em_preparacao';
    if (saved && saved.ciclo_status) {
      ciclo = saved.ciclo_status;
    } else if (lidoLegacy) {
      ciclo = 'recebido';
    } else if (dPrep.status === 'pronto' || (al && al.turma === '4A' && dSeed2027)) {
      ciclo = 'consolidado';
    }

    function pick(k, fallback) {
      if (saved && typeof saved[k] === 'string') return saved[k];
      if (typeof dPrep[k] === 'string') return dPrep[k];
      return linhasParaTexto(fallback);
    }

    return {
      ciclo_status: ciclo,
      resumo: pick('resumo', base.resumo),
      funciona: pick('funciona', base.funciona),
      atencoes: pick('atencoes', base.atencoes),
      pendencias: pick('pendencias', base.pendencias),
      saude: pick('saude', base.saude || ''),
      fontes: rAuto.fontes || { n: Q.regsAluno(alunoId).length, anos: ['2026'], profs: 1 },
      consolidado_por: (saved && saved.consolidado_por) || (ciclo !== 'em_preparacao' ? meta.profEntrega : null),
      consolidado_em: (saved && saved.consolidado_em) || dPrep.data || (al && al.turma === '4A' ? '2026-11-27' : null),
      recebido_por: (saved && saved.recebido_por) || (lidoLegacy ? meta.profRecebe : null),
      recebido_role: (saved && saved.recebido_role) || (lidoLegacy ? 'professora' : null),
      recebido_em: (saved && saved.recebido_em) || (lidoLegacy ? S.HOJE : null),
      atualizado_por: (saved && saved.atualizado_por) || null,
      atualizado_em: (saved && saved.atualizado_em) || null,
      meta: meta
    };
  };

  function garantirDossieSalvo(alunoId) {
    var f = garantirFechamento(alunoId, 'FINAL');
    if (!f.dossie || typeof f.dossie !== 'object') {
      var atual = fechSvc.getDossie(alunoId);
      f.dossie = {
        ciclo_status: atual.ciclo_status,
        resumo: atual.resumo,
        funciona: atual.funciona,
        atencoes: atual.atencoes,
        pendencias: atual.pendencias,
        saude: atual.saude,
        consolidado_por: atual.consolidado_por,
        consolidado_em: atual.consolidado_em,
        recebido_por: atual.recebido_por,
        recebido_role: atual.recebido_role,
        recebido_em: atual.recebido_em
      };
    }
    return f;
  }

  fechSvc.salvarDossie = function (alunoId, payload, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    payload = payload || {};
    var f = garantirDossieSalvo(alunoId);
    var d = f.dossie;
    ['resumo', 'funciona', 'atencoes', 'pendencias', 'saude'].forEach(function (k) {
      if (typeof payload[k] === 'string') d[k] = payload[k];
    });
    d.atualizado_por = check.nome;
    d.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.state.dossiesPrep = store.state.dossiesPrep || {};
    store.state.dossiesPrep[alunoId] = Object.assign(store.state.dossiesPrep[alunoId] || {}, {
      status: d.ciclo_status === 'em_preparacao' ? 'rascunho' : 'pronto',
      resumo: d.resumo,
      funciona: d.funciona,
      atencoes: d.atencoes,
      pendencias: d.pendencias,
      saude: d.saude
    });
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = d.atualizado_em;
    store.save();
    return { ok: true, dossie: fechSvc.getDossie(alunoId) };
  };

  fechSvc.consolidarDossie = function (alunoId, payload, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    payload = payload || {};
    var f = garantirDossieSalvo(alunoId);
    if (!Array.isArray(f.talentos)) {
      f.talentos = U.clone(talSvc.analisarAuto(alunoId).itens);
    }
    var d = f.dossie;
    ['resumo', 'funciona', 'atencoes', 'pendencias', 'saude'].forEach(function (k) {
      if (typeof payload[k] === 'string') d[k] = payload[k];
    });
    d.ciclo_status = 'consolidado';
    d.consolidado_por = check.nome;
    d.consolidado_em = S.HOJE;
    d.atualizado_por = check.nome;
    d.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.state.dossiesPrep = store.state.dossiesPrep || {};
    store.state.dossiesPrep[alunoId] = Object.assign(store.state.dossiesPrep[alunoId] || {}, {
      status: 'pronto',
      data: S.HOJE,
      resumo: d.resumo,
      funciona: d.funciona,
      atencoes: d.atencoes,
      pendencias: d.pendencias,
      saude: d.saude
    });
    if (f.status === 'pendente') {
      f.status = 'revisao';
      f.status_code = 'DRAFT';
    }
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = d.atualizado_em;
    store.save();
    store.logAcesso(
      'Consolidou Dossiê de Transição (Fechamento Final)',
      check.aluno.nome + ' (' + Q.turma(check.aluno.turma).nome + ')',
      false,
      check.nome,
      check.perfil
    );
    return { ok: true, dossie: fechSvc.getDossie(alunoId) };
  };

  fechSvc.receberDossie = function (alunoId, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    var f = garantirDossieSalvo(alunoId);
    var d = f.dossie;
    if (d.ciclo_status === 'em_preparacao') {
      return { ok: false, erro: 'Consolide o dossiê antes de confirmar o recebimento para o próximo ano.' };
    }
    d.ciclo_status = 'recebido';
    d.recebido_por = check.nome;
    d.recebido_role = check.role;
    d.recebido_em = S.HOJE + 'T' + U.agoraHora();
    store.state.lidos2027 = store.state.lidos2027 || {};
    store.state.lidos2027[alunoId] = true;
    f.updated_by = check.nome;
    f.updated_role = check.role;
    f.atualizado_em = d.recebido_em;
    store.save();
    store.logAcesso(
      'Confirmou recebimento do Dossiê de Transição (2027)',
      check.aluno.nome + ' (' + Q.turma(check.aluno.turma).nome + ')',
      !!(d.saude && d.saude.trim()),
      check.nome,
      check.perfil
    );
    return { ok: true, dossie: fechSvc.getDossie(alunoId) };
  };

  fechSvc.reabrirDossie = function (alunoId, actor) {
    var check = validarEditorFechamento(actor, alunoId, fechSvc.periodoInfo('FINAL'));
    if (!check.ok) return check;
    var f = garantirDossieSalvo(alunoId);
    f.dossie.ciclo_status = 'em_preparacao';
    f.dossie.atualizado_por = check.nome;
    f.dossie.atualizado_em = S.HOJE + 'T' + U.agoraHora();
    store.state.dossiesPrep = store.state.dossiesPrep || {};
    if (store.state.dossiesPrep[alunoId]) store.state.dossiesPrep[alunoId].status = 'rascunho';
    store.save();
    store.logAcesso(
      'Reabriu Dossiê de Transição para edição',
      check.aluno.nome + ' (' + Q.turma(check.aluno.turma).nome + ')',
      false,
      check.nome,
      check.perfil
    );
    return { ok: true, dossie: fechSvc.getDossie(alunoId) };
  };

  /* ---------- Notas e Avaliações (BNCC Fundamental I + RBAC + Ciência Auditada) ---------- */
  var notasSvc = E.notas = {};

  function r1(n) { return Math.round(n * 10) / 10; }

  notasSvc.config = function () {
    var cfg = (store.state && store.state.gradeConfig) || S.gradeConfig;
    var isTri = cfg.regime === 'trimestre';
    return {
      regime: isTri ? 'trimestre' : 'bimestre',
      mediaAprovacao: Number(cfg.mediaAprovacao) || 6.0,
      pesos: cfg.pesos || { prova: 0.5, trabalho: 0.3, participacao: 0.2 },
      periodos: isTri ? [1, 2, 3] : [1, 2, 3, 4],
      rotuloCurto: isTri ? 'T' : 'B',
      rotuloLongo: isTri ? 'Trimestre' : 'Bimestre'
    };
  };

  notasSvc.periodoNome = function (p) {
    var cfg = notasSvc.config();
    return p + 'º ' + cfg.rotuloLongo;
  };

  notasSvc.disciplinas = function (incluirInativas) {
    var list = (store.state && store.state.subjects) || S.subjects;
    return list
      .filter(function (d) { return incluirInativas ? true : !!d.active; })
      .slice()
      .sort(function (a, b) { return a.order - b.order; });
  };

  notasSvc.disciplina = function (id) {
    var list = (store.state && store.state.subjects) || S.subjects;
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
    return null;
  };

  notasSvc.parseNota = function (val) {
    if (val === null || val === undefined) return { ok: true, empty: true, value: null };
    var s = String(val).trim().replace(',', '.');
    if (s === '') return { ok: true, empty: true, value: null };
    if (!/^\d{1,2}(\.\d{1,2})?$/.test(s)) return { ok: false, empty: false, value: null };
    var n = parseFloat(s);
    if (isNaN(n) || n < 0 || n > 10) return { ok: false, empty: false, value: null };
    return { ok: true, empty: false, value: r1(n) };
  };

  notasSvc.formatNota = function (n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return Number(n).toFixed(1).replace('.', ',');
  };

  notasSvc.calcularMedia = function (rec) {
    if (!rec) return null;
    if (rec.nota_consolidada !== null && rec.nota_consolidada !== undefined && !isNaN(rec.nota_consolidada)) {
      return r1(Number(rec.nota_consolidada));
    }
    var pesos = notasSvc.config().pesos;
    var campos = [
      ['prova', pesos.prova || 0.5],
      ['trabalho', pesos.trabalho || 0.3],
      ['participacao', pesos.participacao || 0.2]
    ];
    var soma = 0, pesoTot = 0;
    campos.forEach(function (c) {
      var v = rec[c[0]];
      if (v !== null && v !== undefined && !isNaN(v)) {
        soma += Number(v) * c[1];
        pesoTot += c[1];
      }
    });
    if (!pesoTot) return null;
    return r1(soma / pesoTot);
  };

  notasSvc.nivelNota = function (n) {
    if (n === null || n === undefined || isNaN(n)) return 'vazio';
    var cut = notasSvc.config().mediaAprovacao;
    if (n < cut - 1.0) return 'crit';
    if (n < cut) return 'att';
    return 'ok';
  };

  notasSvc.nota = function (alunoId, subjectId, period) {
    var list = (store.state && store.state.grades) || [];
    for (var i = 0; i < list.length; i++) {
      var g = list[i];
      if (g.aluno_id === alunoId && g.subject_id === subjectId && g.period === period) return g;
    }
    return null;
  };

  notasSvc.viewsAluno = function (alunoId) {
    return ((store.state && store.state.gradeViews) || [])
      .filter(function (v) { return v.aluno_id === alunoId; })
      .slice()
      .sort(function (a, b) { return a.viewed_at < b.viewed_at ? 1 : -1; });
  };

  notasSvc.boletimAluno = function (alunoId) {
    var cfg = notasSvc.config();
    var subs = notasSvc.disciplinas(false);
    var linhas = [];
    var somaGeral = 0, countGeral = 0, abaixoCount = 0;

    subs.forEach(function (sub) {
      var porPeriodo = {};
      var somaSub = 0, countSub = 0;
      cfg.periodos.forEach(function (p) {
        var rec = notasSvc.nota(alunoId, sub.id, p);
        var m = rec ? (rec.media_periodo != null ? rec.media_periodo : notasSvc.calcularMedia(rec)) : null;
        porPeriodo[p] = { rec: rec, media: m, nivel: notasSvc.nivelNota(m) };
        if (m !== null) { somaSub += m; countSub++; }
      });
      var mediaFinal = countSub ? r1(somaSub / countSub) : null;
      var nivelFinal = notasSvc.nivelNota(mediaFinal);
      if (mediaFinal !== null) {
        somaGeral += mediaFinal;
        countGeral++;
        if (mediaFinal < cfg.mediaAprovacao) abaixoCount++;
      }
      linhas.push({
        subject: sub,
        periodos: porPeriodo,
        mediaFinal: mediaFinal,
        nivelFinal: nivelFinal,
        abaixoMedia: mediaFinal !== null && mediaFinal < cfg.mediaAprovacao
      });
    });

    var mediaGeral = countGeral ? r1(somaGeral / countGeral) : null;
    return {
      alunoId: alunoId,
      config: cfg,
      linhas: linhas,
      mediaGeral: mediaGeral,
      disciplinasAbaixo: abaixoCount,
      views: notasSvc.viewsAluno(alunoId)
    };
  };

  notasSvc.resumoTurma = function (turmaId, subjectId, period) {
    var alunos = Q.alunosTurma(turmaId);
    var cut = notasSvc.config().mediaAprovacao;
    var soma = 0, lancados = 0, abaixo = 0;
    alunos.forEach(function (a) {
      var g = notasSvc.nota(a.id, subjectId, period);
      if (g && g.media_periodo !== null && g.media_periodo !== undefined) {
        lancados++;
        soma += g.media_periodo;
        if (g.media_periodo < cut) abaixo++;
      }
    });
    return {
      total: alunos.length,
      lancados: lancados,
      media: lancados ? r1(soma / lancados) : null,
      abaixo: abaixo
    };
  };

  notasSvc.atualizarConfig = function (patch, actor) {
    if (!actor || actor.role !== 'gestao') {
      store.logAcesso('Tentativa de alterar configuração de notas sem permissão — negado', 'Configuração de notas', false, actor && actor.nome ? actor.nome : 'Usuário', 'Sem permissão', { negado: true });
      return { ok: false, erro: 'Apenas a Gestão pode alterar a média de aprovação ou o regime de períodos.' };
    }
    patch = patch || {};
    var cfg = store.state.gradeConfig;
    if (patch.regime === 'bimestre' || patch.regime === 'trimestre') cfg.regime = patch.regime;
    if (patch.mediaAprovacao !== undefined) {
      var m = parseFloat(patch.mediaAprovacao);
      if (isNaN(m) || m < 4.0 || m > 8.0) return { ok: false, erro: 'Média de aprovação deve ficar entre 4,0 e 8,0.' };
      cfg.mediaAprovacao = r1(m);
    }
    store.save();
    store.logAcesso(
      'Atualizou regra de avaliação (' + (cfg.regime === 'bimestre' ? 'Bimestral' : 'Trimestral') + ' · média ' + notasSvc.formatNota(cfg.mediaAprovacao) + ')',
      'Colégio Horizonte',
      false,
      actor.nome || 'Marta Azevedo',
      'Direção'
    );
    return { ok: true, config: notasSvc.config() };
  };

  notasSvc.toggleDisciplina = function (subjectId, actor) {
    if (!actor || actor.role !== 'gestao') {
      store.logAcesso('Tentativa de alterar grade curricular sem permissão — negado', subjectId, false, actor && actor.nome ? actor.nome : 'Usuário', 'Sem permissão', { negado: true });
      return { ok: false, erro: 'Apenas a Gestão pode ativar ou desativar disciplinas opcionais.' };
    }
    var sub = notasSvc.disciplina(subjectId);
    if (!sub) return { ok: false, erro: 'Disciplina não encontrada.' };
    if (!sub.optional) return { ok: false, erro: sub.name + ' é obrigatória pela BNCC no Ensino Fundamental I.' };
    sub.active = !sub.active;
    store.save();
    store.logAcesso(
      (sub.active ? 'Ativou' : 'Desativou') + ' disciplina opcional: ' + sub.name,
      'Grade Curricular · Fundamental I',
      false,
      actor.nome || 'Marta Azevedo',
      'Direção'
    );
    return { ok: true, subject: sub };
  };

  /* Salvamento em lote (estilo diário de classe): exclusivo para Professora e Gestão */
  notasSvc.salvarLote = function (turmaId, subjectId, period, entradas, actor) {
    var role = actor && actor.role;
    if (role !== 'professora' && role !== 'gestao') {
      var ses = auth.atual();
      store.logAcesso(
        'Tentativa de lançar/editar notas sem permissão — negado',
        turmaId + ' · ' + subjectId,
        false,
        ses ? ses.responsavel.nome : 'Usuário',
        ses ? ('Responsável · ' + ses.vinculo.parentesco) : 'Sem permissão',
        ses ? { responsavel_id: ses.responsavel.id, negado: true } : { negado: true }
      );
      return { ok: false, erro: 'Acesso negado: apenas Professora e Gestão podem lançar ou editar notas.' };
    }
    var sub = notasSvc.disciplina(subjectId);
    if (!sub) return { ok: false, erro: 'Disciplina inválida.' };
    var p = parseInt(period, 10);
    if (isNaN(p) || p < 1 || p > 4) return { ok: false, erro: 'Período inválido.' };

    var teacherId = (actor && actor.id) || (role === 'gestao' ? 'marta' : 'helena');
    var teacherName = (actor && actor.nome) || (role === 'gestao' ? 'Marta Azevedo' : 'Prof.ª Helena Duarte');
    var agora = S.HOJE + 'T' + U.agoraHora();
    var validados = [];

    for (var i = 0; i < (entradas || []).length; i++) {
      var ent = entradas[i];
      var al = Q.aluno(ent.aluno_id);
      if (!al || al.turma !== turmaId) continue;

      if (ent.modo === 'consolidada') {
        var pc = notasSvc.parseNota(ent.nota_consolidada);
        if (!pc.ok) return { ok: false, erro: 'Nota inválida para ' + al.nome + '. Use valores entre 0,0 e 10,0.' };
        validados.push({ aluno: al, empty: pc.empty, modo: 'consolidada', nota_consolidada: pc.value, prova: null, trabalho: null, participacao: null, media: pc.value });
      } else {
        var pp = notasSvc.parseNota(ent.prova);
        var pt = notasSvc.parseNota(ent.trabalho);
        var pa = notasSvc.parseNota(ent.participacao);
        if (!pp.ok || !pt.ok || !pa.ok) {
          return { ok: false, erro: 'Nota parcial inválida para ' + al.nome + '. Use valores entre 0,0 e 10,0.' };
        }
        var isEmpty = pp.empty && pt.empty && pa.empty;
        var calc = isEmpty ? null : notasSvc.calcularMedia({ prova: pp.value, trabalho: pt.value, participacao: pa.value });
        validados.push({ aluno: al, empty: isEmpty, modo: 'parcial', nota_consolidada: null, prova: pp.value, trabalho: pt.value, participacao: pa.value, media: calc });
      }
    }

    store.state.grades = store.state.grades || [];
    var salvos = 0;
    validados.forEach(function (v) {
      var idx = -1;
      for (var j = 0; j < store.state.grades.length; j++) {
        var g = store.state.grades[j];
        if (g.aluno_id === v.aluno.id && g.subject_id === subjectId && g.period === p) { idx = j; break; }
      }
      if (v.empty) {
        if (idx >= 0) store.state.grades.splice(idx, 1);
        return;
      }
      var novo = {
        id: idx >= 0 ? store.state.grades[idx].id : store.novoId(),
        aluno_id: v.aluno.id,
        turma_id: turmaId,
        subject_id: subjectId,
        period: p,
        prova: v.prova,
        trabalho: v.trabalho,
        participacao: v.participacao,
        nota_consolidada: v.nota_consolidada,
        media_periodo: v.media,
        teacher_id: teacherId,
        teacher_name: teacherName,
        teacher_role: role,
        updated_at: agora
      };
      if (idx >= 0) store.state.grades[idx] = novo;
      else store.state.grades.push(novo);
      salvos++;
    });

    store.save();
    var turma = Q.turma(turmaId);
    store.logAcesso(
      'Lançou notas em lote (' + sub.name + ' · ' + notasSvc.periodoNome(p) + ' · ' + U.plural(salvos, 'aluno', 'alunos') + ')',
      turma ? turma.nome : turmaId,
      false,
      teacherName,
      role === 'gestao' ? 'Direção' : 'Professora'
    );
    return { ok: true, salvos: salvos, updated_at: agora };
  };

  /* Ciência auditada do boletim pelo responsável logado */
  notasSvc.confirmarCiencia = function (alunoId, periodScope) {
    var ses = auth.atual();
    if (!ses) return { ok: false, erro: 'Faça login como responsável para confirmar ciência.' };
    if (ses.aluno.id !== alunoId || !Q.vinculo(ses.responsavel.id, alunoId)) {
      store.logAcesso(
        'Tentativa de confirmar ciência de boletim sem vínculo — negado',
        alunoId,
        false,
        ses.responsavel.nome,
        'Responsável',
        { responsavel_id: ses.responsavel.id, negado: true }
      );
      return { ok: false, erro: 'Acesso negado: este aluno não está vinculado à sessão ativa.' };
    }
    var scope = periodScope || ('Boletim 2026 (' + (notasSvc.config().regime === 'bimestre' ? 'Bimestral' : 'Trimestral') + ')');
    store.state.gradeViews = store.state.gradeViews || [];
    var ja = store.state.gradeViews.some(function (v) {
      return v.aluno_id === alunoId && v.responsavel_id === ses.responsavel.id && v.period_scope === scope;
    });
    if (!ja) {
      store.state.gradeViews.unshift({
        id: store.novoId(),
        aluno_id: alunoId,
        responsavel_id: ses.responsavel.id,
        responsavel_nome: ses.responsavel.nome,
        parentesco: ses.vinculo.parentesco,
        period_scope: scope,
        viewed_at: S.HOJE + 'T' + U.agoraHora()
      });
      store.save();
      store.logAcesso(
        'Confirmou ciência do boletim escolar (' + scope + ')',
        ses.aluno.nome + ' (' + Q.turma(ses.aluno.turma).nome + ')',
        false,
        ses.responsavel.nome,
        'Responsável · ' + ses.vinculo.parentesco,
        { responsavel_id: ses.responsavel.id }
      );
    }
    return { ok: true, jaConfirmado: ja, views: notasSvc.viewsAluno(alunoId) };
  };
})();
