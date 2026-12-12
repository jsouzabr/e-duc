/* e-DUC · roteador por hash, layout (moldura de celular / painel largo) e eventos */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u;

  var ROTAS = [
    ['login', /^\/login$/],
    ['portalLogin', /^\/portal\/login$/],
    ['turma', /^\/turma$/],
    ['muralProf', /^\/mural(?:\/([\w-]+))?$/],
    ['presenca', /^\/presenca(?:\/(\d{4}-\d{2}-\d{2}))?$/],
    ['notasProf', /^\/notas$/],
    ['registrar', /^\/registrar(?:\/([\w-]+))?$/],
    ['lote', /^\/lote$/],
    ['aluno', /^\/aluno\/([\w-]+)(?:\/(fechamento|notas))?$/],
    ['passagem', /^\/passagem$/],
    ['prepLista', /^\/passagem\/preparar$/],
    ['prepAluno', /^\/passagem\/preparar\/([\w-]+)$/],
    ['turma2027', /^\/passagem\/2027$/],
    ['dossie', /^\/dossie\/([\w-]+)$/],
    ['gestao', /^\/gestao$/],
    ['muralGestao', /^\/gestao\/mural$/],
    ['notasGestao', /^\/gestao\/notas$/],
    ['gTurma', /^\/gestao\/turma\/([\w-]+)$/],
    ['gAluno', /^\/gestao\/aluno\/([\w-]+)(?:\/(fechamento|notas))?$/],
    ['lgpd', /^\/gestao\/lgpd$/],
    ['muralAluno', /^\/portal\/mural$/],
    ['portalNotas', /^\/portal\/notas$/],
    ['portalChat', /^\/portal\/chat$/],
    ['portalFreq', /^\/portal\/frequencia$/],
    ['portalFechamento', /^\/portal\/fechamento$/],
    ['portalHome', /^\/portal$/],
    ['teste', /^\/teste$/]
  ];

  var PASSOS = ['Registrar', 'Preservar', 'Interpretar', 'Agir'];
  var ROTEIRO_POR_PERFIL = {
    prof: [
      ['#/turma', 'Minha turma'],
      ['#/mural', 'Mural da turma (postagens)'],
      ['#/presenca', 'Registro de presença (chamada)'],
      ['#/notas', 'Notas em lote · Diário de classe'],
      ['#/registrar', 'Registro rápido (3 toques)'],
      ['#/lote', 'Registro em lote'],
      ['#/aluno/lucas', 'Perfil do Lucas (Visão geral)'],
      ['#/aluno/lucas/notas', 'Boletim do Lucas'],
      ['#/aluno/lucas/fechamento', 'Fechamento no perfil do Lucas'],
      ['#/passagem/preparar/lucas', 'Preparar dossiê (4º B)'],
      ['#/passagem/2027', 'Minha turma de 2027']
    ],
    aluno: [
      ['#/portal', 'Início da sessão Aluno'],
      ['#/portal/mural', 'Mural de postagens'],
      ['#/portal/notas', 'Notas e Boletim'],
      ['#/portal/chat', 'Chat e comunicados'],
      ['#/portal/frequencia', 'Frequência e justificativas'],
      ['#/portal/fechamento', 'Fechamento pedagógico']
    ]
  };

  var app = E.app = { view: null, nome: null, params: [], ultimoProf: '#/turma', _pendingToast: null };
  E.views = E.views || {};

  function parse() {
    var h = (location.hash || '').replace(/^#/, '') || '/login';
    for (var i = 0; i < ROTAS.length; i++) {
      var m = h.match(ROTAS[i][1]);
      if (m) return { nome: ROTAS[i][0], params: m.slice(1) };
    }
    return { nome: 'login', params: [] };
  }

  function replaceHash(hash) {
    try {
      if (location.hash !== hash) history.replaceState(null, '', hash);
    } catch (err) {
      if (location.hash !== hash) location.hash = hash;
    }
  }

  app.go = function (hash) { if (location.hash === hash) app.render(); else location.hash = hash; };

  E.LOGO_URL = '/assets/aistudio/image_310c95bf.png';

  function topbar(perfil, ses) {
    var homeHref = ses && !ses.pendenteSelecaoAluno ? E.auth.homePorRole(ses.role) : '#/login';
    var brand = '<a class="brand" href="' + homeHref + '" aria-label="e-DUC — início"><span class="brand-logo-wrap"><img class="brand-logo" src="' + E.LOGO_URL + '" alt="e-DUC"></span><span class="tagline">plataforma de gestão do desenvolvimento do aluno</span></a>';

    if (!ses || perfil === 'login') {
      return brand +
        '<div class="top-spacer" aria-hidden="true"></div>' +
        '<div class="top-right"><span class="school">Colégio Horizonte</span><button type="button" class="btn-ghost sm" data-act="restaurar" title="Apagar o que foi feito nesta demonstração e voltar aos dados originais">' + U.icon('reset') + '<span>Restaurar dados</span></button></div>';
    }

    var roleIcon = ses.role === 'gestao' ? 'chart' : (ses.role === 'aluno' ? 'home' : 'users');
    var subInfo = ses.role === 'aluno' && ses.aluno
      ? ('Responsável · ' + U.primeiro(ses.aluno.nome))
      : (ses.user.cargo || ses.roleLabel);

    return brand +
      '<div class="top-session" aria-label="Sessão ativa">' +
      '<span class="ts-badge ts-' + ses.role + '">' + U.icon(roleIcon, 'ic-xs') + '<span>' + U.esc(ses.roleLabel) + '</span></span>' +
      '<div class="ts-user"><b>' + U.esc(ses.user.nome) + '</b><small>' + U.esc(subInfo) + '</small></div>' +
      '</div>' +
      '<div class="top-right">' +
      '<button type="button" class="btn-logout" data-act="sair" title="Encerrar sessão atual e voltar para a tela de login">' + U.icon('logout', 'ic-xs') + '<span>Sair / Trocar Perfil</span></button>' +
      '<button type="button" class="btn-ghost sm top-reset" data-act="restaurar" title="Restaurar dados originais do protótipo">' + U.icon('reset') + '<span class="sr-sm">Restaurar</span></button>' +
      '</div>';
  }

  function tabbar(ativo) {
    var t = [
      ['turma', '#/turma', 'users', 'Turma'],
      ['presenca', '#/presenca', 'calendar', 'Presença'],
      ['registrar', '#/registrar', 'plus', 'Registrar'],
      ['notas', '#/notas', 'grade', 'Notas'],
      ['passagem', '#/passagem', 'swap', 'Passagem']
    ];
    return t.map(function (x) {
      return '<a href="' + x[1] + '" class="tab' + (x[0] === 'registrar' ? ' tab-main' : '') + (ativo === x[0] ? ' on' : '') + '"' + (ativo === x[0] ? ' aria-current="page"' : '') + '>' +
        '<span class="tab-ic">' + U.icon(x[2]) + '</span><span class="tab-lbl">' + x[3] + '</span></a>';
    }).join('');
  }

  function tabbarAluno(ativo) {
    var ses = E.auth && E.auth.atual();
    var naoLidos = ses ? E.q.naoLidosComunicados(ses.aluno.id, ses.responsavel.id) : 0;
    var fechPendCiencia = false;
    if (ses && E.fechamento) {
      var fr = E.fechamento.get(ses.aluno.id);
      fechPendCiencia = fr.status === 'concluido' && !(fr.ciencia_por || []).some(function (c) { return c.responsavel_id === ses.responsavel.id; });
    }
    var t = [
      ['inicio', '#/portal', 'home', 'Início'],
      ['mural', '#/portal/mural', 'feed', 'Mural'],
      ['notas', '#/portal/notas', 'grade', 'Notas'],
      ['chat', '#/portal/chat', 'msg', 'Chat'],
      ['fechamento', '#/portal/fechamento', 'clip', 'Fechamento']
    ];
    return t.map(function (x) {
      var badge = x[0] === 'chat' && naoLidos
        ? '<i class="tab-badge">' + naoLidos + '</i>'
        : (x[0] === 'fechamento' && fechPendCiencia ? '<i class="tab-badge">1</i>' : '');
      return '<a href="' + x[1] + '" class="tab' + (ativo === x[0] ? ' on' : '') + '"' + (ativo === x[0] ? ' aria-current="page"' : '') + '>' +
        '<span class="tab-ic">' + U.icon(x[2]) + badge + '</span><span class="tab-lbl">' + x[3] + '</span></a>';
    }).join('');
  }

  function explain(ex, perfil, ses) {
    if (!ex) return '';
    var kicker = perfil === 'aluno'
      ? (ses && ses.responsavel ? 'Perfil Aluno · ' + U.esc(ses.responsavel.nome) + ' (' + U.esc(ses.vinculo ? ses.vinculo.parentesco : 'Responsável') + ')' : 'Perfil Aluno · Acesso via Responsáveis')
      : ('Perfil Professor · ' + U.esc(ses && ses.user ? (ses.user.nome + ' (' + ses.user.cargo + ')') : 'Prof.ª Helena Duarte, 4º ano B'));
    var lista = ROTEIRO_POR_PERFIL[perfil] || [];
    var h = '<div class="ex-card">';
    h += '<div class="ex-kicker">' + kicker + '</div>';
    h += '<ol class="steps">' + PASSOS.map(function (p) { return '<li class="' + (p === ex.passo ? 'on' : '') + '">' + p + '</li>'; }).join('') + '</ol>';
    h += '<h2>' + ex.titulo + '</h2><p>' + ex.texto + '</p>';
    if (ex.hip) h += '<div class="ex-hip">' + U.icon('spark') + '<span><b>' + ex.hip[0] + ':</b> ' + ex.hip[1] + '</span></div>';
    h += '</div><div class="ex-card ex-roteiro"><div class="ex-kicker">Atalhos da sessão (' + (perfil === 'aluno' ? 'Aluno' : 'Professor') + ')</div><ol>' +
      lista.map(function (r) { return '<li><a href="' + r[0] + '">' + r[1] + '</a></li>'; }).join('') + '</ol>' +
      '<button type="button" class="btn ghost sm block" style="margin-top:10px" data-act="sair">' + U.icon('logout', 'ic-xs') + 'Sair / Trocar Perfil</button></div>';
    return h;
  }

  /* Guarda de Rotas (RBAC): impede acesso sem login e bloqueia acesso cruzado entre perfis */
  function resolverRotaProtegida(r) {
    var ses = E.auth && E.auth.sessao ? E.auth.sessao() : null;

    // #/portal/login legado redireciona para Login unificado com perfil Aluno pré-selecionado
    if (r.nome === 'portalLogin') {
      if (ses) E.auth.sair();
      if (E.loginUI) E.loginUI.setRole('aluno');
      replaceHash('#/login');
      return { rota: { nome: 'login', params: [] }, ses: null, aviso: null };
    }

    // 1. Usuário não autenticado -> exige login antes de qualquer sessão
    if (!ses) {
      var tentouProtegida = r.nome !== 'login';
      replaceHash('#/login');
      return {
        rota: { nome: 'login', params: [] },
        ses: null,
        aviso: tentouProtegida ? 'Faça login para acessar o sistema.' : null
      };
    }

    // 2. Responsável com múltiplos filhos ainda não selecionou o aluno -> permanece na etapa de seleção
    if (ses.role === 'aluno' && ses.pendenteSelecaoAluno) {
      replaceHash('#/login');
      return { rota: { nome: 'login', params: [] }, ses: ses, aviso: null };
    }

    // 3. Usuário já autenticado tentando abrir #/login -> vai para seu próprio painel
    if (r.nome === 'login') {
      var home = E.auth.homePorRole(ses.role);
      replaceHash(home);
      return { rota: parse(), ses: ses, aviso: null };
    }

    // 4. Validação de isolamento por perfil (RBAC)
    var vAlvo = E.views[r.nome];
    var perfilAlvo = vAlvo ? vAlvo.perfil : null;
    var permitido = perfilAlvo === ses.role || (perfilAlvo === 'apoio' && (ses.role === 'prof' || ses.role === 'gestao'));
    if (!vAlvo || !permitido) {
      E.store.logAcesso(
        'Acesso negado a rota de outro perfil',
        location.hash || ('#/' + r.nome),
        false,
        ses.user ? ses.user.nome : 'Usuário',
        ses.roleLabel,
        { negado: true, responsavel_id: ses.responsavel ? ses.responsavel.id : null }
      );
      var destino = E.auth.homePorRole(ses.role);
      replaceHash(destino);
      return {
        rota: parse(),
        ses: ses,
        aviso: 'Acesso restrito ao perfil ' + ses.roleLabel + '. Use "Sair / Trocar Perfil" para entrar em outra conta.'
      };
    }

    return { rota: r, ses: ses, aviso: null };
  }

  app.render = function (opt) {
    opt = opt || {};
    var parsed = parse();
    var guard = resolverRotaProtegida(parsed);
    var r = guard.rota;
    var ses = guard.ses;

    var mudouRota = !app.view || app.nome !== r.nome || app.params.join('/') !== r.params.join('/');
    var v = E.views[r.nome] || E.views.login;
    if (app.view && app.view !== v && app.view.leave) app.view.leave();
    app.view = v; app.nome = r.nome; app.params = r.params;
    var perfil = v.perfil;
    if (perfil === 'prof') app.ultimoProf = location.hash || '#/turma';
    document.getElementById('topbar').innerHTML = topbar(perfil === 'apoio' ? (ses ? ses.role : 'prof') : perfil, ses);
    if (perfil !== 'apoio' && perfil !== 'login') app.perfilAnterior = perfil;
    var out = v.render.apply(v, r.params) || {};
    var stage = document.getElementById('stage');
    var scrollEl;

    if (perfil === 'login') {
      stage.innerHTML = '<div class="login-stage"><div class="login-stage-in">' + out.body + '</div><div class="toast-area wide-toast"></div></div>';
      if (!opt.keepScroll) window.scrollTo(0, 0);
    } else if (perfil === 'prof' || perfil === 'aluno') {
      var prevBody = stage.querySelector('.app-body');
      var prevScroll = prevBody && !mudouRota ? prevBody.scrollTop : 0;
      if (!stage.querySelector('.prof-stage')) {
        stage.innerHTML = '<div class="prof-stage"><aside class="explain" aria-label="Sobre esta tela"></aside>' +
          '<div class="phone"><div class="screen"><div class="statusbar"><span>9:41</span><span class="sb-ic"><i></i><i></i><i></i></span></div>' +
          '<header class="app-head"></header><main class="app-body" id="main"></main><div class="toast-area"></div><nav class="tabbar" aria-label="Navegação"></nav></div></div></div>';
      }
      var head = '';
      if (out.back) head += '<a class="hbtn" href="' + out.back + '" aria-label="Voltar">' + U.icon('back') + '</a>';
      head += '<div class="htitle"><h1>' + out.titulo + '</h1>' + (out.sub ? '<p>' + out.sub + '</p>' : '') + '</div>';
      if (out.acao) head += '<div class="hact">' + out.acao + '</div>';
      stage.querySelector('.app-head').innerHTML = head;
      stage.querySelector('.app-head').className = 'app-head' + (out.back ? ' has-back' : '');
      var body = stage.querySelector('.app-body');
      body.innerHTML = out.body;
      body.className = 'app-body' + (out.bodyClass ? ' ' + out.bodyClass : '');
      var nav = stage.querySelector('.tabbar');
      var esconderNav = perfil === 'aluno' && (v.semTabbar || !(E.auth && E.auth.atual()));
      nav.className = 'tabbar' + (esconderNav ? ' hidden' : '');
      nav.innerHTML = esconderNav ? '' : (perfil === 'aluno' ? tabbarAluno(v.tab) : tabbar(v.tab));
      stage.querySelector('.explain').innerHTML = explain(out.explain, perfil, ses);
      body.scrollTop = opt.keepScroll ? prevScroll : 0;
      scrollEl = body;
    } else {
      stage.innerHTML = '<div class="wide ' + (perfil === 'apoio' ? 'apoio' : 'gestao') + '"><div class="wide-in">' + out.body + '</div><div class="toast-area wide-toast"></div></div>';
      if (!opt.keepScroll) window.scrollTo(0, 0);
    }

    document.title = (out.doc || out.titulo || 'e-DUC').replace(/<[^>]+>/g, '') + ' · e-DUC (protótipo)';
    document.body.setAttribute('data-perfil', perfil);
    if (v.mount) v.mount(stage, scrollEl);
    var sc = scrollEl ? scrollEl.scrollTop : 0;
    stage.querySelectorAll('textarea.autogrow').forEach(ajustar);
    if (scrollEl) scrollEl.scrollTop = sc;

    if (guard.aviso) {
      app.toast(U.icon('lock') + ' ' + U.esc(guard.aviso));
    }
  };

  function ajustar(t) { t.style.height = 'auto'; t.style.height = (t.scrollHeight + 2) + 'px'; }

  app.toast = function (msg, tipo) {
    var area = document.querySelector('.toast-area');
    if (!area) return;
    var t = document.createElement('div');
    t.className = 'toast ' + (tipo || '');
    t.setAttribute('role', 'status');
    t.innerHTML = msg;
    area.appendChild(t);
    setTimeout(function () { t.classList.add('out'); }, 2600);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3100);
  };

  /* Ações globais */
  var GLOBAL = {
    sair: function () {
      var ses = E.auth && E.auth.sessao ? E.auth.sessao() : null;
      var ultimoRole = ses ? ses.role : 'prof';
      if (E.auth) E.auth.sair();
      if (E.loginUI) E.loginUI.setRole(ultimoRole);
      app.go('#/login');
      app.toast(U.icon('logout') + ' Sessão encerrada. Escolha um perfil para entrar.');
    },
    restaurar: function () {
      if (!window.confirm('Restaurar os dados originais do protótipo?\n\nRegistros, fechamentos, dossiês e sessão atual serão apagados.')) return;
      E.store.reset();
      if (E.reg) E.reg.limpar();
      if (E.pres) E.pres.limpar();
      if (E.portal) E.portal.limpar();
      if (E.mural) E.mural.limpar();
      if (E.fechamentoUI) E.fechamentoUI.limpar();
      if (E.notasUI) E.notasUI.limpar();
      if (E.loginUI) E.loginUI.limpar();
      app.go('#/login');
      app.toast(U.icon('check') + ' Dados originais restaurados.');
    }
  };

  function init() {
    E.store.load();
    E.charts.initTooltip();
    document.addEventListener('click', function (e) {
      var el = e.target.closest('[data-act]');
      if (!el) return;
      var act = el.getAttribute('data-act');
      var v = app.view;
      if (v && v.on && v.on[act]) { v.on[act].call(v, el, e); return; }
      if (GLOBAL[act]) { e.preventDefault(); GLOBAL[act](el, e); }
    });
    document.addEventListener('input', function (e) {
      if (e.target.classList && e.target.classList.contains('autogrow')) ajustar(e.target);
      var el = e.target.closest('[data-in]');
      if (!el || !app.view || !app.view.input) return;
      var f = app.view.input[el.getAttribute('data-in')];
      if (f) f.call(app.view, el, e);
    });
    document.addEventListener('change', function (e) {
      var el = e.target.closest('[data-chg]');
      if (!el || !app.view || !app.view.on) return;
      var f = app.view.on[el.getAttribute('data-chg')];
      if (f) f.call(app.view, el, e);
    });
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-act][tabindex]')) { e.preventDefault(); e.target.click(); }
    });
    window.addEventListener('hashchange', function () { app.render(); });
    if (!location.hash) {
      var sesIni = E.auth && E.auth.sessao ? E.auth.sessao() : null;
      replaceHash(sesIni && !sesIni.pendenteSelecaoAluno ? E.auth.homePorRole(sesIni.role) : '#/login');
    }
    app.render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
