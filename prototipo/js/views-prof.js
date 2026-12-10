/* e-DUC · telas do perfil Professora (Prof.ª Helena Duarte, 4º ano B) */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, ui = E.ui, S = E.SEED;
  var V = E.views = E.views || {};
  var TURMA = '4B';
  function st() { return E.store.state; }
  function save() { E.store.save(); }
  function nomeCurto(a) { var p = a.nome.split(' '); return p.length > 2 && p[1].length > 3 ? p[0] + ' ' + p[1] : p[0] + ' ' + p[p.length - 1][0] + '.'; }

  /* ================= 1. Minha turma ================= */
  var turmaUI = { filtro: 'todos', busca: '' };
  V.turma = {
    perfil: 'prof', tab: 'turma',
    render: function () {
      var alunos = Q.alunosTurma(TURMA), w = S.escola.semana;
      var regsW = Q.regsTurmaPeriodo(TURMA, w.ini, w.fim);
      var com = {}; regsW.forEach(function (r) { com[r.aluno] = 1; });
      var nCom = Object.keys(com).length, sem = alunos.length - nCom;
      var b = '';
      b += '<section class="card sum">';
      b += '<div class="sum-row"><div><div class="kpi">' + regsW.length + '</div><div class="kpi-lbl">registros esta semana</div></div>' +
        '<div class="sum-side"><b>' + nCom + '</b> de ' + alunos.length + ' alunos<br><span class="muted">com registro (' + U.dataCurta(w.ini) + ' a ' + U.dataCurta(w.fim) + ')</span></div></div>';
      b += E.charts.barra(nCom / alunos.length, 'teal');
      if (sem) b += '<button type="button" class="alert-line" data-act="soSem">' + U.icon('alert') + '<span><b>' + U.plural(sem, 'aluno ainda sem registro', 'alunos ainda sem registro') + '</b> esta semana</span>' + U.icon('chev') + '</button>';
      b += '</section>';
      var ph = Q.resumoPresencaDia(S.HOJE, TURMA);
      var phTxt = ph.salva
        ? '<b>' + ph.presentes + '/' + ph.total + ' presentes</b>' + (ph.faltas ? ' · ' + U.plural(ph.faltas, 'falta', 'faltas') : '') + (ph.atrasos ? ' · ' + U.plural(ph.atrasos, 'atraso', 'atrasos') : '') + (ph.justificadas ? ' · ' + U.plural(ph.justificadas, 'justificada', 'justificadas') : '')
        : '<b>Chamada pendente</b> · toque para registrar em segundos';
      b += '<a class="pres-banner ' + (ph.salva ? 'ok' : 'pend') + '" href="#/presenca">' +
        '<span class="pb-ic">' + U.icon('calendar') + '</span>' +
        '<span class="pb-txt"><small>Presença de hoje (' + U.dataDia(S.HOJE) + ')</small><span>' + phTxt + '</span></span>' +
        U.icon('chev', 'chev') + '</a>';
      var postsProf = Q.postsVisiveis({ role: 'professora', id: 'helena' });
      var postsFam = postsProf.filter(function (p) { return p.author_role === 'responsavel'; }).length;
      b += '<a class="pres-banner ok mural-banner" href="#/mural">' +
        '<span class="pb-ic">' + U.icon('feed') + '</span>' +
        '<span class="pb-txt"><small>Mural da turma (fotos, vídeos e documentos)</small><span><b>' + U.plural(postsProf.length, 'postagem', 'postagens') + '</b>' + (postsFam ? ' · ' + U.plural(postsFam, 'enviada por responsável', 'enviadas por responsáveis') : '') + '</span></span>' +
        U.icon('chev', 'chev') + '</a>';
      b += '<div class="qa"><a class="btn primary" href="#/registrar">' + U.icon('plus') + 'Registro rápido</a><a class="btn" href="#/lote">' + U.icon('layers') + 'Registro em lote</a></div>';
      b += '<div class="search">' + U.icon('search') + '<input type="search" data-in="busca" placeholder="Buscar aluno" aria-label="Buscar aluno" value="' + U.esc(turmaUI.busca) + '"></div>';
      b += '<div class="seg" role="group" aria-label="Filtro"><button type="button" data-act="filtroTurma" data-f="todos" class="' + (turmaUI.filtro === 'todos' ? 'on' : '') + '">Todos (' + alunos.length + ')</button>' +
        '<button type="button" data-act="filtroTurma" data-f="sem" class="' + (turmaUI.filtro === 'sem' ? 'on' : '') + '">Sem registro na semana (' + sem + ')</button></div>';
      b += '<ul class="alist" id="alist">';
      alunos.forEach(function (a) {
        var regs = Q.regsAluno(a.id), ult = regs[0];
        var semReg = !com[a.id];
        var dot = semReg ? '<i class="dot-att" title="Sem registro esta semana"></i>' : '';
        var sub = semReg ? '<span class="t-att-txt">Sem registro esta semana</span>' + (ult ? ' · último ' + U.dataCurta(ult.data) : '') :
          'Último: ' + U.dataCurta(ult.data) + ' · ' + E.DIM[ult.dim].nome;
        var stHoje = ph.salva ? Q.statusPresenca(S.HOJE, a.id).s : 'P';
        var pTag = stHoje === 'F' ? '<span class="pres-pill st-F" title="Falta hoje">Falta</span>'
          : (stHoje === 'A' ? '<span class="pres-pill st-A" title="Atraso hoje">Atraso</span>'
          : (stHoje === 'J' ? '<span class="pres-pill st-J" title="Falta justificada hoje">Justif.</span>' : ''));
        var badges = pTag + (a.atencoes.length ? '<span class="mini-badge sens" title="Atenção de saúde">' + U.icon('cross', 'ic-xs') + '</span>' : '') +
          (Q.sinais(a.id).length ? '<span class="mini-badge att" title="Sinais de atenção">' + U.icon('alert', 'ic-xs') + '</span>' : '');
        b += '<li class="arow" data-nome="' + U.esc(a.nome.toLowerCase()) + '" data-sem="' + (semReg ? 1 : 0) + '">' +
          '<a class="arow-main" href="#/aluno/' + a.id + '">' + U.avatar(a, '', dot) + '<span class="arow-txt"><b>' + U.esc(a.nome) + '</b><small>' + sub + '</small></span>' + badges + '</a>' +
          '<a class="arow-add" href="#/registrar/' + a.id + '" data-act="startFlow" data-id="' + a.id + '" aria-label="Registro rápido para ' + U.esc(a.nome) + '">' + U.icon('plus') + '</a></li>';
      });
      b += '</ul><p class="empty hidden" id="alistEmpty">Nenhum aluno encontrado.</p>';
      return {
        titulo: '4º ano B', sub: 'Prof.ª Helena Duarte · 2026 · ' + U.dataDia(S.HOJE), body: b,
        explain: { passo: 'Registrar', titulo: 'Minha turma', texto: 'O ponto de partida do dia: a professora vê quem ainda não recebeu nenhum registro na semana e registra com um toque no <b>+</b>. Tocar no nome abre a linha do tempo do aluno.' }
      };
    },
    mount: function () { aplicarFiltroTurma(); },
    on: {
      filtroTurma: function (el) { turmaUI.filtro = el.getAttribute('data-f'); document.querySelectorAll('.seg button').forEach(function (b) { b.classList.toggle('on', b === el); }); aplicarFiltroTurma(); },
      soSem: function () { turmaUI.filtro = 'sem'; E.app.render({ keepScroll: true }); var l = document.getElementById('alist'); if (l) l.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
      startFlow: function (el) { E.reg.start(el.getAttribute('data-id')); }
    },
    input: { busca: function (el) { turmaUI.busca = el.value; aplicarFiltroTurma(); } }
  };
  function aplicarFiltroTurma() {
    var q = turmaUI.busca.trim().toLowerCase(), n = 0;
    document.querySelectorAll('#alist .arow').forEach(function (li) {
      var ok = (!q || li.getAttribute('data-nome').indexOf(q) >= 0) && (turmaUI.filtro === 'todos' || li.getAttribute('data-sem') === '1');
      li.classList.toggle('hidden', !ok); if (ok) n++;
    });
    var e = document.getElementById('alistEmpty'); if (e) e.classList.toggle('hidden', n > 0);
  }

  /* ================= 2. Registro rápido ================= */
  var RF = null, ticker = null;
  E.reg = {
    start: function (id) { RF = { aluno: id, step: 'dim', dim: null, sel: [], detalhe: false, nota: '', ditado: false, t0: performance.now(), taps: 1 }; },
    limpar: function () { RF = null; }
  };
  function tap() { if (RF) RF.taps++; }
  function tempo() { return RF ? performance.now() - RF.t0 : 0; }
  var DITADO = {
    'leitura': 'Leu o texto em voz alta com boa entonação e entendeu a história.',
    'escrita': 'Revisou o próprio texto e corrigiu a pontuação sem ajuda.',
    'matemática': 'Resolveu os problemas de frações desenhando antes de calcular.',
    'participação': 'Participou da correção coletiva e explicou como pensou.',
    'avanço': 'Mostrou avanço em relação à semana passada.',
    'dificuldade': 'Teve dificuldade na atividade e precisou de apoio individual.',
    apr: 'Participou bem da atividade de hoje.',
    com: 'Trabalhou bem com o grupo na atividade de hoje.',
    soc: 'Participou da roda de conversa com tranquilidade e ouviu os colegas.',
    sau: 'Reclamou de dor de cabeça depois do recreio. Família avisada.',
    fam: 'Conversei com a família na saída sobre a tarefa de casa.'
  };

  function progresso(step) {
    var s = ['Aluno', 'Dimensão', 'Marcador'], idx = { dim: 1, marc: 2, done: 3 }[step];
    return '<div class="rf-prog"><ol>' + s.map(function (x, i) {
      return '<li class="' + (i < idx ? 'ok' : (i === idx ? 'cur' : '')) + '"><span>' + (i < idx ? U.icon('check', 'ic-xs') : (i + 1)) + '</span>' + x + '</li>';
    }).join('') + '</ol>' + (step !== 'done' ? '<span class="rf-timer" id="rfTimer" aria-live="off">' + U.icon('clock', 'ic-xs') + '<b>' + U.seg(tempo()) + '</b> s</span>' : '') + '</div>';
  }

  V.registrar = {
    perfil: 'prof', tab: 'registrar',
    render: function (id) {
      if (!id) return this.grade();
      var a = Q.aluno(id);
      if (!a) return this.grade();
      if (!RF || RF.aluno !== id) E.reg.start(id);
      var b = '', d = RF.dim && E.DIM[RF.dim];
      var ex = { passo: 'Registrar', hip: ['H1 (crítica)', 'a professora registra durante a aula, se o registro couber em poucos segundos.'], titulo: 'Registro rápido', texto: 'Três toques, sem digitar: <b>aluno → dimensão → marcador</b>. O cronômetro mede cada registro e alimenta o modo teste. Nota e ditado são opcionais.' };
      if (RF.step === 'done') return this.feito(a, ex);
      b += progresso(RF.step);
      b += '<div class="rf-aluno">' + U.avatar(a, 'lg') + '<div><b>' + U.esc(a.nome) + '</b><small>4º ano B' + (a.atencoes.length ? ' · <span class="t-sens-txt">' + U.icon('cross', 'ic-xs') + ' ' + U.esc(a.atencoes[0].tipo) + '</span>' : '') + '</small></div>' +
        '<a class="link sm" href="#/registrar" data-act="trocarAluno">Trocar</a></div>';
      if (RF.step === 'dim') {
        b += '<h2 class="rf-q">O que você observou?</h2><div class="dim-grid">';
        E.DIMS.forEach(function (dd) {
          b += '<button type="button" class="dim-btn dim-' + dd.k + '" data-act="dim" data-k="' + dd.k + '">' + U.icon(dd.icon) + '<span><b>' + dd.nome + '</b><small>' + (dd.sensivel ? U.icon('lock', 'ic-xs') + 'dado sensível' : dd.marc.slice(0, 3).join(', ') + '…') + '</small></span></button>';
        });
        b += '</div>';
      } else {
        b += '<div class="rf-dimline">' + ui.dimTag(RF.dim) + '<button type="button" class="link sm" data-act="voltarDim">Trocar dimensão</button></div>';
        b += '<h2 class="rf-q">' + (RF.detalhe ? 'Selecione um ou mais marcadores' : 'Toque no marcador para salvar') + '</h2>';
        b += '<div class="marc-grid' + (RF.detalhe ? ' multi' : '') + '">';
        d.marc.forEach(function (m) {
          var t = E.MARC_TOM[m], on = RF.sel.indexOf(m) >= 0;
          b += '<button type="button" class="marc-btn t-' + t + (on ? ' on' : '') + '" data-act="marc" data-m="' + U.esc(m) + '" aria-pressed="' + on + '"><i></i><span>' + U.esc(m) + '</span>' + (RF.detalhe ? '<em class="chk">' + U.icon('check', 'ic-xs') + '</em>' : '') + '</button>';
        });
        b += '</div><p class="tone-legend"><span><i class="t-positivo"></i>positivo</span><span><i class="t-neutro"></i>neutro</span><span><i class="t-atencao"></i>atenção</span></p>';
        if (!RF.detalhe) {
          b += '<button type="button" class="more-btn" data-act="detalhe">' + U.icon('edit') + '<span>Adicionar nota ou combinar marcadores <small>(opcional)</small></span></button>';
        } else {
          var tom = RF.sel.length ? E.tomDe(RF.sel) : null;
          b += '<div class="nota-box"><label for="rfNota">Nota curta <span class="muted">(opcional)</span></label>' +
            '<div class="nota-wrap"><textarea id="rfNota" data-in="nota" rows="3" maxlength="280" placeholder="Ex.: resolveu sozinho o desafio de frações">' + U.esc(RF.nota) + '</textarea>' +
            '<button type="button" class="mic" data-act="ditado" aria-label="Ditar nota (simulado)">' + U.icon('mic') + '</button></div>' +
            '<p class="hint" id="micHint">Toque no microfone para ditar (simulado no protótipo).</p></div>';
          b += '<div class="rf-save"><span>' + (tom ? 'Tom: ' + ui.tomTag(tom) : '<span class="muted">Escolha ao menos um marcador</span>') + '</span>' +
            '<button type="button" class="btn primary" data-act="salvar" ' + (RF.sel.length ? '' : 'disabled') + '>' + U.icon('check') + 'Salvar</button></div>';
          b += '<button type="button" class="link sm center" data-act="detalhe">Voltar ao modo rápido</button>';
        }
      }
      return { titulo: 'Registro rápido', sub: 'Durante a aula', back: '#/turma', body: b, bodyClass: 'rf', explain: ex };
    },
    grade: function () {
      var alunos = Q.alunosTurma(TURMA), w = S.escola.semana;
      var b = '<p class="lead">Toque no aluno para começar. <b>3 toques, sem digitar.</b></p>';
      b += '<a class="lote-cta" href="#/lote">' + U.icon('layers') + '<span><b>A turma toda</b><small>Registro em lote com exceções</small></span>' + U.icon('chev') + '</a>';
      b += '<div class="agrid">';
      alunos.forEach(function (a) {
        var semReg = !Q.regsSemanaAluno(a.id).length;
        b += '<a class="atile" href="#/registrar/' + a.id + '" data-act="startFlow" data-id="' + a.id + '">' + U.avatar(a, 'lg', semReg ? '<i class="dot-att"></i>' : '') + '<span>' + U.esc(nomeCurto(a)) + '</span></a>';
      });
      b += '</div><p class="legend-line"><i class="dot-att static"></i> sem registro esta semana (' + U.dataCurta(w.ini) + ' a ' + U.dataCurta(w.fim) + ')</p>';
      return {
        titulo: 'Registro rápido', sub: 'Quem você quer registrar?', body: b,
        explain: { passo: 'Registrar', hip: ['H1 (crítica)', 'a professora registra durante a aula, se o registro couber em poucos segundos.'], titulo: 'Registro rápido: escolher o aluno', texto: 'O cronômetro começa no toque no aluno. Os pontos âmbar mostram quem ainda não tem registro na semana, para a atenção ficar bem distribuída pela turma.' }
      };
    },
    feito: function (a, ex) {
      var r = st().registros.filter(function (x) { return x.id === RF.savedId; })[0];
      var b = progresso('done');
      b += '<div class="done"><div class="done-ic">' + U.icon('check') + '</div><h2>Registrado em ' + U.seg(RF.dur) + ' s</h2>' +
        '<p>' + U.plural(RF.taps, 'toque', 'toques') + (RF.nota ? ' · com nota' : ' · sem digitar') + (RF.ditado ? ' (ditado)' : '') + '</p></div>';
      if (r) b += '<div class="done-reg"><div class="rf-aluno slim">' + U.avatar(a) + '<b>' + U.esc(a.nome) + '</b></div>' + ui.regCard(r) + '</div>';
      b += '<div class="done-actions"><a class="btn primary block" href="#/registrar" data-act="outro">' + U.icon('users') + 'Registrar outro aluno</a>' +
        '<button type="button" class="btn block" data-act="maisUm">' + U.icon('plus') + 'Mais um registro para ' + U.primeiro(a.nome) + '</button>' +
        '<div class="row2"><a class="btn ghost" href="#/aluno/' + a.id + '">' + U.icon('timeline') + 'Linha do tempo</a><button type="button" class="btn ghost" data-act="desfazer">' + U.icon('undo') + 'Desfazer</button></div></div>';
      return { titulo: 'Registro salvo', sub: 'Durante a aula', back: '#/turma', body: b, bodyClass: 'rf', explain: ex };
    },
    mount: function () {
      clearInterval(ticker);
      if (RF && RF.step !== 'done' && document.getElementById('rfTimer')) {
        ticker = setInterval(function () {
          var el = document.querySelector('#rfTimer b');
          if (!el || !RF) { clearInterval(ticker); return; }
          el.textContent = U.seg(tempo());
        }, 100);
      }
    },
    leave: function () { clearInterval(ticker); },
    on: {
      startFlow: function (el) { E.reg.start(el.getAttribute('data-id')); },
      trocarAluno: function () { RF = null; },
      dim: function (el) { tap(); RF.dim = el.getAttribute('data-k'); RF.step = 'marc'; RF.sel = []; E.app.render({ keepScroll: true }); },
      voltarDim: function () { tap(); RF.step = 'dim'; RF.sel = []; E.app.render(); },
      detalhe: function () { tap(); RF.detalhe = !RF.detalhe; E.app.render({ keepScroll: true }); },
      marc: function (el) {
        tap();
        var m = el.getAttribute('data-m');
        if (!RF.detalhe) { RF.sel = [m]; salvar(); return; }
        var i = RF.sel.indexOf(m); if (i >= 0) RF.sel.splice(i, 1); else RF.sel.push(m);
        var ta = document.getElementById('rfNota'); if (ta) RF.nota = ta.value;
        E.app.render({ keepScroll: true });
      },
      ditado: function (el) {
        tap();
        if (el.classList.contains('rec')) return;
        el.classList.add('rec');
        var hint = document.getElementById('micHint'); if (hint) hint.textContent = 'Ouvindo…';
        var frase = DITADO[RF.sel[0]] || DITADO[RF.dim];
        setTimeout(function () {
          var ta = document.getElementById('rfNota'); if (!ta) return;
          var base = ta.value ? ta.value.replace(/\s*$/, ' ') : '', i = 0;
          var it = setInterval(function () {
            i += 2; ta.value = base + frase.slice(0, i); RF.nota = ta.value;
            if (i >= frase.length) { clearInterval(it); el.classList.remove('rec'); RF.ditado = true; if (hint) hint.textContent = 'Texto ditado — revise se quiser.'; }
          }, 25);
        }, 900);
      },
      salvar: function () { tap(); var ta = document.getElementById('rfNota'); if (ta) RF.nota = ta.value; salvar(); },
      outro: function () { RF = null; },
      maisUm: function () { E.reg.start(RF.aluno); E.app.render(); },
      desfazer: function () {
        var id = RF.savedId;
        st().registros = st().registros.filter(function (r) { return r.id !== id; });
        st().testLog.forEach(function (t) { if (t.regId === id) t.desfeito = true; });
        save();
        var aluno = RF.aluno; RF = null;
        E.app.toast(U.icon('undo') + ' Registro desfeito.');
        E.app.go('#/registrar/' + aluno);
      }
    },
    input: { nota: function (el) { if (RF) RF.nota = el.value; } }
  };

  function salvar() {
    if (!RF || !RF.sel.length) return;
    var dur = tempo();
    var id = E.store.novoId();
    var nota = (RF.nota || '').trim();
    var reg = { id: id, aluno: RF.aluno, data: S.HOJE, hora: U.agoraHora(), autora: 'helena', dim: RF.dim, marc: RF.sel.slice(), nota: nota, tom: null, origem: 'rapido' };
    st().registros.push(reg);
    st().testLog.push({
      regId: id, aluno: Q.aluno(RF.aluno).nome, quando: new Date().toISOString(), duracao_ms: Math.round(dur), toques: RF.taps,
      modo: RF.detalhe ? 'detalhado' : 'rápido', dimensao: E.DIM[RF.dim].nome, marcadores: RF.sel.join(' + '), com_nota: !!nota, ditado: RF.ditado, participante: st().participante || ''
    });
    save();
    RF.step = 'done'; RF.dur = dur; RF.savedId = id; RF.nota = nota;
    E.app.render();
  }

  /* ================= 3. Registro em lote ================= */
  var LS = null;
  function novoLote() {
    var exc = {};
    var pHoje = Q.presencaDia(S.HOJE);
    if (pHoje && pHoje.salva && pHoje.registros) {
      Object.keys(pHoje.registros).forEach(function (id) {
        var s = pHoje.registros[id] && pHoje.registros[id].s;
        if (s === 'F' || s === 'J') exc[id] = 'aus';
      });
    }
    return { atividade: 'Atividade em grupo', dim: 'com', marc: 'colaborou', exc: exc, excMarc: 'desatenção', t0: performance.now(), taps: 0, feito: null };
  }
  var EXC_PADRAO = { apr: 'dificuldade', com: 'desatenção', soc: 'ansioso' };
  V.lote = {
    perfil: 'prof', tab: 'registrar',
    render: function () {
      if (!LS) LS = novoLote();
      var ex = { passo: 'Registrar', hip: ['H1 (crítica)', 'registrar a turma inteira de uma vez reduz o trabalho fora da sala.'], titulo: 'Registro em lote', texto: 'Para atividades coletivas: um registro para <b>a turma toda</b>, marcando só as exceções. Cada aluno recebe o registro na própria linha do tempo.' };
      var alunos = Q.alunosTurma(TURMA);
      if (LS.feito) {
        var f = LS.feito;
        var bd = '<div class="done"><div class="done-ic">' + U.icon('check') + '</div><h2>' + f.n + ' registros em ' + U.seg(f.dur) + ' s</h2><p>' + (f.n - f.e) + ' com “' + U.esc(f.marc) + '” · ' + U.plural(f.e, 'exceção', 'exceções') + (f.aus ? ' · ' + f.aus + ' sem registro' : '') + '</p></div>' +
          '<div class="card"><p class="muted">“' + U.esc(f.atividade) + '” agora aparece na linha do tempo de cada aluno, com a marca <b>lote</b>.</p></div>' +
          '<div class="done-actions"><a class="btn primary block" href="#/turma">' + U.icon('users') + 'Voltar à turma</a><button type="button" class="btn block" data-act="novoLote">' + U.icon('layers') + 'Novo registro em lote</button></div>';
        return { titulo: 'Registro em lote', sub: 'Salvo', back: '#/turma', body: bd, explain: ex };
      }
      var nExc = 0, nAus = 0;
      Object.keys(LS.exc).forEach(function (k) { if (LS.exc[k] === 'exc') nExc++; else if (LS.exc[k] === 'aus') nAus++; });
      var b = '<section class="card"><div class="card-h"><h3>1. O que aconteceu?</h3></div>';
      b += '<div class="chips wrap">' + ['Atividade em grupo', 'Leitura compartilhada', 'Avaliação de frações', 'Roda de conversa'].map(function (t) {
        return '<button type="button" class="fchip' + (LS.atividade === t ? ' on' : '') + '" data-act="ativ" data-t="' + t + '">' + t + '</button>';
      }).join('') + '</div>';
      b += '<label class="lbl" for="loteAtiv">Descrição <span class="muted">(opcional)</span></label><input id="loteAtiv" class="inp" data-in="ativ" value="' + U.esc(LS.atividade) + '">';
      b += '<div class="lbl">Dimensão</div><div class="seg tight">' + ['apr', 'com', 'soc'].map(function (k) {
        return '<button type="button" data-act="loteDim" data-k="' + k + '" class="' + (LS.dim === k ? 'on' : '') + '">' + E.DIM[k].nome + '</button>';
      }).join('') + '</div>';
      b += '<div class="lbl">Marcador para a turma</div><div class="chips wrap">' + E.DIM[LS.dim].marc.map(function (m) {
        return '<button type="button" class="mpick t-' + E.MARC_TOM[m] + (LS.marc === m ? ' on' : '') + '" data-act="loteMarc" data-m="' + U.esc(m) + '"><i></i>' + U.esc(m) + '</button>';
      }).join('') + '</div></section>';
      b += '<section class="card"><div class="card-h"><h3>2. Quem fugiu do padrão?</h3><span class="muted sm">toque para marcar</span></div>';
      b += '<div class="lbl">Marcador das exceções</div><div class="chips wrap">' + E.DIM[LS.dim].marc.filter(function (m) { return m !== LS.marc; }).map(function (m) {
        return '<button type="button" class="mpick t-' + E.MARC_TOM[m] + (LS.excMarc === m ? ' on' : '') + '" data-act="excMarc" data-m="' + U.esc(m) + '"><i></i>' + U.esc(m) + '</button>';
      }).join('') + '</div>';
      b += '<ul class="lote-list">';
      alunos.forEach(function (a) {
        var s = LS.exc[a.id] || 'ok';
        var lbl = s === 'ok' ? LS.marc : (s === 'exc' ? LS.excMarc + ' (exceção)' : 'sem registro (ausente)');
        b += '<li><button type="button" class="lote-row s-' + s + '" data-act="toggleExc" data-id="' + a.id + '">' + U.avatar(a, 'sm') + '<span class="lr-txt"><b>' + U.esc(a.nome) + '</b><small>' + U.esc(lbl) + '</small></span><span class="lr-state">' + (s === 'ok' ? U.icon('check') : (s === 'exc' ? U.icon('alert') : U.icon('x'))) + '</span></button></li>';
      });
      b += '</ul><p class="hint">1º toque: exceção · 2º toque: ausente · 3º toque: volta ao padrão.</p></section>';
      var n = alunos.length - nAus;
      b += '<div class="sticky-save"><div><b>' + n + ' registros</b><small>' + (n - nExc) + ' padrão · ' + U.plural(nExc, 'exceção', 'exceções') + (nAus ? ' · ' + nAus + ' ausente' + (nAus > 1 ? 's' : '') : '') + '</small></div><button type="button" class="btn primary" data-act="salvarLote">' + U.icon('check') + 'Salvar</button></div>';
      return { titulo: 'Registro em lote', sub: 'A turma toda · 4º ano B', back: '#/registrar', body: b, bodyClass: 'has-sticky', explain: ex };
    },
    on: {
      ativ: function (el) { LS.taps++; LS.atividade = el.getAttribute('data-t'); E.app.render({ keepScroll: true }); },
      loteDim: function (el) { LS.taps++; LS.dim = el.getAttribute('data-k'); LS.marc = E.DIM[LS.dim].marc.filter(function (m) { return E.MARC_TOM[m] === 'positivo'; })[0] || E.DIM[LS.dim].marc[0]; LS.excMarc = EXC_PADRAO[LS.dim]; LS.exc = {}; E.app.render({ keepScroll: true }); },
      loteMarc: function (el) { LS.taps++; LS.marc = el.getAttribute('data-m'); if (LS.excMarc === LS.marc) LS.excMarc = E.DIM[LS.dim].marc.filter(function (m) { return m !== LS.marc; })[0]; E.app.render({ keepScroll: true }); },
      excMarc: function (el) { LS.taps++; LS.excMarc = el.getAttribute('data-m'); E.app.render({ keepScroll: true }); },
      toggleExc: function (el) {
        LS.taps++;
        var id = el.getAttribute('data-id'), s = LS.exc[id] || 'ok';
        LS.exc[id] = s === 'ok' ? 'exc' : (s === 'exc' ? 'aus' : 'ok');
        if (LS.exc[id] === 'ok') delete LS.exc[id];
        E.app.render({ keepScroll: true });
      },
      salvarLote: function () {
        var dur = performance.now() - LS.t0, alunos = Q.alunosTurma(TURMA), n = 0, e = 0, aus = 0, hora = U.agoraHora();
        alunos.forEach(function (a) {
          var s = LS.exc[a.id] || 'ok';
          if (s === 'aus') { aus++; return; }
          var m = s === 'exc' ? LS.excMarc : LS.marc;
          if (s === 'exc') e++;
          st().registros.push({ id: E.store.novoId(), aluno: a.id, data: S.HOJE, hora: hora, autora: 'helena', dim: LS.dim, marc: [m], nota: LS.atividade + (s === 'exc' ? ' — exceção' : ''), tom: null, origem: 'lote' });
          n++;
        });
        st().testLog.push({ regId: 'lote', aluno: 'Turma toda (' + n + ' alunos)', quando: new Date().toISOString(), duracao_ms: Math.round(dur), toques: LS.taps + 1, modo: 'lote', dimensao: E.DIM[LS.dim].nome, marcadores: LS.marc + ' / exceções: ' + LS.excMarc, com_nota: !!LS.atividade, ditado: false, participante: st().participante || '', qtd: n });
        save();
        LS.feito = { n: n, e: e, aus: aus, dur: dur, marc: LS.marc, atividade: LS.atividade };
        E.app.render();
      },
      novoLote: function () { LS = novoLote(); E.app.render(); }
    },
    input: { ativ: function (el) { LS.atividade = el.value; } },
    leave: function () { if (LS && LS.feito) LS = null; }
  };

  /* ================= 4. Aluno · linha do tempo ================= */
  var tlFiltro = { id: null, f: 'todas', respTexto: '' };
  V.aluno = {
    perfil: 'prof', tab: 'turma',
    render: function (id) {
      var a = Q.aluno(id);
      if (!a) return { titulo: 'Aluno não encontrado', back: '#/turma', body: '<p class="empty">Aluno não encontrado.</p>' };
      if (tlFiltro.id !== id) tlFiltro = { id: id, f: 'todas', respTexto: '' };
      var regs = Q.regsAluno(id);
      var profs = {}; regs.forEach(function (r) { if (r.autora !== 'carla') profs[r.autora] = 1; });
      var minha = a.turma === TURMA;
      var b = '<section class="card prof-card">' + U.avatar(a, 'xl') + '<div class="pc-txt"><h2>' + U.esc(a.nome) + '</h2><p>' + (minha ? '4º ano B' : '4º ano A → <b>5º ano A em 2027</b>') + ' · ' + (a.desde < 2026 ? 'na escola desde ' + a.desde : 'chegou em 2026') + '</p>' +
        '<p class="muted sm">Responsável: ' + U.esc(a.resp) + ' (' + a.respRel + ')</p></div></section>';
      b += '<div class="stat-row"><div><b>' + regs.length + '</b><span>registros</span></div><div><b>' + a.hist.length + '</b><span>' + (a.hist.length > 1 ? 'anos' : 'ano') + '</span></div><div><b>' + Object.keys(profs).length + '</b><span>professoras</span></div></div>';
      if (minha) {
        b += '<div class="qa"><a class="btn primary" href="#/registrar/' + a.id + '" data-act="startFlow" data-id="' + a.id + '">' + U.icon('plus') + 'Registrar</a><a class="btn" href="#/fechamento/' + a.id + '">' + U.icon('clip') + 'Fechamento</a></div>';
        b += '<a class="btn ghost block" style="margin-top:0;margin-bottom:12px" href="#/mural/' + a.id + '">' + U.icon('feed') + 'Abrir mural privado de ' + U.esc(U.primeiro(a.nome)) + '</a>';
      } else b += '<div class="note-info">' + U.icon('eye') + '<span>Acesso de leitura liberado pela coordenação para a passagem de turma 2027.</span></div>';
      b += ui.atencoesCard(a);
      if (minha) {
        var pa = Q.resumoPresencaAluno(a.id);
        if (pa.dias) {
          var pct = Math.round(pa.taxa * 100);
          b += '<section class="card pres-al-card"><div class="card-h"><h3>' + U.icon('calendar') + 'Frequência</h3><a class="link sm" href="#/presenca">Abrir chamada</a></div>' +
            '<div class="pres-al-top"><div><b class="' + (pct < 80 ? 't-att-txt' : '') + '">' + pct + '%</b><span class="muted sm"> em ' + U.plural(pa.dias, 'dia registrado', 'dias registrados') + '</span></div>' +
            '<span class="muted sm">' + pa.presentes + ' P · ' + pa.faltas + ' F · ' + pa.atrasos + ' A' + (pa.justificadas ? ' · ' + pa.justificadas + ' J' : '') + '</span></div>' +
            '<div class="pres-hist">' + pa.hist.slice(0, 6).map(function (h) {
              return '<a class="ph-chip st-' + h.s + '" href="#/presenca/' + h.data + '" title="' + U.esc(E.PRES_STATUS[h.s].nome + (h.obs ? ' — ' + h.obs : '')) + '"><span>' + U.dataCurta(h.data) + '</span><b>' + h.s + '</b></a>';
            }).join('') + '</div></section>';
        }
      }
      b += ui.funcionaCard(a);
      var respsAl = Q.responsaveisDoAluno(a.id);
      var intsAl = Q.interacoesAluno(a.id);
      if (respsAl.length || intsAl.length) {
        b += '<section class="card fam-audit"><div class="card-h"><h3>' + U.icon('msg') + 'Interações da família</h3><span class="muted sm">' + U.plural(respsAl.length, 'responsável', 'responsáveis') + '</span></div>';
        if (respsAl.length) {
          b += '<div class="chips wrap" style="margin-bottom:10px">' + respsAl.map(function (x) {
            return '<span class="mini-chip">' + U.icon('user', 'ic-xs') + '<b>' + U.esc(x.responsavel.nome) + '</b> · ' + U.esc(x.vinculo.parentesco) + ' <code class="sig-id">' + U.esc(x.responsavel.id) + '</code></span>';
          }).join('') + '</div>';
        }
        if (intsAl.length) {
          b += '<div class="audit-feed">' + intsAl.slice().reverse().slice(0, 5).map(function (it) {
            var isFam = it.origem === 'responsavel';
            var autor = isFam
              ? 'Enviado por: <b>' + U.esc(it.responsavel_nome) + '</b> (' + U.esc(it.parentesco) + ') <code class="sig-id">' + U.esc(it.responsavel_id) + '</code>'
              : U.esc(it.autora_nome || 'Escola') + (it.lido_por && it.lido_por.length ? ' · <span class="t-ok-txt">lido por ' + it.lido_por.map(function (l) { return U.esc(l.nome) + ' (' + U.esc(l.parentesco) + ')'; }).join(', ') + '</span>' : (it.tipo === 'comunicado' ? ' · <span class="muted">ainda não lido</span>' : ''));
            return '<div class="af-item ' + (isFam ? 'from-fam' : 'from-esc') + '">' +
              '<div class="af-top"><span class="af-tag">' + (it.tipo === 'justificativa' ? 'Justificativa' : (it.tipo === 'comunicado' ? 'Comunicado' : 'Mensagem')) + '</span><time>' + U.dataCurta(it.data) + (it.hora ? ' · ' + it.hora : '') + '</time></div>' +
              '<p>' + U.esc(it.texto) + '</p><small>' + autor + '</small></div>';
          }).join('') + '</div>';
        }
        if (minha) {
          b += '<div class="prof-reply"><input type="text" class="pres-obs-inp" data-in="profRespTxt" maxlength="280" placeholder="Responder à família pelo canal auditado..." value="' + U.esc(tlFiltro.respTexto) + '">' +
            '<button type="button" class="btn sm primary" data-act="profRespEnviar">' + U.icon('send', 'ic-xs') + 'Enviar</button></div>';
        }
        b += '</section>';
      }
      b += '<section class="card"><div class="card-h"><h3>Evolução por dimensão</h3><span class="muted sm">por trimestre</span></div>' + E.charts.evolucaoAluno(a, regs) + '</section>';
      b += '<h3 class="sec-title">Linha do tempo</h3>';
      b += '<div id="tlFiltros">' + ui.filtros(regs, tlFiltro.f) + '</div>';
      b += '<div id="tlList">' + ui.timelineLista(a, regs, tlFiltro.f) + '</div>';
      return {
        titulo: U.esc(a.nome), sub: 'Linha do tempo · ' + a.hist[0].ano + '–2026', back: minha ? '#/turma' : '#/passagem/2027', body: b,
        explain: { passo: 'Preservar', hip: ['H2', 'o histórico preservado é útil quando o aluno muda de turma e de professora.'], titulo: 'Linha do tempo longitudinal', texto: 'Tudo o que foi registrado sobre o aluno desde que entrou na escola, agrupado por ano, turma e professora. A seção <b>Interações da família</b> mostra exatamente qual responsável (nome, parentesco e ID) enviou cada mensagem ou leu cada comunicado.' }
      };
    },
    on: {
      filtro: function (el) {
        tlFiltro.f = el.getAttribute('data-f');
        var a = Q.aluno(tlFiltro.id), regs = Q.regsAluno(a.id);
        document.getElementById('tlFiltros').innerHTML = ui.filtros(regs, tlFiltro.f);
        document.getElementById('tlList').innerHTML = ui.timelineLista(a, regs, tlFiltro.f);
      },
      startFlow: function (el) { E.reg.start(el.getAttribute('data-id')); },
      profRespEnviar: function () {
        var r = E.auth.enviarDaEscola(tlFiltro.id, 'mensagem', null, tlFiltro.respTexto, 'helena');
        if (!r.ok) { E.app.toast(U.icon('alert') + ' Escreva uma mensagem para enviar.'); return; }
        tlFiltro.respTexto = '';
        E.app.toast(U.icon('check') + ' Mensagem enviada aos responsáveis vinculados.');
        E.app.render({ keepScroll: true });
      }
    },
    input: {
      profRespTxt: function (el) { tlFiltro.respTexto = el.value; }
    }
  };

  /* ================= 5. Fechamento do período ================= */
  var fechUI = { filtro: 'pendentes' };
  V.fechamento = {
    perfil: 'prof', tab: 'fechamento',
    render: function () {
      var alunos = Q.alunosTurma(TURMA), t = S.escola.trimestre;
      var concl = alunos.filter(function (a) { return Q.fechamento(a.id).status === 'concluido'; }).length;
      var b = '<section class="card sum"><div class="sum-row"><div><div class="kpi">' + concl + '<span class="kpi-of">/' + alunos.length + '</span></div><div class="kpi-lbl">fechamentos concluídos</div></div>' +
        '<div class="sum-side">' + t.nome + '<br><span class="muted">' + U.dataCurta(t.ini) + ' a ' + U.dataCurta(t.fim) + ' · prazo 18/12</span></div></div>' + E.charts.barra(concl / alunos.length, 'teal') + '</section>';
      b += '<p class="lead sm">Para cada aluno, o e-DUC monta uma <b>síntese sugerida</b> a partir dos registros do trimestre. Você revisa, edita e gera a devolutiva para a família.</p>';
      var nPend = alunos.length - concl;
      b += '<div class="seg"><button type="button" data-act="fechFiltro" data-f="pendentes" class="' + (fechUI.filtro === 'pendentes' ? 'on' : '') + '">A fazer (' + nPend + ')</button><button type="button" data-act="fechFiltro" data-f="concluidos" class="' + (fechUI.filtro === 'concluidos' ? 'on' : '') + '">Concluídos (' + concl + ')</button></div>';
      b += '<ul class="alist">';
      alunos.forEach(function (a) {
        var f = Q.fechamento(a.id), p = E.sintese.regsPeriodo(a.id);
        var isC = f.status === 'concluido';
        if ((fechUI.filtro === 'pendentes') === isC) return;
        b += '<li class="arow"><a class="arow-main" href="#/fechamento/' + a.id + '">' + U.avatar(a) + '<span class="arow-txt"><b>' + U.esc(a.nome) + '</b><small>' + U.plural(p.usados.length, 'registro', 'registros') + ' no trimestre</small></span>' + ui.status(f.status) + U.icon('chev', 'chev') + '</a></li>';
      });
      b += '</ul>';
      return {
        titulo: 'Fechamento', sub: t.nome + ' · 4º ano B', body: b,
        explain: { passo: 'Interpretar', hip: ['H3', 'a síntese sugerida a partir dos registros economiza tempo no fechamento do período.'], titulo: 'Fechamento do período', texto: 'Os registros do dia a dia viram matéria-prima do fechamento: a professora não começa da folha em branco. Comece pelo <b>Lucas Ferreira</b>.' }
      };
    },
    on: { fechFiltro: function (el) { fechUI.filtro = el.getAttribute('data-f'); E.app.render({ keepScroll: true }); } }
  };

  var fechAberto = {};
  V.fechamentoAluno = {
    perfil: 'prof', tab: 'fechamento',
    render: function (id) {
      var a = Q.aluno(id);
      if (!a) return { titulo: 'Aluno não encontrado', back: '#/fechamento', body: '' };
      var f = Q.fechamento(id), p = E.sintese.regsPeriodo(id);
      var sintese = f.sintese || E.sintese.sugerir(id);
      var devol = f.devolutiva || E.sintese.devolutiva(id);
      var concl = f.status === 'concluido';
      var mostrarDev = fechAberto[id] || !!f.devolutiva || concl;
      var profs = {}; p.usados.forEach(function (r) { profs[r.autora] = 1; });
      var b = '<div class="rf-aluno">' + U.avatar(a, 'lg') + '<div><b>' + U.esc(a.nome) + '</b><small>' + S.escola.trimestre.nome + '</small></div>' + ui.status(f.status) + '</div>';
      if (concl) b += '<div class="banner ok">' + U.icon('check') + '<span>Fechamento concluído em ' + U.dataBR(f.data) + '.</span><button type="button" class="link sm" data-act="reabrir">Reabrir</button></div>';
      b += '<section class="card sint"><div class="card-h"><h3>' + U.icon('spark') + 'Síntese sugerida</h3>' + (f.sintese ? '<span class="tag-edit">editada</span>' : '') + '</div>';
      b += '<p class="src">Montada a partir de <b>' + U.plural(p.usados.length, 'registro', 'registros') + '</b> do trimestre' + (p.usados.length ? ' (' + E.sintese.contagem(p.usados) + ')' : '') + ', de ' + U.plural(Object.keys(profs).length, 'professora', 'professoras') + '.' +
        (p.saude.length ? ' ' + U.plural(p.saude.length, 'registro de saúde não entra', 'registros de saúde não entram') + ' na síntese.' : '') + '</p>';
      b += '<textarea class="big autogrow" id="sintTxt" data-in="sintese" rows="11" ' + (concl ? 'readonly' : '') + ' aria-label="Síntese do período (editável)">' + U.esc(sintese) + '</textarea>';
      b += '<p class="warn-line">' + U.icon('edit', 'ic-xs') + 'Sugestão automática: revise e edite antes de concluir. A responsabilidade pelo texto final é da professora.</p>';
      b += '<details class="used"><summary>Ver os ' + p.usados.length + ' registros usados</summary><div class="used-list">' + p.usados.map(function (r) { return ui.regCard(r); }).join('') + '</div></details>';
      if (!concl && f.sintese) b += '<button type="button" class="link sm" data-act="resetSint">Voltar ao texto sugerido</button>';
      b += '</section>';
      if (!mostrarDev) {
        b += '<button type="button" class="btn primary block" data-act="gerarDev">' + U.icon('send') + 'Gerar devolutiva à família</button>';
      } else {
        b += '<section class="card dev"><div class="card-h"><h3>' + U.icon('home') + 'Devolutiva à família</h3>' + (f.devolutiva ? '<span class="tag-edit">editada</span>' : '') + '</div>';
        b += '<p class="src">Para: <b>' + U.esc(a.resp) + '</b> (' + a.respRel + ') · personalizada com fatos do trimestre. Dados de saúde não entram automaticamente.</p>';
        b += '<div class="msg-preview"><textarea class="big msg autogrow" id="devTxt" data-in="devolutiva" rows="14" ' + (concl ? 'readonly' : '') + ' aria-label="Texto da devolutiva (editável)">' + U.esc(devol) + '</textarea></div>';
        b += '<div class="row2"><button type="button" class="btn ghost" data-act="copiar">' + U.icon('copy') + 'Copiar texto</button>' + (concl ? '' : '<button type="button" class="btn ghost" data-act="resetDev">' + U.icon('reset') + 'Texto sugerido</button>') + '</div>';
        b += '</section>';
      }
      if (!concl) b += '<button type="button" class="btn primary block" data-act="concluir" ' + (mostrarDev ? '' : 'disabled') + '>' + U.icon('check') + 'Revisei — marcar como concluído</button>' + (mostrarDev ? '' : '<p class="hint center">Gere e revise a devolutiva para concluir.</p>');
      return {
        titulo: 'Fechamento', sub: U.esc(a.nome), back: '#/fechamento', body: b,
        explain: { passo: 'Interpretar', hip: ['H3', 'a síntese sugerida a partir dos registros economiza tempo no fechamento do período.'], titulo: 'Síntese e devolutiva', texto: 'A síntese é montada a partir dos registros (a tela mostra quantos e quais). A devolutiva à família é personalizada — responde à queixa de comunicação “reativa e genérica” dos responsáveis. Tudo é editável; nada sai sem a revisão da professora.' }
      };
    },
    on: {
      gerarDev: function () { fechAberto[E.app.params[0]] = true; marcarRevisao(E.app.params[0]); E.app.render({ keepScroll: true }); setTimeout(function () { var d = document.getElementById('devTxt'); if (d) d.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 30); },
      resetSint: function () { var f = fech(E.app.params[0]); f.sintese = null; save(); E.app.render({ keepScroll: true }); },
      resetDev: function () { var f = fech(E.app.params[0]); f.devolutiva = null; save(); E.app.render({ keepScroll: true }); },
      copiar: function () {
        var t = document.getElementById('devTxt');
        var ok = function () { E.app.toast(U.icon('copy') + ' Texto copiado (envio pelo canal da escola).'); };
        try { if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t.value).then(ok, ok); else { t.select(); document.execCommand('copy'); ok(); } } catch (e) { ok(); }
      },
      concluir: function () {
        var id = E.app.params[0], f = fech(id);
        var s = document.getElementById('sintTxt'), d = document.getElementById('devTxt');
        if (s && s.value !== E.sintese.sugerir(id)) f.sintese = s.value;
        if (d && d.value !== E.sintese.devolutiva(id)) f.devolutiva = d.value;
        f.status = 'concluido'; f.data = S.HOJE; save();
        E.app.toast(U.icon('check') + ' Fechamento de ' + U.primeiro(Q.aluno(id).nome) + ' concluído.');
        E.app.render();
      },
      reabrir: function () { var f = fech(E.app.params[0]); f.status = 'revisao'; save(); E.app.render({ keepScroll: true }); }
    },
    input: {
      sintese: function (el) { var id = E.app.params[0], f = fech(id); f.sintese = el.value === E.sintese.sugerir(id) ? null : el.value; marcarRevisao(id); },
      devolutiva: function (el) { var id = E.app.params[0], f = fech(id); f.devolutiva = el.value === E.sintese.devolutiva(id) ? null : el.value; marcarRevisao(id); }
    }
  };
  function fech(id) { if (!st().fechamentos[id]) st().fechamentos[id] = { status: 'pendente' }; return st().fechamentos[id]; }
  function marcarRevisao(id) { var f = fech(id); if (f.status !== 'concluido') f.status = 'revisao'; save(); }

  /* ================= 6. Passagem de turma ================= */
  function dossieDe(id) { return S.dossies2027[id]; }
  V.passagem = {
    perfil: 'prof', tab: 'passagem',
    render: function () {
      var al4B = Q.alunosTurma(TURMA), al5A = Q.alunosTurma('4A');
      var prontos = al4B.filter(function (a) { return Q.dossiePrep(a.id).status === 'pronto'; }).length;
      var lidos = al5A.filter(function (a) { return st().lidos2027[a.id]; }).length;
      var saude = al5A.filter(function (a) { return dossieDe(a.id).saude; }).length;
      var b = '<p class="lead">O histórico não se perde na troca de turma: quem entrega prepara o dossiê; quem recebe lê antes do primeiro dia de aula.</p>';
      b += '<a class="pcard" href="#/passagem/preparar"><div class="pc-ic out">' + U.icon('send') + '</div><div class="pc-body"><span class="kicker">Entregar · 4º ano B → 2027</span><b>Preparar dossiês da minha turma</b><small>Rascunhos gerados a partir de 3 anos de registros. A Prof.ª Patrícia Nunes assume esta turma no 5º ano B.</small>' +
        E.charts.barra(prontos / al4B.length, 'teal') + '<small><b>' + prontos + ' de ' + al4B.length + '</b> dossiês prontos · prazo 18/12</small></div>' + U.icon('chev', 'chev') + '</a>';
      b += '<a class="pcard" href="#/passagem/2027"><div class="pc-ic in">' + U.icon('inbox') + '</div><div class="pc-body"><span class="kicker">Receber · 2027</span><b>Minha turma de 2027 — 5º ano A</b><small>24 dossiês preparados pela Prof.ª Patrícia Nunes (atual 4º ano A).</small>' +
        '<div class="chips wrap"><span class="mini-chip sens">' + U.icon('cross', 'ic-xs') + saude + ' com cuidados de saúde</span><span class="mini-chip">' + lidos + ' de ' + al5A.length + ' lidos</span></div></div>' + U.icon('chev', 'chev') + '</a>';
      return {
        titulo: 'Passagem de turma', sub: 'Fim de 2026 → início de 2027', body: b,
        explain: { passo: 'Interpretar', hip: ['H2', 'o histórico preservado é útil na troca de turma.'], titulo: 'Passagem de turma', texto: 'Hoje a passagem é “conversa de corredor”. No e-DUC, a professora que entrega revisa um dossiê pronto e a que recebe sabe, antes do 1º dia, o que funciona com cada aluno, as atenções e as pendências.' }
      };
    }
  };

  V.prepLista = {
    perfil: 'prof', tab: 'passagem',
    render: function () {
      var al = Q.alunosTurma(TURMA);
      var prontos = al.filter(function (a) { return Q.dossiePrep(a.id).status === 'pronto'; }).length;
      var b = '<section class="card sum"><div class="sum-row"><div><div class="kpi">' + prontos + '<span class="kpi-of">/' + al.length + '</span></div><div class="kpi-lbl">dossiês prontos</div></div><div class="sum-side">Para: <b>Prof.ª Patrícia Nunes</b><br><span class="muted">5º ano B · 2027</span></div></div>' + E.charts.barra(prontos / al.length, 'teal') + '</section>';
      b += '<p class="lead sm">Cada rascunho já vem preenchido com o que os registros mostram. Revise, complete e marque como pronto.</p><ul class="alist">';
      al.forEach(function (a) {
        var d = Q.dossiePrep(a.id), n = Q.regsAluno(a.id).length;
        b += '<li class="arow"><a class="arow-main" href="#/passagem/preparar/' + a.id + '">' + U.avatar(a) + '<span class="arow-txt"><b>' + U.esc(a.nome) + '</b><small>' + U.plural(n, 'registro', 'registros') + ' desde ' + a.desde + (a.atencoes.length ? ' · <span class="t-sens-txt">saúde</span>' : '') + '</small></span>' + ui.status(d.status) + U.icon('chev', 'chev') + '</a></li>';
      });
      b += '</ul>';
      return {
        titulo: 'Preparar dossiês', sub: '4º ano B → 2027', back: '#/passagem', body: b,
        explain: { passo: 'Interpretar', hip: ['H2', 'o histórico preservado é útil na troca de turma.'], titulo: 'Preparar o dossiê da turma', texto: 'A professora que entrega a turma não escreve do zero: o rascunho reúne o que funciona, as atenções e as pendências que aparecem nos registros. Abra o do <b>Lucas</b>.' }
      };
    }
  };

  V.prepAluno = {
    perfil: 'prof', tab: 'passagem',
    render: function (id) {
      var a = Q.aluno(id);
      if (!a) return { titulo: '—', back: '#/passagem/preparar', body: '' };
      var d = Q.dossiePrep(id), r = E.sintese.dossieRascunho(id);
      var v = function (k, arr) { return d[k] != null ? d[k] : (Array.isArray(arr) ? arr.join('\n') : (arr || '')); };
      var pronto = d.status === 'pronto';
      var b = '<div class="rf-aluno">' + U.avatar(a, 'lg') + '<div><b>' + U.esc(a.nome) + '</b><small>Dossiê para o 5º ano B (2027)</small></div>' + ui.status(d.status) + '</div>';
      b += '<p class="src">' + U.icon('spark', 'ic-xs') + ' Rascunho gerado a partir de <b>' + r.fontes.n + ' registros</b> (' + r.fontes.anos.join(', ') + ') de ' + U.plural(r.fontes.profs, 'professora', 'professoras') + '. Revise e complete.</p>';
      function campo(k, rot, cls, val, rows) {
        return '<section class="card dz ' + cls + '"><label class="dz-h" for="dz_' + k + '">' + rot + '</label><textarea class="autogrow" id="dz_' + k + '" data-in="dz" data-k="' + k + '" rows="' + (rows || 4) + '" ' + (pronto ? 'readonly' : '') + '>' + U.esc(val) + '</textarea></section>';
      }
      b += campo('resumo', 'Resumo da trajetória', '', v('resumo', r.resumo), 3);
      b += campo('funciona', U.icon('check', 'ic-xs') + 'O que funciona', 'ok', v('funciona', r.funciona), 5);
      b += campo('atencoes', U.icon('alert', 'ic-xs') + 'Pontos de atenção', 'att', v('atencoes', r.atencoes), 4);
      b += campo('pendencias', U.icon('clip', 'ic-xs') + 'Pendências para 2027', 'pend', v('pendencias', r.pendencias), 4);
      b += campo('saude', U.icon('lock', 'ic-xs') + 'Saúde e cuidados <span class="sens">dado sensível</span>', 'sau', v('saude', r.saude || 'Nenhum cuidado de saúde registrado.'), 3);
      b += '<p class="hint">Uma linha por item. A linha do tempo completa segue junto com o dossiê.</p>';
      if (pronto) b += '<div class="banner ok">' + U.icon('check') + '<span>Dossiê pronto para a Prof.ª Patrícia Nunes.</span><button type="button" class="link sm" data-act="editarDz">Editar</button></div>';
      else b += '<button type="button" class="btn primary block" data-act="prontoDz">' + U.icon('check') + 'Marcar como pronto</button>';
      b += '<a class="btn ghost block" href="#/aluno/' + a.id + '">' + U.icon('timeline') + 'Ver linha do tempo</a>';
      return {
        titulo: 'Dossiê de passagem', sub: U.esc(a.nome), back: '#/passagem/preparar', body: b,
        explain: { passo: 'Interpretar', hip: ['H2', 'o histórico preservado é útil na troca de turma.'], titulo: 'Dossiê de passagem (entregar)', texto: 'O rascunho vem dos registros de três anos e de três professoras. A professora ajusta o que achar necessário. Cuidados de saúde aparecem destacados como dado sensível.' }
      };
    },
    on: {
      prontoDz: function () {
        var id = E.app.params[0], r = E.sintese.dossieRascunho(id);
        var d = st().dossiesPrep[id] = st().dossiesPrep[id] || {};
        document.querySelectorAll('[data-in="dz"]').forEach(function (t) { d[t.getAttribute('data-k')] = t.value; });
        d.status = 'pronto'; d.data = S.HOJE; save();
        E.app.toast(U.icon('check') + ' Dossiê de ' + U.primeiro(Q.aluno(id).nome) + ' pronto.');
        E.app.render({ keepScroll: true });
      },
      editarDz: function () { var d = st().dossiesPrep[E.app.params[0]]; d.status = 'rascunho'; save(); E.app.render({ keepScroll: true }); }
    },
    input: {
      dz: function (el) { var id = E.app.params[0]; var d = st().dossiesPrep[id] = st().dossiesPrep[id] || { status: 'rascunho' }; d[el.getAttribute('data-k')] = el.value; save(); }
    }
  };

  V.turma2027 = {
    perfil: 'prof', tab: 'passagem',
    render: function () {
      var al = Q.alunosTurma('4A');
      var saude = al.filter(function (a) { return dossieDe(a.id).saude; });
      var att = al.filter(function (a) { return dossieDe(a.id).atencoes.length; });
      var pend = al.filter(function (a) { return dossieDe(a.id).pendencias.length; });
      var lidos = al.filter(function (a) { return st().lidos2027[a.id]; }).length;
      var b = '<section class="card brief"><div class="card-h"><h3>Antes do primeiro dia de aula</h3></div><div class="brief-grid">' +
        '<div class="bg-sau"><b>' + saude.length + '</b><span>com cuidados de saúde</span></div><div class="bg-att"><b>' + att.length + '</b><span>com pontos de atenção</span></div><div class="bg-pend"><b>' + pend.length + '</b><span>com pendências</span></div></div>' +
        '<p class="muted sm">Saúde: ' + saude.map(function (a) { return a.nome; }).join(', ') + '.</p></section>';
      b += '<div class="row-between"><h3 class="sec-title">24 alunos · dossiês da Prof.ª Patrícia Nunes</h3><span class="muted sm">' + lidos + '/24 lidos</span></div><ul class="alist">';
      al.forEach(function (a) {
        var d = dossieDe(a.id), lido = st().lidos2027[a.id];
        var tags = (d.saude ? '<span class="mini-badge sens" title="Cuidados de saúde">' + U.icon('cross', 'ic-xs') + '</span>' : '') + (d.atencoes.length ? '<span class="mini-badge att" title="Pontos de atenção">' + U.icon('alert', 'ic-xs') + '</span>' : '');
        var resumo = d.resumo || d.funciona[0];
        b += '<li class="arow"><a class="arow-main" href="#/dossie/' + a.id + '">' + U.avatar(a) + '<span class="arow-txt"><b>' + U.esc(a.nome) + '</b><small class="clamp">' + U.esc(resumo) + '</small></span>' + tags + (lido ? '<span class="lido" title="Lido">' + U.icon('check', 'ic-xs') + '</span>' : '<span class="nao-lido" title="Não lido"></span>') + '</a></li>';
      });
      b += '</ul>';
      return {
        titulo: 'Minha turma de 2027', sub: '5º ano A · vindos do 4º ano A', back: '#/passagem', body: b,
        explain: { passo: 'Interpretar', hip: ['H2', 'o histórico preservado é útil na troca de turma.'], titulo: 'Receber a turma de 2027', texto: 'A dor principal do projeto, resolvida pelo lado de quem recebe: em dezembro a professora já sabe quem precisa de cuidados de saúde, quem pede atenção e o que funciona com cada um. Veja o <b>Theo</b> (diabetes) e a <b>Mariana</b>.' }
      };
    }
  };

  V.dossie = {
    perfil: 'prof', tab: 'passagem',
    render: function (id) {
      var a = Q.aluno(id), d = dossieDe(id);
      if (!a || !d) return { titulo: '—', back: '#/passagem/2027', body: '' };
      var regs = Q.regsAluno(id);
      var lido = st().lidos2027[id];
      var b = '<section class="card prof-card">' + U.avatar(a, 'xl') + '<div class="pc-txt"><h2>' + U.esc(a.nome) + '</h2><p>5º ano A em 2027 · vem do 4º ano A</p><p class="muted sm">Preparado por Prof.ª Patrícia Nunes em 27/11/2026</p></div></section>';
      if (d.resumo) b += '<p class="dz-resumo">' + U.esc(d.resumo) + '</p>';
      if (d.saude) b += '<section class="card dz-read sau"><h3>' + U.icon('lock', 'ic-xs') + 'Saúde e cuidados <span class="sens">dado sensível</span></h3><p>' + U.esc(d.saude) + '</p></section>';
      b += '<section class="card dz-read ok"><h3>' + U.icon('check', 'ic-xs') + 'O que funciona</h3>' + ui.lista(d.funciona) + '</section>';
      b += '<section class="card dz-read att"><h3>' + U.icon('alert', 'ic-xs') + 'Pontos de atenção</h3>' + ui.lista(d.atencoes, 'Sem pontos de atenção registrados.') + '</section>';
      b += '<section class="card dz-read pend"><h3>' + U.icon('clip', 'ic-xs') + 'Pendências</h3>' + ui.lista(d.pendencias, 'Sem pendências.') + '</section>';
      b += '<section class="card"><div class="card-h"><h3>Trajetória</h3><span class="muted sm">' + U.plural(regs.length, 'registro', 'registros') + ' desde ' + a.hist[0].ano + '</span></div>';
      b += '<ul class="traj">' + a.hist.map(function (h) {
        var n = regs.filter(function (r) { return +r.data.slice(0, 4) === h.ano; }).length;
        return '<li><b>' + h.ano + '</b><span>' + h.turma + ' · ' + Q.prof(h.prof).nome + '</span><em>' + n + '</em></li>';
      }).join('') + '</ul>';
      b += E.charts.evolucaoAluno(a, regs);
      b += '<div class="last-regs"><div class="lbl">Registros mais recentes</div>' + regs.slice(0, 3).map(function (r) { return ui.regCard(r); }).join('') + '</div>';
      b += '<a class="btn ghost block" href="#/aluno/' + a.id + '">' + U.icon('timeline') + 'Ver linha do tempo completa</a></section>';
      b += lido ? '<div class="banner ok">' + U.icon('check') + '<span>Você marcou este dossiê como lido.</span></div>' : '<button type="button" class="btn primary block" data-act="lido">' + U.icon('check') + 'Marcar como lido</button>';
      return {
        titulo: 'Dossiê · 2027', sub: U.esc(a.nome), back: '#/passagem/2027', body: b,
        explain: { passo: 'Interpretar', hip: ['H2', 'o histórico preservado é útil na troca de turma.'], titulo: 'Dossiê recebido', texto: 'O que a professora anterior sabe deixa de depender de memória e de conversa de corredor: o que funciona, as atenções, as pendências e a linha do tempo, com a autoria de cada registro.' }
      };
    },
    on: {
      lido: function () {
        var id = E.app.params[0];
        st().lidos2027[id] = true;
        E.store.logAcesso('Leu o dossiê de passagem', Q.aluno(id).nome, !!dossieDe(id).saude, 'Prof.ª Helena Duarte', 'Professora');
        E.app.toast(U.icon('check') + ' Dossiê marcado como lido.');
        E.app.render({ keepScroll: true });
      }
    }
  };

  /* ================= 7. Registro de presença (chamada) ================= */
  var presUI = { data: S.HOJE, filtro: 'todos', busca: '', drafts: {}, dirty: {}, expand: {} };
  E.pres = {
    limpar: function () { presUI = { data: S.HOJE, filtro: 'todos', busca: '', drafts: {}, dirty: {}, expand: {} }; }
  };
  var PRES_SUG = {
    F: ['Sem aviso', 'Família avisou'],
    A: ['Chegou após 8h15', 'Trânsito'],
    J: ['Atestado / médico', 'Compromisso familiar']
  };
  function presDraft(iso) {
    if (!presUI.drafts[iso]) {
      var d = Q.presencaDia(iso);
      presUI.drafts[iso] = U.clone(d.registros || {});
    }
    return presUI.drafts[iso];
  }
  function presItem(iso, id) {
    var r = presDraft(iso)[id];
    return r ? { s: r.s || 'P', obs: r.obs || '' } : { s: 'P', obs: '' };
  }
  function presCounts(iso, alunos) {
    var p = 0, f = 0, a = 0, j = 0;
    alunos.forEach(function (x) {
      var s = presItem(iso, x.id).s;
      if (s === 'F') f++;
      else if (s === 'A') a++;
      else if (s === 'J') j++;
      else p++;
    });
    return { total: alunos.length, p: p, f: f, a: a, j: j, exc: f + a + j, taxa: alunos.length ? (p + a) / alunos.length : 1 };
  }
  function aplicarFiltroPresenca() {
    var q = presUI.busca.trim().toLowerCase(), n = 0;
    document.querySelectorAll('#presList .pres-item').forEach(function (li) {
      var ok = (!q || li.getAttribute('data-nome').indexOf(q) >= 0) && (presUI.filtro === 'todos' || li.getAttribute('data-exc') === '1');
      li.classList.toggle('hidden', !ok);
      if (ok) n++;
    });
    var e = document.getElementById('presEmpty');
    if (e) e.classList.toggle('hidden', n > 0);
  }

  V.presenca = {
    perfil: 'prof', tab: 'presenca',
    render: function (dataParam) {
      if (dataParam) presUI.data = dataParam;
      var iso = presUI.data || S.HOJE;
      var alunos = Q.alunosTurma(TURMA);
      var diaSalvo = Q.presencaDia(iso);
      var cnt = presCounts(iso, alunos);
      var dirty = !!presUI.dirty[iso];
      var dias = Q.diasPresenca();
      if (dias.indexOf(iso) < 0) dias = dias.concat([iso]).sort();

      var b = '';
      // Seletor de data (chips da semana + seletor livre)
      b += '<div class="pres-dates"><div class="chips scroll-x" role="group" aria-label="Escolher data da chamada">';
      dias.forEach(function (d) {
        var info = Q.presencaDia(d);
        var isHoje = d === S.HOJE;
        var dt = U.parse(d);
        var ds = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][dt.getDay()];
        b += '<button type="button" class="pday' + (d === iso ? ' on' : '') + (info.salva ? ' saved' : '') + '" data-act="presDia" data-d="' + d + '" aria-pressed="' + (d === iso) + '">' +
          '<small>' + (isHoje ? 'hoje' : ds) + '</small><b>' + U.dataCurta(d) + '</b>' +
          '<i class="pday-dot" title="' + (info.salva ? 'Chamada salva' : 'Chamada pendente') + '"></i></button>';
      });
      b += '<label class="pday pday-pick" title="Escolher outra data">' + U.icon('calendar', 'ic-xs') + '<small>outra</small><input type="date" value="' + iso + '" data-chg="presPick" aria-label="Escolher outra data"></label>';
      b += '</div></div>';

      // Cartão resumo do dia
      var pct = Math.round(cnt.taxa * 100);
      var stBadge = dirty
        ? '<span class="status s-rev">Alterado</span>'
        : (diaSalvo.salva ? '<span class="status s-ok">Salva' + (diaSalvo.hora ? ' · ' + diaSalvo.hora : '') + '</span>' : '<span class="status s-pend">Pendente</span>');
      b += '<section class="card sum pres-sum">';
      b += '<div class="sum-row"><div><div class="kpi">' + cnt.p + '<span class="kpi-of">/' + cnt.total + '</span></div><div class="kpi-lbl">presentes · ' + U.dataDia(iso) + '</div></div>' +
        '<div class="sum-side">' + stBadge + '<div class="muted sm" style="margin-top:4px">' + pct + '% de frequência</div></div></div>';
      b += E.charts.barra(cnt.taxa, cnt.taxa < 0.85 ? 'amber' : 'teal');
      b += '<div class="pres-kpis">' +
        '<span class="pk st-P"><b>' + cnt.p + '</b> presentes</span>' +
        '<span class="pk st-F"><b>' + cnt.f + '</b> ' + (cnt.f === 1 ? 'falta' : 'faltas') + '</span>' +
        '<span class="pk st-A"><b>' + cnt.a + '</b> ' + (cnt.a === 1 ? 'atraso' : 'atrasos') + '</span>' +
        '<span class="pk st-J"><b>' + cnt.j + '</b> ' + (cnt.j === 1 ? 'justif.' : 'justif.') + '</span>' +
        '</div></section>';

      // Busca, filtro e ação rápida "todos presentes"
      b += '<div class="search">' + U.icon('search') + '<input type="search" data-in="presBusca" placeholder="Buscar aluno na chamada" aria-label="Buscar aluno na chamada" value="' + U.esc(presUI.busca) + '"></div>';
      b += '<div class="seg" role="group" aria-label="Filtrar chamada">' +
        '<button type="button" data-act="presFiltro" data-f="todos" class="' + (presUI.filtro === 'todos' ? 'on' : '') + '">Todos (' + cnt.total + ')</button>' +
        '<button type="button" data-act="presFiltro" data-f="exc" class="' + (presUI.filtro === 'exc' ? 'on' : '') + '">Faltas e atrasos (' + cnt.exc + ')</button></div>';
      b += '<div class="pres-tools"><span class="muted sm">Todos começam como <b>P</b> (presente). Toque só nas exceções.</span>' +
        (cnt.exc ? '<button type="button" class="link sm" data-act="todosP">Todos presentes</button>' : '') + '</div>';

      // Lista de chamada
      b += '<ul class="pres-list" id="presList">';
      alunos.forEach(function (a) {
        var it = presItem(iso, a.id);
        var isExc = it.s !== 'P';
        var hist = Q.resumoPresencaAluno(a.id);
        var avisoFaltas = hist.faltas >= 2 ? '<span class="pres-warn">' + U.plural(hist.faltas, 'falta', 'faltas') + ' na semana</span>' : '';
        b += '<li class="pres-item st-' + it.s + '" data-nome="' + U.esc(a.nome.toLowerCase()) + '" data-exc="' + (isExc ? 1 : 0) + '">';
        b += '<div class="pres-row">';
        b += '<a class="pres-al" href="#/aluno/' + a.id + '">' + U.avatar(a, 'sm') + '<span class="pres-txt"><b>' + U.esc(a.nome) + '</b>' + (avisoFaltas || '<small>' + E.PRES_STATUS[it.s].nome + (it.obs ? ' · ' + U.esc(it.obs) : '') + '</small>') + '</span></a>';
        b += '<div class="pres-btns" role="group" aria-label="Presença de ' + U.esc(a.nome) + '">';
        ['P', 'F', 'A', 'J'].forEach(function (k) {
          var on = it.s === k;
          b += '<button type="button" class="pbtn pbtn-' + k + (on ? ' on' : '') + '" data-act="setPres" data-id="' + a.id + '" data-s="' + k + '" aria-pressed="' + on + '" title="' + E.PRES_STATUS[k].nome + '">' + k + '</button>';
        });
        b += '</div></div>';
        if (isExc) {
          var sugs = PRES_SUG[it.s] || [];
          b += '<div class="pres-obs">';
          b += '<div class="chips wrap">' + sugs.map(function (t) {
            return '<button type="button" class="fchip sm' + (it.obs === t ? ' on' : '') + '" data-act="presSug" data-id="' + a.id + '" data-t="' + U.esc(t) + '">' + U.esc(t) + '</button>';
          }).join('') + '</div>';
          b += '<input type="text" class="pres-obs-inp" data-in="presObs" data-id="' + a.id + '" maxlength="120" placeholder="Observação opcional (ex.: aviso da família)" value="' + U.esc(it.obs) + '">';
          b += '</div>';
        }
        b += '</li>';
      });
      b += '</ul><p class="empty hidden" id="presEmpty">Nenhum aluno neste filtro.</p>';

      // Legenda compacta
      b += '<p class="pres-leg"><b>P</b> Presente · <b>F</b> Falta · <b>A</b> Atraso · <b>J</b> Falta justificada</p>';

      // Barra fixa de salvamento
      var resumoBarra = cnt.exc
        ? (cnt.f ? U.plural(cnt.f, 'falta', 'faltas') : '') +
          (cnt.f && (cnt.a || cnt.j) ? ' · ' : '') +
          (cnt.a ? U.plural(cnt.a, 'atraso', 'atrasos') : '') +
          (cnt.a && cnt.j ? ' · ' : '') +
          (cnt.j ? U.plural(cnt.j, 'justificada', 'justificadas') : '')
        : 'Todos os ' + cnt.total + ' alunos presentes';
      var btnTxt = diaSalvo.salva ? (dirty ? 'Salvar alterações' : 'Chamada salva') : 'Salvar chamada';
      b += '<div class="sticky-save"><div><b>' + cnt.p + ' de ' + cnt.total + ' presentes</b><small>' + resumoBarra + '</small></div>' +
        '<button type="button" class="btn primary" data-act="salvarPres">' + U.icon('check') + btnTxt + '</button></div>';

      return {
        titulo: 'Presença', sub: '4º ano B · ' + U.dataDia(iso), body: b, bodyClass: 'has-sticky',
        explain: {
          passo: 'Registrar',
          hip: ['H1 (crítica)', 'a chamada cabe no início da aula quando todos começam presentes e a professora toca apenas nas exceções.'],
          titulo: 'Registro de presença (chamada)',
          texto: 'Todos os 24 alunos começam marcados como <b>Presente (P)</b>. Toque em <b>F</b> (falta), <b>A</b> (atraso) ou <b>J</b> (justificada) só para quem fugiu do padrão. Os ausentes do dia já aparecem marcados no <b>Registro em lote</b> e alimentam o painel da gestão.'
        }
      };
    },
    mount: function () { aplicarFiltroPresenca(); },
    on: {
      presDia: function (el) {
        presUI.data = el.getAttribute('data-d');
        E.app.go('#/presenca/' + presUI.data);
      },
      presPick: function (el) {
        if (!el.value) return;
        presUI.data = el.value;
        E.app.go('#/presenca/' + presUI.data);
      },
      presFiltro: function (el) {
        presUI.filtro = el.getAttribute('data-f');
        document.querySelectorAll('.seg button').forEach(function (btn) { btn.classList.toggle('on', btn === el); });
        aplicarFiltroPresenca();
      },
      setPres: function (el) {
        var iso = presUI.data || S.HOJE;
        var id = el.getAttribute('data-id');
        var s = el.getAttribute('data-s');
        var dr = presDraft(iso);
        if (s === 'P') {
          delete dr[id];
        } else {
          var prevObs = dr[id] && dr[id].obs ? dr[id].obs : '';
          dr[id] = { s: s, obs: prevObs };
        }
        presUI.dirty[iso] = true;
        E.app.render({ keepScroll: true });
      },
      presSug: function (el) {
        var iso = presUI.data || S.HOJE;
        var id = el.getAttribute('data-id');
        var txt = el.getAttribute('data-t');
        var dr = presDraft(iso);
        if (dr[id]) {
          dr[id].obs = dr[id].obs === txt ? '' : txt;
          presUI.dirty[iso] = true;
          E.app.render({ keepScroll: true });
        }
      },
      todosP: function () {
        var iso = presUI.data || S.HOJE;
        presUI.drafts[iso] = {};
        presUI.dirty[iso] = true;
        E.app.render({ keepScroll: true });
      },
      salvarPres: function () {
        var iso = presUI.data || S.HOJE;
        var alunos = Q.alunosTurma(TURMA);
        var dr = presDraft(iso);
        var limpo = {};
        Object.keys(dr).forEach(function (id) {
          if (dr[id] && dr[id].s && dr[id].s !== 'P') {
            limpo[id] = { s: dr[id].s, obs: (dr[id].obs || '').trim() };
          }
        });
        st().presencas = st().presencas || {};
        st().presencas[iso] = { salva: true, hora: U.agoraHora(), registros: limpo };
        presUI.drafts[iso] = U.clone(limpo);
        presUI.dirty[iso] = false;
        save();
        var cnt = presCounts(iso, alunos);
        var det = cnt.exc ? (cnt.p + ' presentes' + (cnt.f ? ', ' + U.plural(cnt.f, 'falta', 'faltas') : '') + (cnt.a ? ', ' + U.plural(cnt.a, 'atraso', 'atrasos') : '') + (cnt.j ? ', ' + U.plural(cnt.j, 'justificada', 'justificadas') : '')) : 'todos presentes';
        E.app.toast(U.icon('check') + ' Chamada de ' + U.dataCurta(iso) + ' salva (' + det + ').');
        E.app.render({ keepScroll: true });
      }
    },
    input: {
      presBusca: function (el) { presUI.busca = el.value; aplicarFiltroPresenca(); },
      presObs: function (el) {
        var iso = presUI.data || S.HOJE;
        var id = el.getAttribute('data-id');
        var dr = presDraft(iso);
        if (dr[id]) {
          dr[id].obs = el.value;
          presUI.dirty[iso] = true;
        }
      }
    }
  };
})();
