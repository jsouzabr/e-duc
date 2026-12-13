/* e-DUC · telas do perfil Gestão (Marta Azevedo, diretora), LGPD e modo teste */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, ui = E.ui, S = E.SEED;
  var V = E.views = E.views || {};
  function st() { return E.store.state; }

  function gHead(titulo, sub, ativo, extra) {
    var rRes = E.risco && E.risco.resumoEscola ? E.risco.resumoEscola() : null;
    var nRisco = rRes ? rRes.ativos : 0;
    var riscoBadge = nRisco ? '<i class="g-tab-badge' + (rRes.criticos ? ' crit' : '') + '">' + nRisco + '</i>' : '';
    return '<div class="g-head"><div><div class="kicker">Perfil Gestão · Marta Azevedo, diretora</div><h1>' + titulo + '</h1><p>' + sub + '</p></div>' +
      '<nav class="g-tabs" aria-label="Gestão">' +
      '<a href="#/gestao" class="' + (ativo === 'painel' ? 'on' : '') + '">' + U.icon('chart') + 'Painel</a>' +
      '<a href="#/gestao/risco" class="' + (ativo === 'risco' ? 'on' : '') + '">' + U.icon('alert') + 'Sinais de Risco' + riscoBadge + '</a>' +
      '<a href="#/gestao/notas" class="' + (ativo === 'notas' ? 'on' : '') + '">' + U.icon('grade') + 'Notas</a>' +
      '<a href="#/gestao/mural" class="' + (ativo === 'mural' ? 'on' : '') + '">' + U.icon('feed') + 'Mural</a>' +
      '<a href="#/gestao/lgpd" class="' + (ativo === 'lgpd' ? 'on' : '') + '">' + U.icon('shield') + 'Privacidade e LGPD</a>' +
      '</nav></div>' + (extra || '');
  }
  function hipStrip(passo, hip, txt) {
    return '<div class="hip-strip"><span class="hs-step">' + passo + '</span>' + (hip ? '<span class="hs-hip">' + U.icon('spark', 'ic-xs') + hip + '</span>' : '') + '<span class="hs-txt">' + txt + '</span></div>';
  }
  E.gestaoHead = gHead;
  E.hipStrip = hipStrip;

  /* Estatísticas consolidadas por turma (4º A e 4º B ao vivo) */
  function turmasStats() {
    return S.turmas.map(function (t) {
      var o = U.clone(t);
      if (t.live) {
        var s = Q.statsTurmaLive(t.id);
        o.regSemana = s.regSemana; o.comRegistro = s.comRegistro; o.atencao = s.atencao; o.ultimo = s.ultimo;
        if (t.id === '4B') {
          var al = Q.alunosTurma('4B');
          o.fech = al.filter(function (a) { return Q.fechamento(a.id).status === 'concluido'; }).length;
          o.dossies = al.filter(function (a) { return Q.dossiePrep(a.id).status === 'pronto'; }).length;
        } else { o.dossies = 24; }
      }
      return o;
    });
  }

  /* ================= 7. Painel da gestão ================= */
  V.gestao = {
    perfil: 'gestao',
    render: function () {
      var ts = turmasStats();
      var totAl = ts.reduce(function (s, t) { return s + t.alunos; }, 0);
      var ativas = ts.filter(function (t) { return t.regSemana > 0; });
      var paradas = ts.filter(function (t) { return !t.regSemana; });
      var regs = ts.reduce(function (s, t) { return s + t.regSemana; }, 0);
      var att = ts.reduce(function (s, t) { return s + t.atencao; }, 0);
      var fech = ts.reduce(function (s, t) { return s + t.fech; }, 0);
      var doss = ts.reduce(function (s, t) { return s + t.dossies; }, 0);
      var media4 = S.serieSemanas.slice(-4).reduce(function (s, d) { return s + d.regs; }, 0) / 4;
      var varPct = Math.round((regs / media4 - 1) * 100);
      var b = gHead('Painel da gestão', 'Semana de 30/11 a 04/12/2026 · Colégio Horizonte · 12 turmas · ' + totAl + ' alunos', 'painel');
      b += hipStrip('Agir', 'H4', 'a gestão enxerga valor suficiente para pagar: indicadores pedagógicos, onde hoje “não tem nada formal”.');
      b += '<div class="kpis">';
      b += '<div class="kpi-card"><div class="kc-lbl">' + U.icon('users', 'ic-xs') + 'Adoção na semana</div><div class="kc-val">' + Math.round(ativas.length / ts.length * 100) + '%</div><div class="kc-sub">' + ativas.length + ' de ' + ts.length + ' professoras registraram</div>' + E.charts.barra(ativas.length / ts.length, 'teal') +
        (paradas.length ? '<div class="kc-alert">' + U.icon('alert', 'ic-xs') + 'Sem registros: ' + paradas.map(function (t) { return t.nome; }).join(', ') + '</div>' : '') + '</div>';
      b += '<div class="kpi-card"><div class="kc-lbl">' + U.icon('file', 'ic-xs') + 'Registros na semana</div><div class="kc-val">' + regs + '</div><div class="kc-sub">' + (varPct >= 0 ? '+' : '') + varPct + '% em relação à média das 4 semanas anteriores</div><div class="kc-foot">média de ' + U.num(regs / ativas.length, 1) + ' por turma ativa</div></div>';
      var riscoResumo = E.risco && E.risco.resumoEscola ? E.risco.resumoEscola() : { criticos: 0, atencao: 0, ativos: 0 };
      b += '<div class="kpi-card att"><div class="kc-lbl">' + U.icon('alert', 'ic-xs') + 'Sinais de risco e evasão</div><div class="kc-val">' + riscoResumo.ativos + '</div><div class="kc-sub"><b>' + riscoResumo.criticos + '</b> críticos · <b>' + riscoResumo.atencao + '</b> em atenção (faltas/LDB)</div><a class="kc-link" href="#/gestao/risco">Abrir painel de risco</a></div>';
      b += '<div class="kpi-card"><div class="kc-lbl">' + U.icon('clip', 'ic-xs') + 'Fechamentos pendentes</div><div class="kc-val">' + (totAl - fech) + '</div><div class="kc-sub">de ' + totAl + ' alunos · 3º trimestre · prazo 18/12</div>' + E.charts.barra(fech / totAl, 'navy') + '<div class="kc-foot">Dossiês de passagem 2027 prontos: ' + doss + ' de ' + totAl + '</div></div>';
      b += '</div>';

      var serie = S.serieSemanas.concat([{ sem: '30/11', regs: regs }]);
      b += '<div class="g-grid2">';
      b += '<section class="card"><div class="card-h"><h3>Registros por semana</h3><span class="muted sm">todas as turmas · últimas 10 semanas</span></div>' + E.charts.barras(serie, { aria: 'Registros por semana nas últimas 10 semanas' }) + '</section>';
      b += '<section class="card"><div class="card-h"><h3>Evolução por dimensão</h3><span class="muted sm">% de registros positivos por trimestre</span></div>' + E.charts.linhas(S.serieDimensoes, { aria: 'Percentual de registros positivos por dimensão' }) +
        '<details class="tbl-details"><summary>Ver dados em tabela</summary><table class="tbl sm"><thead><tr><th>Dimensão</th>' + S.serieDimensoes.rotulos.map(function (r) { return '<th>' + r + '</th>'; }).join('') + '</tr></thead><tbody>' +
        S.serieDimensoes.series.map(function (s) { return '<tr><td>' + s.nome + '</td>' + s.valores.map(function (v) { return '<td>' + v + '%</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></details></section>';
      b += '</div>';

      b += '<div class="g-grid-main">';
      b += '<section class="card"><div class="card-h"><h3>Por turma</h3><span class="muted sm">clique para ver a turma</span></div><div class="tbl-wrap"><table class="tbl hover"><thead><tr><th>Turma</th><th>Professora</th><th class="num">Registros<br>na semana</th><th>Alunos com registro</th><th class="num">Sinais de<br>atenção</th><th>Fechamento</th><th class="num">Dossiês<br>2027</th></tr></thead><tbody>';
      ts.forEach(function (t) {
        var pc = t.comRegistro / t.alunos;
        b += '<tr data-act="go" data-href="#/gestao/turma/' + t.id + '" tabindex="0" role="link" class="' + (!t.regSemana ? 'row-warn' : '') + '">' +
          '<td><b>' + t.nome + '</b>' + (t.id === '4B' ? ' <span class="mini-chip">Helena</span>' : '') + '</td><td>' + Q.prof(t.prof).nome.replace('Prof.ª ', '') + '</td>' +
          '<td class="num">' + (t.regSemana || '<span class="t-att-txt">0</span>') + '</td>' +
          '<td><div class="cell-bar">' + E.charts.barra(pc, pc < 0.5 ? 'amber' : 'teal') + '<span>' + Math.round(pc * 100) + '%</span></div></td>' +
          '<td class="num">' + (t.atencao ? '<span class="att-num">' + t.atencao + '</span>' : '0') + '</td>' +
          '<td>' + t.fech + '/' + t.alunos + '</td><td class="num">' + t.dossies + '/' + t.alunos + '</td></tr>';
      });
      b += '</tbody></table></div><p class="muted sm">Linhas em âmbar: turmas sem nenhum registro na semana, um sinal para a coordenação apoiar a professora.</p></section>';

      var lista = Q.alunosTurma('4B').concat(Q.alunosTurma('4A')).map(function (a) { return { a: a, s: Q.sinais(a.id) }; }).filter(function (x) { return x.s.length; });
      var outros = att - lista.length;
      b += '<section class="card" id="atencao"><div class="card-h"><h3>Alunos com sinais de atenção</h3><span class="muted sm">' + att + ' na escola</span></div><ul class="att-list">';
      lista.forEach(function (x) {
        b += '<li><a href="#/gestao/aluno/' + x.a.id + '">' + U.avatar(x.a, 'sm') + '<span><b>' + U.esc(x.a.nome) + '</b><small>' + Q.turma(x.a.turma).nome + ' · ' + U.esc(x.s.join(' · ')) + '</small></span>' + U.icon('chev', 'chev') + '</a></li>';
      });
      b += '</ul>' + (outros > 0 ? '<p class="muted sm">+ ' + outros + ' em outras turmas. Neste protótipo, o detalhe por aluno está disponível para o 4º ano A e o 4º ano B.</p>' : '') + '</section>';
      b += '</div>';
      return { titulo: 'Painel da gestão', body: b };
    },
    on: { go: function (el) { E.app.go(el.getAttribute('data-href')); } }
  };

  /* Turma (gestão) */
  V.gTurma = {
    perfil: 'gestao',
    render: function (id) {
      var t = turmasStats().filter(function (x) { return x.id === id; })[0];
      if (!t) return { titulo: 'Turma', body: '<p>Turma não encontrada.</p>' };
      if (t.live && E.turmaAtiva) E.turmaAtiva.set(t.id);
      var b = '<a class="back-link" href="#/gestao">' + U.icon('back', 'ic-xs') + 'Painel da gestão</a>';
      b += gHead(t.nome, Q.prof(t.prof).nome + ' · ' + t.alunos + ' alunos · 2026', 'painel');
      var is4B = id === '4B';
      var freqTurma = is4B ? Q.taxaPresencaTurma('4B') : null;
      b += '<div class="kpis ' + (is4B ? '' : 'k3') + '"><div class="kpi-card"><div class="kc-lbl">Registros na semana</div><div class="kc-val">' + t.regSemana + '</div><div class="kc-sub">' + t.comRegistro + ' de ' + t.alunos + ' alunos com registro</div></div>' +
        '<div class="kpi-card att"><div class="kc-lbl">Sinais de atenção</div><div class="kc-val">' + t.atencao + '</div><div class="kc-sub">alunos</div></div>' +
        '<div class="kpi-card"><div class="kc-lbl">Fechamento 3º trimestre</div><div class="kc-val">' + t.fech + '<span class="kpi-of">/' + t.alunos + '</span></div>' + E.charts.barra(t.fech / t.alunos, 'navy') + '</div>' +
        (is4B && freqTurma && freqTurma.dias ? '<div class="kpi-card"><div class="kc-lbl">' + U.icon('calendar', 'ic-xs') + 'Frequência na semana</div><div class="kc-val">' + Math.round(freqTurma.taxa * 100) + '%</div><div class="kc-sub">' + U.plural(freqTurma.dias, 'chamada salva', 'chamadas salvas') + '</div>' + E.charts.barra(freqTurma.taxa, freqTurma.taxa < 0.85 ? 'amber' : 'teal') + '</div>' : '') + '</div>';
      if (!t.live) {
        b += '<section class="card"><p>' + U.icon('alert', 'ic-xs') + ' Último registro da turma: <b>' + U.dataBR(t.ultimo) + '</b>.</p><p class="muted">Neste protótipo, a lista de alunos com linha do tempo está disponível apenas para o <a href="#/gestao/turma/4B">4º ano B</a> e o <a href="#/gestao/turma/4A">4º ano A</a>. As demais turmas aparecem só com os números consolidados.</p></section>';
        return { titulo: t.nome, body: b };
      }
      b += '<section class="card"><div class="card-h"><h3>Alunos</h3><span class="muted sm">clique para abrir a linha do tempo (visão gestão)</span></div><div class="tbl-wrap"><table class="tbl hover"><thead><tr><th>Aluno</th><th class="num">Registros<br>2026</th><th>Último registro</th><th>Sinais de atenção</th><th>Saúde</th>' + (is4B ? '<th>Frequência</th><th>Fechamento</th><th>Dossiê</th>' : '') + '</tr></thead><tbody>';
      Q.alunosTurma(id).forEach(function (a) {
        var regs = Q.regsAluno(a.id), r26 = regs.filter(function (r) { return r.data >= '2026'; });
        var s = Q.sinais(a.id);
        var freqCell = '';
        if (is4B) {
          var pa = Q.resumoPresencaAluno(a.id);
          var pct = Math.round(pa.taxa * 100);
          freqCell = '<td class="nowrap">' + (pa.dias ? '<b class="' + (pct < 80 ? 't-att-txt' : '') + '">' + pct + '%</b>' + (pa.faltas ? ' <span class="muted sm">(' + U.plural(pa.faltas, 'falta', 'faltas') + ')</span>' : '') : '<span class="muted">—</span>') + '</td>';
        }
        b += '<tr data-act="go" data-href="#/gestao/aluno/' + a.id + '" tabindex="0" role="link"><td><span class="cell-al">' + U.avatar(a, 'sm') + '<b>' + U.esc(a.nome) + '</b></span></td><td class="num">' + r26.length + '</td><td class="nowrap">' + (regs[0] ? U.dataCurta(regs[0].data) + ' · ' + E.DIM[regs[0].dim].nome : '—') + '</td>' +
          '<td>' + (s.length ? '<span class="t-att-txt">' + U.esc(s[0]) + '</span>' : '<span class="muted">—</span>') + '</td><td>' + (a.atencoes.length ? '<span class="mini-chip sens">' + U.icon('lock', 'ic-xs') + 'sensível</span>' : '<span class="muted">—</span>') + '</td>' +
          (is4B ? freqCell + '<td>' + ui.status(Q.fechamento(a.id).status) + '</td><td>' + ui.status(Q.dossiePrep(a.id).status) + '</td>' : '') + '</tr>';
      });
      b += '</tbody></table></div></section>';
      return { titulo: t.nome, body: b };
    },
    on: { go: function (el) { E.app.go(el.getAttribute('data-href')); } }
  };

  /* ================= 8. Aluno (visão gestão + aba Fechamento editável) ================= */
  var revelados = {}, gFiltro = { id: null, f: 'todas' };
  var fechGestaoHandlers = E.fechamentoUI.handlers(function () {
    var ses = E.auth && E.auth.sessao ? E.auth.sessao() : null;
    return {
      alunoId: E.app.params[0],
      role: 'gestao',
      actorName: (ses && ses.user && ses.user.nome) || 'Marta Azevedo'
    };
  });
  var bolGestaoHandlers = E.notasUI.boletimHandlers(function () { return E.app.params[0]; });

  V.gAluno = {
    perfil: 'gestao',
    render: function (id, subTab) {
      var a = Q.aluno(id);
      if (!a) return { titulo: 'Aluno', body: '<p>Aluno não encontrado.</p>' };
      if (gFiltro.id !== id) gFiltro = { id: id, f: 'todas' };
      var aba = subTab === 'fechamento' ? 'fechamento' : (subTab === 'notas' ? 'notas' : 'visao');
      var regs = Q.regsAluno(id), masc = !revelados[id];
      var nSens = regs.filter(function (r) { return r.dim === 'sau'; }).length + a.atencoes.length;
      var fStatus = E.fechamento.get(a.id).status;

      var b = '<a class="back-link" href="#/gestao/turma/' + a.turma + '">' + U.icon('back', 'ic-xs') + Q.turma(a.turma).nome + '</a>';
      b += gHead(
        U.esc(a.nome),
        Q.turma(a.turma).nome + ' · na escola desde ' + a.desde + (aba === 'fechamento' ? ' · fechamento (edição e publicação habilitadas)' : (aba === 'notas' ? ' · boletim · Ensino Fundamental I' : ' · perfil do aluno')),
        'painel'
      );

      // Abas internas do Perfil do Aluno na Gestão
      b += '<nav class="subtabs wide-subtabs" aria-label="Seções do aluno">' +
        '<a href="#/gestao/aluno/' + a.id + '" class="' + (aba === 'visao' ? 'on' : '') + '"' + (aba === 'visao' ? ' aria-current="page"' : '') + '>' + U.icon('timeline', 'ic-xs') + 'Visão geral e linha do tempo</a>' +
        '<a href="#/gestao/aluno/' + a.id + '/notas" class="' + (aba === 'notas' ? 'on' : '') + '"' + (aba === 'notas' ? ' aria-current="page"' : '') + '>' + U.icon('grade', 'ic-xs') + 'Boletim / Notas</a>' +
        '<a href="#/gestao/aluno/' + a.id + '/fechamento" class="' + (aba === 'fechamento' ? 'on' : '') + '"' + (aba === 'fechamento' ? ' aria-current="page"' : '') + '>' + U.icon('clip', 'ic-xs') + 'Fechamento por bimestre<i class="st-dot st-' + fStatus + '" title="4º Bimestre: ' + U.esc(fStatus) + '"></i></a>' +
        '</nav>';

      if (nSens && aba === 'visao') b += '<div class="banner sens">' + U.icon('lock') + '<span><b>Este aluno tem ' + U.plural(nSens, 'dado sensível', 'dados sensíveis') + ' de saúde.</b> ' + (masc ? 'Ficam ocultos por padrão; ao mostrar, o acesso é registrado no log de privacidade.' : 'Visíveis nesta sessão — acesso registrado em nome de Marta Azevedo.') + '</span>' + (masc ? '<button type="button" class="btn sm" data-act="revelar">' + U.icon('eye') + 'Mostrar dados sensíveis</button>' : '<a class="link sm" href="#/gestao/lgpd">Ver registro de acessos</a>') + '</div>';
      var profs = {}; regs.forEach(function (r) { if (r.autora !== 'carla') profs[r.autora] = 1; });
      var s = Q.sinais(id);
      b += '<div class="g-aluno"><div class="ga-side">';
      var riscoAl = E.risco && E.risco.avaliarAluno ? E.risco.avaliarAluno(a.id) : null;
      b += '<section class="card prof-card">' + U.avatar(a, 'xl') + '<div class="pc-txt"><h2>' + U.esc(a.nome) + '</h2><p>' + Q.turma(a.turma).nome + ' · ' + Q.prof(Q.turma(a.turma).prof).nome + '</p><p class="muted sm">Responsável: ' + U.esc(a.resp) + ' (' + a.respRel + ')</p>' +
        (riscoAl && riscoAl.emAlerta
          ? '<div class="risk-prof-bar ' + (riscoAl.nivel === 'CRITICO' ? 'rb-crit' : 'rb-att') + '" style="margin-top:8px"><div class="rpb-top"><span class="risk-pill ' + (riscoAl.nivel === 'CRITICO' ? 'rb-crit' : 'rb-att') + '">' + U.icon('alert', 'ic-xs') + U.esc(riscoAl.label) + '</span><span class="rpb-reason">' + U.esc(riscoAl.motivoPrincipal) + '</span><a class="link sm" href="#/gestao/risco">Gerenciar no painel de risco</a></div></div>'
          : '') +
        '</div></section>';
      b += '<div class="stat-row"><div><b>' + regs.length + '</b><span>registros</span></div><div><b>' + a.hist.length + '</b><span>anos</span></div><div><b>' + Object.keys(profs).length + '</b><span>professoras</span></div></div>';
      if (s.length) b += '<div class="card att-signal">' + U.icon('alert') + '<div><b>Sinais de atenção</b>' + s.map(function (x) { return '<p>' + U.esc(x) + '</p>'; }).join('') + '</div></div>';
      if (a.turma === '4B') {
        var pa = Q.resumoPresencaAluno(a.id);
        if (pa.dias) {
          var pct = Math.round(pa.taxa * 100);
          b += '<section class="card pres-al-card"><div class="card-h"><h3>' + U.icon('calendar') + 'Frequência na semana</h3><span class="muted sm">' + U.plural(pa.dias, 'dia', 'dias') + '</span></div>' +
            '<div class="pres-al-top"><div><b class="' + (pct < 80 ? 't-att-txt' : '') + '">' + pct + '%</b></div><span class="muted sm">' + pa.presentes + ' P · ' + pa.faltas + ' F · ' + pa.atrasos + ' A' + (pa.justificadas ? ' · ' + pa.justificadas + ' J' : '') + '</span></div>' +
            '<div class="pres-hist">' + pa.hist.slice(0, 6).map(function (h) {
              return '<span class="ph-chip st-' + h.s + '" title="' + U.esc(E.PRES_STATUS[h.s].nome + (h.obs ? ' — ' + h.obs : '')) + '"><span>' + U.dataCurta(h.data) + '</span><b>' + h.s + '</b></span>';
            }).join('') + '</div></section>';
        }
      }
      b += ui.atencoesCard(a, { mascarar: masc });
      var respsAl = Q.responsaveisDoAluno(a.id);
      if (respsAl.length) {
        b += '<section class="card"><div class="card-h"><h3>' + U.icon('users') + 'Responsáveis vinculados</h3><span class="muted sm">N:N · ' + respsAl.length + '</span></div>' +
          '<ul class="resp-audit-list">' + respsAl.map(function (x) {
            return '<li><b>' + U.esc(x.responsavel.nome) + '</b> <span class="mini-chip">' + U.esc(x.vinculo.parentesco) + '</span>' +
              '<small><code class="sig-id">' + U.esc(x.responsavel.id) + '</code> · ' + U.esc(x.responsavel.email) + '</small></li>';
          }).join('') + '</ul></section>';
      }
      b += ui.funcionaCard(a);
      b += '<section class="card"><div class="card-h"><h3>Evolução por dimensão</h3></div>' + E.charts.evolucaoAluno(a, regs) + '</section>';
      b += '</div><div class="ga-main">';

      if (aba === 'fechamento') {
        var sesG = E.auth && E.auth.sessao ? E.auth.sessao() : null;
        var nomeG = (sesG && sesG.user && sesG.user.nome) || 'Marta Azevedo';
        b += E.fechamentoUI.render(a.id, { role: 'gestao', actorName: nomeG, canEdit: true });
      } else if (aba === 'notas') {
        b += E.notasUI.renderBoletim(a.id, { role: 'gestao', canEdit: true });
      } else {
        var intsAl = Q.interacoesAluno(a.id);
        if (intsAl.length) {
          b += '<section class="card"><div class="card-h"><h3>' + U.icon('msg') + 'Interações auditadas com responsáveis</h3><span class="muted sm">' + intsAl.length + '</span></div>' +
            '<div class="audit-feed">' + intsAl.slice().reverse().map(function (it) {
              var isFam = it.origem === 'responsavel';
              var autor = isFam
                ? 'Enviado por: <b>' + U.esc(it.responsavel_nome) + '</b> — ' + U.esc(it.parentesco) + ' de ' + U.esc(a.nome) + ' <code class="sig-id">' + U.esc(it.responsavel_id) + '</code>'
                : U.esc(it.autora_nome || 'Escola') + (it.lido_por && it.lido_por.length ? ' · lido por ' + it.lido_por.map(function (l) { return '<b>' + U.esc(l.nome) + '</b> (' + U.esc(l.parentesco) + ' · ' + U.esc(l.responsavel_id) + ')'; }).join(', ') : '');
              return '<div class="af-item ' + (isFam ? 'from-fam' : 'from-esc') + '">' +
                '<div class="af-top"><span class="af-tag">' + (it.tipo === 'justificativa' ? 'Justificativa' : (it.tipo === 'comunicado' ? 'Comunicado' : 'Mensagem')) + '</span><time>' + U.dataCurta(it.data) + (it.hora ? ' · ' + it.hora : '') + '</time></div>' +
                '<p>' + U.esc(it.texto) + '</p><small>' + autor + '</small></div>';
            }).join('') + '</div></section>';
        }
        b += '<section class="card"><div class="card-h"><h3>Linha do tempo</h3><span class="muted sm">' + a.hist[0].ano + '–2026</span></div>';
        b += '<div id="tlFiltros">' + ui.filtros(regs, gFiltro.f) + '</div><div id="tlList">' + ui.timelineLista(a, regs, gFiltro.f, { mascarar: masc }) + '</div></section>';
      }
      b += '</div></div>';
      return { titulo: a.nome + (aba === 'fechamento' ? ' · Fechamento' : (aba === 'notas' ? ' · Boletim' : '')), body: b };
    },
    on: Object.assign({
      revelar: function () {
        var id = E.app.params[0], a = Q.aluno(id);
        revelados[id] = true;
        E.store.logAcesso('Visualizou dado sensível (saúde)', a.nome, true);
        E.app.render({ keepScroll: true });
        E.app.toast(U.icon('lock') + ' Acesso a dado sensível registrado.');
      },
      filtro: function (el) {
        gFiltro.f = el.getAttribute('data-f');
        var a = Q.aluno(gFiltro.id), regs = Q.regsAluno(a.id);
        document.getElementById('tlFiltros').innerHTML = ui.filtros(regs, gFiltro.f);
        document.getElementById('tlList').innerHTML = ui.timelineLista(a, regs, gFiltro.f, { mascarar: !revelados[a.id] });
      }
    }, fechGestaoHandlers.on, bolGestaoHandlers.on),
    input: Object.assign({}, fechGestaoHandlers.input)
  };

  /* ================= 9. Privacidade e LGPD ================= */
  V.lgpd = {
    perfil: 'gestao',
    render: function () {
      var b = gHead('Privacidade e LGPD', 'Dados de crianças: quem vê o quê, base legal e registro de acessos', 'lgpd');
      b += hipStrip('Transversal', null, 'risco apontado no feedback do P02: dados de menores e dados de saúde precisam de regras claras desde o desenho do produto.');
      var Y = '<span class="perm y">' + U.icon('check', 'ic-xs') + '</span>';
      var N = '<span class="perm n">—</span>';
      function P(t, cls) { return '<span class="perm ' + (cls || 'p') + '">' + t + '</span>'; }
      var linhas = [
        ['Registros pedagógicos (aprendizagem, comportamento, socioemocional)', P('ver e registrar · própria turma', 'y'), P('leitura · na passagem'), P('leitura'), P('leitura'), N],
        ['Saúde e atenção ' + '<span class="sens">' + U.icon('lock', 'ic-xs') + 'sensível</span>', P('ver e registrar · própria turma', 'y'), P('leitura · na passagem'), P('oculto; mostrar fica registrado', 'w'), P('oculto; mostrar fica registrado', 'w'), P('informa e atualiza', 'p')],
        ['Família (contatos e combinados)', P('ver e registrar', 'y'), P('leitura'), P('leitura'), P('leitura'), N],
        ['Devolutiva do período', P('escreve e envia', 'y'), N, P('leitura'), P('leitura'), P('recebe', 'p')],
        ['Dossiê de passagem', P('prepara', 'y'), P('leitura', 'y'), P('leitura'), P('leitura'), N],
        ['Painel agregado da escola', N, N, Y, Y, N]
      ];
      b += '<section class="card"><div class="card-h"><h3>Quem vê o quê, por perfil</h3></div><div class="tbl-wrap"><table class="tbl perm-tbl"><thead><tr><th>Dado</th><th>Professora regente</th><th>Professora que recebe a turma</th><th>Coordenação</th><th>Direção</th><th>Família</th></tr></thead><tbody>' +
        linhas.map(function (l) { return '<tr>' + l.map(function (c, i) { return i ? '<td>' + c + '</td>' : '<th scope="row">' + c + '</th>'; }).join('') + '</tr>'; }).join('') +
        '</tbody></table></div><p class="muted sm">A professora só acessa alunos das próprias turmas. O acesso à turma do ano seguinte é liberado pela coordenação no período de passagem (dezembro). Tentativas fora do perfil são negadas e registradas.</p></section>';
      b += '<div class="g-grid2">';
      b += '<section class="card"><div class="card-h"><h3>Base legal e consentimento</h3></div>' +
        '<ul class="blist"><li><b>Dados de crianças</b> são tratados no melhor interesse da criança, com consentimento específico de pelo menos um dos responsáveis, colhido na matrícula (LGPD, art. 14).</li>' +
        '<li><b>Dados de saúde</b> são dados pessoais sensíveis (LGPD, art. 11): usados só para proteger a criança na escola; nunca entram automaticamente em devolutivas nem em relatórios.</li>' +
        '<li><b>Finalidade única:</b> acompanhamento pedagógico. Sem publicidade e sem compartilhamento com terceiros.</li></ul>' +
        '<div class="consent"><div class="row-between"><b>Termos de consentimento renovados para 2027</b><span>258 de 266</span></div>' + E.charts.barra(258 / 266, 'teal') +
        '<div class="row-between sm"><span>4º ano B</span><span>23 de 24 · 1 pendente (lembrete enviado em 28/11)</span></div></div>' +
        '<p class="muted sm">Textos jurídicos ilustrativos do protótipo; a política definitiva será validada com assessoria jurídica.</p></section>';
      b += '<section class="card"><div class="card-h"><h3>Princípios no desenho do produto</h3></div><ul class="plist">' +
        '<li>' + U.icon('shield') + '<span><b>Minimização</b> — marcadores no lugar de textos longos; nota livre é opcional e curta.</span></li>' +
        '<li>' + U.icon('lock') + '<span><b>Dado sensível sinalizado</b> — saúde aparece com cadeado e fica oculta por padrão na visão da gestão.</span></li>' +
        '<li>' + U.icon('eye') + '<span><b>Registro de acessos</b> — quem viu o quê, quando e com qual perfil (abaixo).</span></li>' +
        '<li>' + U.icon('users') + '<span><b>Acesso por perfil e por turma</b> — cada pessoa vê só o que precisa para o seu papel.</span></li>' +
        '<li>' + U.icon('file') + '<span><b>Direitos do titular</b> — exportação do histórico para os responsáveis e exclusão quando o aluno deixa a escola (prazo de retenção a definir).</span></li></ul></section>';
      b += '</div>';
      b += '<section class="card"><div class="card-h"><h3>Registro de acessos recentes</h3><span class="muted sm">inclui as ações desta demonstração (professora, gestão e responsáveis)</span></div><div class="tbl-wrap"><table class="tbl"><thead><tr><th>Quando</th><th>Quem</th><th>Perfil</th><th>Ação</th><th>Aluno / turma</th></tr></thead><tbody>' +
        st().acessos.slice(0, 20).map(function (x) {
          var quemHtml = U.esc(x.quem) + (x.responsavel_id ? ' <code class="sig-id">' + U.esc(x.responsavel_id) + '</code>' : '');
          return '<tr class="' + (x.novo ? 'row-new' : '') + (x.negado ? ' row-warn' : '') + '"><td>' + U.dataCurta(x.quando) + ' ' + x.quando.slice(11, 16) + '</td><td>' + quemHtml + '</td><td>' + U.esc(x.perfil) + '</td><td>' + (x.sensivel ? '<span class="sens">' + U.icon('lock', 'ic-xs') + '</span> ' : '') + U.esc(x.acao) + '</td><td>' + U.esc(x.alvo) + '</td></tr>';
        }).join('') + '</tbody></table></div></section>';
      return { titulo: 'Privacidade e LGPD', body: b };
    }
  };

  /* ================= 10. Modo teste ================= */
  function stats(log) {
    var v = log.filter(function (t) { return !t.desfeito && t.modo !== 'lote'; });
    var d = v.map(function (t) { return t.duracao_ms; }).sort(function (a, b) { return a - b; });
    var n = d.length;
    if (!n) return { n: 0 };
    var med = n % 2 ? d[(n - 1) / 2] : (d[n / 2 - 1] + d[n / 2]) / 2;
    return {
      n: n, media: d.reduce(function (s, x) { return s + x; }, 0) / n, mediana: med, min: d[0], max: d[n - 1],
      ate10: v.filter(function (t) { return t.duracao_ms <= 10000; }).length / n,
      toques: v.reduce(function (s, t) { return s + t.toques; }, 0) / n,
      semDigitar: v.filter(function (t) { return !t.com_nota || t.ditado; }).length / n,
      tres: v.filter(function (t) { return t.toques <= 3; }).length / n
    };
  }
  V.teste = {
    perfil: 'apoio',
    render: function () {
      var log = st().testLog, s = stats(log);
      var b = '<a class="back-link" href="#/turma">' + U.icon('back', 'ic-xs') + 'Voltar ao protótipo</a>';
      b += '<div class="g-head"><div><div class="kicker">Apoio ao teste · H1 (hipótese crítica)</div><h1>Modo teste</h1><p>Tempos de cada registro feito nesta sessão do navegador, para medir se o registro cabe na aula.</p></div></div>';
      b += '<div class="g-grid2 top">';
      b += '<section class="card"><div class="card-h"><h3>Sessão de teste</h3></div><label class="lbl" for="part">Código da participante (opcional)</label><input id="part" class="inp" data-in="part" placeholder="Ex.: P01" value="' + U.esc(st().participante) + '"><p class="hint">Vai junto em cada linha do CSV. Não use nomes reais.</p>' +
        '<ol class="steps-list"><li>Peça à professora para registrar 5 observações sobre alunos diferentes, como faria em aula.</li><li>Não explique a tela antes; observe onde ela hesita.</li><li>Exporte o CSV ao final e zere os tempos antes da próxima participante.</li></ol>' +
        '<div class="row-btns"><a class="btn primary" href="#/registrar">' + U.icon('plus') + 'Abrir registro rápido</a><button type="button" class="btn" data-act="csv" ' + (log.length ? '' : 'disabled') + '>' + U.icon('download') + 'Exportar CSV</button><button type="button" class="btn ghost" data-act="zerar" ' + (log.length ? '' : 'disabled') + '>' + U.icon('x') + 'Zerar tempos</button></div></section>';
      b += '<section class="card"><div class="card-h"><h3>Resumo (registros individuais)</h3></div>';
      if (!s.n) b += '<p class="empty">Nenhum registro individual nesta sessão ainda. Faça um registro rápido e volte aqui.</p>';
      else b += '<div class="tstats"><div><b>' + s.n + '</b><span>registros</span></div><div><b>' + U.seg(s.media) + ' s</b><span>tempo médio</span></div><div><b>' + U.seg(s.mediana) + ' s</b><span>mediana</span></div><div><b>' + Math.round(s.ate10 * 100) + '%</b><span>em até 10 s</span></div>' +
        '<div><b>' + U.num(s.toques, 1) + '</b><span>toques em média</span></div><div><b>' + Math.round(s.tres * 100) + '%</b><span>em até 3 toques</span></div><div><b>' + Math.round(s.semDigitar * 100) + '%</b><span>sem digitar</span></div><div><b>' + U.seg(s.min) + '–' + U.seg(s.max) + ' s</b><span>mais rápido – mais lento</span></div></div>';
      b += '<p class="muted sm">Tempo medido do toque no aluno até o registro salvo. Registros desfeitos e em lote ficam fora das médias.</p></section></div>';
      b += '<section class="card"><div class="card-h"><h3>Registros desta sessão</h3><span class="muted sm">' + log.length + '</span></div>';
      if (log.length) {
        b += '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>#</th><th>Hora</th><th>Aluno</th><th>Modo</th><th>Dimensão · marcadores</th><th class="num">Toques</th><th class="num">Tempo</th><th>Nota</th></tr></thead><tbody>' +
          log.map(function (t, i) {
            var h = new Date(t.quando);
            return '<tr class="' + (t.desfeito ? 'row-off' : '') + '"><td>' + (i + 1) + '</td><td>' + U.pad(h.getHours()) + ':' + U.pad(h.getMinutes()) + ':' + U.pad(h.getSeconds()) + '</td><td>' + U.esc(t.aluno) + '</td><td>' + t.modo + (t.desfeito ? ' (desfeito)' : '') + '</td><td>' + U.esc(t.dimensao) + ' · ' + U.esc(t.marcadores) + '</td><td class="num">' + t.toques + '</td><td class="num"><b>' + U.seg(t.duracao_ms) + ' s</b></td><td>' + (t.com_nota ? (t.ditado ? 'ditada' : 'digitada') : '—') + '</td></tr>';
          }).join('') + '</tbody></table></div>';
      } else b += '<p class="empty">Os registros feitos no protótipo aparecem aqui.</p>';
      b += '</section>';
      b += '<section class="card"><div class="card-h"><h3>Dados do protótipo</h3></div><p class="muted">Todos os dados são fictícios e ficam só neste navegador (localStorage' + (E.store.persistente ? '' : ' indisponível — usando memória temporária') + '). Restaurar apaga registros, fechamentos, dossiês e tempos desta demonstração.</p><button type="button" class="btn ghost" data-act="restaurar">' + U.icon('reset') + 'Restaurar dados originais</button></section>';
      return { titulo: 'Modo teste', body: b };
    },
    on: {
      csv: function () {
        var log = st().testLog;
        var cols = ['participante', 'data_hora', 'aluno', 'modo', 'dimensao', 'marcadores', 'toques', 'duracao_s', 'com_nota', 'ditado', 'desfeito'];
        var q = function (v) { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
        var linhas = [cols.join(';')].concat(log.map(function (t) {
          var d = new Date(t.quando), quando = d.getFullYear() + '-' + U.pad(d.getMonth() + 1) + '-' + U.pad(d.getDate()) + ' ' + U.pad(d.getHours()) + ':' + U.pad(d.getMinutes()) + ':' + U.pad(d.getSeconds());
          return [t.participante || st().participante, quando, t.aluno, t.modo, t.dimensao, t.marcadores, t.toques, U.seg(t.duracao_ms), t.com_nota ? 'sim' : 'não', t.ditado ? 'sim' : 'não', t.desfeito ? 'sim' : 'não'].map(q).join(';');
        }));
        var blob = new Blob(['﻿' + linhas.join('\r\n')], { type: 'text/csv;charset=utf-8' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'e-DUC_teste_' + (st().participante || 'sessao').replace(/[^\w-]/g, '') + '_' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.csv';
        document.body.appendChild(a); a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
        E.app.toast(U.icon('download') + ' CSV exportado.');
      },
      zerar: function () {
        if (!window.confirm('Zerar os tempos registrados nesta sessão?')) return;
        st().testLog = []; E.store.save(); E.app.render();
        E.app.toast(U.icon('check') + ' Tempos zerados.');
      }
    },
    input: { part: function (el) { st().participante = el.value.trim(); E.store.save(); } }
  };
})();
