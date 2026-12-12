/* e-DUC · Notas e Avaliações (BNCC Fundamental I) — Diário em Lote (Professora/Gestão) e Boletim (Aluno) */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, N = E.notas;
  var V = E.views = E.views || {};

  function novoEstado() {
    return {
      prof:   { period: 3, subject: 'port', modo: 'parcial', busca: '', draft: null, draftKey: '', dirty: false, erro: '' },
      gestao: { period: 3, subject: 'port', modo: 'parcial', busca: '', draft: null, draftKey: '', dirty: false, erro: '' },
      mostrarParciais: false
    };
  }

  var notasUI = novoEstado();

  function formatInputVal(v) {
    if (v === null || v === undefined || v === '') return '';
    return Number(v).toFixed(1).replace('.', ',');
  }

  function turmaDoContexto(role) {
    return E.turmaAtiva ? E.turmaAtiva.get(role) : '4B';
  }

  function garantirFiltroValido(stUi) {
    var cfg = N.config();
    if (cfg.periodos.indexOf(stUi.period) < 0) stUi.period = cfg.periodos[cfg.periodos.length - 1];
    var subs = N.disciplinas(false);
    if (!subs.some(function (s) { return s.id === stUi.subject; })) {
      stUi.subject = subs[0] ? subs[0].id : 'port';
    }
  }

  function chaveDraft(role, stUi) {
    return turmaDoContexto(role) + '|' + stUi.subject + '|' + stUi.period + '|' + stUi.modo;
  }

  function carregarDraft(role, stUi, force) {
    garantirFiltroValido(stUi);
    var turmaId = turmaDoContexto(role);
    var k = chaveDraft(role, stUi);
    if (!force && stUi.draft && stUi.draftKey === k) return;
    var alunos = Q.alunosTurma(turmaId);
    var d = {};
    alunos.forEach(function (a) {
      var g = N.nota(a.id, stUi.subject, stUi.period);
      d[a.id] = {
        prova: g && g.prova != null ? formatInputVal(g.prova) : '',
        trabalho: g && g.trabalho != null ? formatInputVal(g.trabalho) : '',
        participacao: g && g.participacao != null ? formatInputVal(g.participacao) : '',
        nota_consolidada: g ? formatInputVal(g.nota_consolidada != null ? g.nota_consolidada : g.media_periodo) : ''
      };
    });
    stUi.draft = d;
    stUi.draftKey = k;
    stUi.dirty = false;
    stUi.erro = '';
  }

  function previewMediaDraft(row, modo) {
    if (!row) return { ok: true, media: null, nivel: 'vazio' };
    if (modo === 'consolidada') {
      var pc = N.parseNota(row.nota_consolidada);
      if (!pc.ok) return { ok: false, media: null, nivel: 'err' };
      return { ok: true, media: pc.value, nivel: N.nivelNota(pc.value) };
    }
    var pp = N.parseNota(row.prova);
    var pt = N.parseNota(row.trabalho);
    var pa = N.parseNota(row.participacao);
    if (!pp.ok || !pt.ok || !pa.ok) return { ok: false, media: null, nivel: 'err' };
    var m = N.calcularMedia({ prova: pp.value, trabalho: pt.value, participacao: pa.value });
    return { ok: true, media: m, nivel: N.nivelNota(m) };
  }

  function pillNota(val, nivel) {
    if (val === null || val === undefined) return '<span class="grade-pill gp-vazio">—</span>';
    return '<span class="grade-pill gp-' + (nivel || N.nivelNota(val)) + '">' + N.formatNota(val) + '</span>';
  }

  /* ---------- Componente Reutilizável: Boletim Escolar (Fundamental I · BNCC) ---------- */
  function renderBoletim(alunoId, opts) {
    opts = opts || {};
    var a = Q.aluno(alunoId);
    if (!a) return '<p class="empty">Aluno não encontrado.</p>';
    var bol = N.boletimAluno(a.id);
    var cfg = bol.config;
    var isResp = opts.role === 'responsavel';
    var turma = Q.turma(a.turma);
    var respsAl = Q.responsaveisDoAluno(a.id);

    var b = '';

    // Cabeçalho / KPIs do boletim
    b += '<section class="card bol-head">' +
      '<div class="card-h"><h3>' + U.icon('grade') + 'Boletim Escolar · 2026</h3>' +
      '<span class="mini-chip">' + (cfg.regime === 'bimestre' ? 'Bimestral' : 'Trimestral') + ' · Média ' + N.formatNota(cfg.mediaAprovacao) + '</span></div>' +
      '<p class="muted sm">' + U.esc(a.nome) + ' · ' + U.esc(turma ? turma.nome : a.turma) + ' · Ensino Fundamental I</p>' +
      '<div class="fech-kpis">' +
      '<div><small>Média geral</small><b class="' + (bol.mediaGeral != null && bol.mediaGeral < cfg.mediaAprovacao ? 't-sens-txt' : '') + '">' + N.formatNota(bol.mediaGeral) + '</b></div>' +
      '<div><small>Disciplinas ativas</small><b>' + bol.linhas.length + '</b></div>' +
      '<div><small>Abaixo de ' + N.formatNota(cfg.mediaAprovacao) + '</small><b class="' + (bol.disciplinasAbaixo ? 't-sens-txt' : 't-ok-txt') + '">' + bol.disciplinasAbaixo + '</b></div>' +
      '</div>';

    if (bol.disciplinasAbaixo > 0) {
      b += '<div class="warn-line" style="margin-top:10px">' + U.icon('alert', 'ic-xs') +
        '<span><b>' + U.plural(bol.disciplinasAbaixo, 'disciplina abaixo', 'disciplinas abaixo') + ' da média escolar (' + N.formatNota(cfg.mediaAprovacao) + ')</b> destacada em vermelho/âmbar para acompanhamento pedagógico.</span></div>';
    }
    b += '</section>';

    // Tabela responsiva do boletim (disciplinas nas linhas, períodos + média final nas colunas)
    b += '<section class="card bol-card">' +
      '<div class="card-h"><h3>Notas por disciplina</h3>' +
      '<button type="button" class="link sm" data-act="bolToggleParciais">' + (notasUI.mostrarParciais ? 'Ocultar parciais' : 'Ver notas parciais') + '</button></div>';

    b += '<div class="tbl-wrap"><table class="tbl boletim-tbl"><thead><tr>' +
      '<th>Disciplina</th>' +
      cfg.periodos.map(function (p) { return '<th class="num">' + p + 'º ' + cfg.rotuloCurto + '</th>'; }).join('') +
      '<th class="num">Média<br>Final</th><th>Situação</th></tr></thead><tbody>';

    bol.linhas.forEach(function (lin) {
      var sub = lin.subject;
      var sitHtml;
      if (lin.mediaFinal === null) sitHtml = '<span class="status s-pend">Sem notas</span>';
      else if (lin.abaixoMedia) sitHtml = '<span class="status s-crit">Atenção</span>';
      else sitHtml = '<span class="status s-ok">Na média</span>';

      b += '<tr class="' + (lin.abaixoMedia ? 'row-grade-low' : '') + '">' +
        '<td><div class="bol-sub"><b>' + U.esc(sub.name) + '</b></div></td>';

      cfg.periodos.forEach(function (p) {
        var cel = lin.periodos[p];
        var tip = '';
        if (cel.rec) {
          tip = cel.rec.nota_consolidada != null
            ? 'Nota consolidada: ' + N.formatNota(cel.rec.nota_consolidada)
            : 'Prova: ' + N.formatNota(cel.rec.prova) + ' · Trab.: ' + N.formatNota(cel.rec.trabalho) + ' · Part.: ' + N.formatNota(cel.rec.participacao);
          tip += ' (' + cel.rec.teacher_name + ' · ' + U.dataCurta(cel.rec.updated_at) + ')';
        }
        b += '<td class="num" title="' + U.esc(tip) + '">' + pillNota(cel.media, cel.nivel) + '</td>';
      });

      b += '<td class="num">' + pillNota(lin.mediaFinal, lin.nivelFinal) + '</td>' +
        '<td>' + sitHtml + '</td></tr>';

      // Linha opcional de detalhamento de avaliações parciais (Prova, Trabalho, Participação)
      if (notasUI.mostrarParciais) {
        var dets = cfg.periodos.map(function (p) {
          var cel = lin.periodos[p];
          if (!cel.rec) return '<span><b>' + p + 'º ' + cfg.rotuloCurto + ':</b> —</span>';
          if (cel.rec.nota_consolidada != null) {
            return '<span><b>' + p + 'º ' + cfg.rotuloCurto + ':</b> Consolidada ' + N.formatNota(cel.rec.nota_consolidada) + '</span>';
          }
          return '<span><b>' + p + 'º ' + cfg.rotuloCurto + ':</b> Prova ' + N.formatNota(cel.rec.prova) +
            ' · Trab. ' + N.formatNota(cel.rec.trabalho) + ' · Part. ' + N.formatNota(cel.rec.participacao) + '</span>';
        }).join('');
        b += '<tr class="bol-parciais-row"><td colspan="' + (cfg.periodos.length + 3) + '"><div class="bol-parciais">' + dets + '</div></td></tr>';
      }
    });

    b += '</tbody></table></div>';
    b += '<div class="bol-legend">' +
      '<span><i class="gp-dot ok"></i>Na média (&ge; ' + N.formatNota(cfg.mediaAprovacao) + ')</span>' +
      '<span><i class="gp-dot att"></i>Em atenção (' + N.formatNota(Math.max(0, cfg.mediaAprovacao - 1)) + '–' + N.formatNota(Math.max(0, cfg.mediaAprovacao - 0.1)) + ')</span>' +
      '<span><i class="gp-dot crit"></i>Abaixo (&lt; ' + N.formatNota(Math.max(0, cfg.mediaAprovacao - 1)) + ')</span>' +
      '</div></section>';

    // Bloco de ciência auditada (Responsável confirma; Professora/Gestão auditam + atalho para lançar notas)
    if (isResp && opts.ses) {
      var resp = opts.ses.responsavel, vinc = opts.ses.vinculo;
      var scopeAtual = 'Boletim 2026 (' + (cfg.regime === 'bimestre' ? 'Bimestral' : 'Trimestral') + ')';
      var minhaView = bol.views.filter(function (v) { return v.responsavel_id === resp.id && v.period_scope === scopeAtual; })[0];

      b += '<section class="card fech-ciencia">';
      if (!minhaView) {
        b += '<div class="card-h"><h3>' + U.icon('shield') + 'Ciência do boletim</h3><span class="status s-rev">Somente leitura</span></div>' +
          '<p class="muted sm">Confirme que você visualizou as notas de <b>' + U.esc(a.nome) + '</b>. A escola registra seu nome, parentesco e ID na trilha de auditoria.</p>' +
          '<div class="sig-preview">' + U.icon('shield', 'ic-xs') + '<span>Registro auditado: <b>' + U.esc(resp.nome) + ' — ' + U.esc(vinc.parentesco) + ' de ' + U.esc(a.nome) + '</b> <code class="sig-id">' + U.esc(resp.id) + '</code></span></div>' +
          '<button type="button" class="btn primary block" data-act="bolConfirmarCiencia">' + U.icon('check') + 'Confirmar ciência do boletim como ' + U.esc(U.primeiro(resp.nome)) + '</button>';
      } else {
        b += '<div class="banner ok" style="margin-bottom:8px">' + U.icon('check') +
          '<span><b>Ciência do boletim confirmada por você</b> (' + U.esc(resp.nome) + ' · ' + U.esc(vinc.parentesco) + ') em ' +
          U.dataCurta(minhaView.viewed_at) + ' às ' + minhaView.viewed_at.slice(11, 16) + '.</span></div>';
      }
      if (bol.views.length) {
        b += '<div class="read-list">Visualizado e confirmado por: ' + bol.views.map(function (v) {
          return '<span><b>' + U.esc(v.responsavel_nome) + '</b> (' + U.esc(v.parentesco) + ' · <code class="sig-id">' + U.esc(v.responsavel_id) + '</code> · ' + U.dataCurta(v.viewed_at) + ' ' + v.viewed_at.slice(11, 16) + ')</span>';
        }).join(' · ') + '</div>';
      }
      b += '</section>';
    } else {
      // Professora / Gestão: botão rápido para diário de classe + auditoria de visualizações da família
      var linkDiario = opts.role === 'gestao' ? '#/gestao/notas' : '#/notas';
      if (opts.canEdit !== false) {
        b += '<a class="btn primary block" style="margin-bottom:12px" href="' + linkDiario + '">' + U.icon('edit') + 'Abrir diário de notas da turma</a>';
      }
      b += '<section class="card fech-audit"><div class="card-h"><h3>' + U.icon('shield') + 'Ciência do boletim (responsáveis)</h3>' +
        '<span class="muted sm">' + bol.views.length + ' de ' + Math.max(respsAl.length, bol.views.length) + '</span></div>';
      if (!bol.views.length) {
        b += '<p class="muted sm">Nenhum responsável confirmou a visualização do boletim ainda.</p>';
      } else {
        b += '<ul class="resp-audit-list">' + bol.views.map(function (v) {
          return '<li><b>' + U.esc(v.responsavel_nome) + '</b> <span class="mini-chip">' + U.esc(v.parentesco) + '</span>' +
            '<small>' + U.icon('check', 'ic-xs') + ' ' + U.esc(v.period_scope) + ' · ' + U.dataCurta(v.viewed_at) + ' às ' + v.viewed_at.slice(11, 16) +
            ' · <code class="sig-id">' + U.esc(v.responsavel_id) + '</code></small></li>';
        }).join('') + '</ul>';
      }
      b += '</section>';
    }

    return b;
  }

  /* ---------- Componente Reutilizável: Diário de Classe / Lançamento em Lote ---------- */
  function renderGradebook(role, stUi) {
    carregarDraft(role, stUi, false);
    var turmaId = turmaDoContexto(role);
    var cfg = N.config();
    var subs = N.disciplinas(false);
    var subAtual = N.disciplina(stUi.subject) || subs[0];
    var alunos = Q.alunosTurma(turmaId);
    var resumo = N.resumoTurma(turmaId, stUi.subject, stUi.period);
    var isParcial = stUi.modo === 'parcial';

    var b = '';

    // Controles de seleção (Disciplina em destaque em largura total + Período + Modo)
    b += '<section class="card gb-filters">';
    b += '<div class="gb-disc-box">' +
      '<label class="lbl first gb-disc-lbl" for="gbDisc">' + U.icon('book', 'ic-xs') + 'Disciplina</label>' +
      '<div class="gb-disc-wrap">' +
      '<select id="gbDisc" class="inp gb-disc-sel" data-chg="gbDisc">' +
      subs.map(function (s) {
        return '<option value="' + s.id + '"' + (s.id === stUi.subject ? ' selected' : '') + '>' + U.esc(s.name) + '</option>';
      }).join('') +
      '</select></div></div>';

    // Seletor de período (Bimestres ou Trimestres)
    b += '<span class="lbl">' + (cfg.regime === 'bimestre' ? 'Bimestre' : 'Trimestre') + '</span>' +
      '<div class="seg tight" role="group" aria-label="Período">' +
      cfg.periodos.map(function (p) {
        return '<button type="button" data-act="gbPeriodo" data-p="' + p + '" class="' + (stUi.period === p ? 'on' : '') + '">' + p + 'º ' + cfg.rotuloCurto + '</button>';
      }).join('') + '</div>';

    // Modo de lançamento: Parciais vs Consolidada
    b += '<div class="seg tight" role="group" aria-label="Modo de lançamento">' +
      '<button type="button" data-act="gbModo" data-m="parcial" class="' + (isParcial ? 'on' : '') + '">Parciais (Prova · Trab. · Part.)</button>' +
      '<button type="button" data-act="gbModo" data-m="consolidada" class="' + (!isParcial ? 'on' : '') + '">Nota consolidada (0–10)</button>' +
      '</div>';

    // Resumo ao vivo da disciplina/período
    b += '<div class="fech-kpis">' +
      '<div><small>Lançadas</small><b>' + resumo.lancados + '/' + resumo.total + '</b></div>' +
      '<div><small>Média da turma</small><b>' + N.formatNota(resumo.media) + '</b></div>' +
      '<div><small>Abaixo de ' + N.formatNota(cfg.mediaAprovacao) + '</small><b class="' + (resumo.abaixo ? 't-sens-txt' : 't-ok-txt') + '">' + resumo.abaixo + '</b></div>' +
      '</div>';
    b += '</section>';

    if (stUi.erro) {
      b += '<div class="banner sens">' + U.icon('alert') + '<span>' + U.esc(stUi.erro) + '</span></div>';
    }

    // Busca rápida de aluno na planilha
    b += '<div class="search" style="margin-bottom:10px">' + U.icon('search') +
      '<input type="search" data-in="gbBusca" placeholder="Filtrar aluno na grade..." aria-label="Filtrar aluno" value="' + U.esc(stUi.busca) + '"></div>';

    // Planilha / Diário de classe interativo
    b += '<section class="card gb-sheet">';
    b += '<div class="card-h"><h3>' + U.esc(subAtual.name) + ' · ' + N.periodoNome(stUi.period) + '</h3>' +
      '<span class="muted sm">' + (isParcial ? 'Pesos: 50% / 30% / 20%' : 'Escala 0,0 a 10,0') + '</span></div>';

    if (isParcial) {
      b += '<div class="gb-cols-head parcial"><span>Aluno</span><span>Prova</span><span>Trab.</span><span>Part.</span><span>Média</span></div>';
    } else {
      b += '<div class="gb-cols-head cons"><span>Aluno</span><span>Nota (0–10)</span><span>Status</span></div>';
    }

    var q = stUi.busca.trim().toLowerCase();
    var mostrados = 0;
    b += '<ul class="gb-list">';
    alunos.forEach(function (a) {
      if (q && a.nome.toLowerCase().indexOf(q) < 0) return;
      mostrados++;
      var row = stUi.draft[a.id] || { prova: '', trabalho: '', participacao: '', nota_consolidada: '' };
      var prev = previewMediaDraft(row, stUi.modo);
      var saved = N.nota(a.id, stUi.subject, stUi.period);
      var metaAud = saved ? (saved.teacher_name.replace('Prof.ª ', '') + ' · ' + U.dataCurta(saved.updated_at)) : 'Sem nota lançada';
      var linkPerfil = role === 'gestao' ? ('#/gestao/aluno/' + a.id + '/notas') : ('#/aluno/' + a.id + '/notas');

      if (isParcial) {
        var ppOk = N.parseNota(row.prova).ok;
        var ptOk = N.parseNota(row.trabalho).ok;
        var paOk = N.parseNota(row.participacao).ok;
        b += '<li class="gb-row parcial' + (prev.nivel === 'crit' || prev.nivel === 'att' ? ' is-low' : '') + '">' +
          '<div class="gb-al"><a href="' + linkPerfil + '"><b>' + U.esc(a.nome) + '</b></a><small>' + U.esc(metaAud) + '</small></div>' +
          '<input class="gb-inp' + (!ppOk ? ' invalid' : '') + '" type="text" inputmode="decimal" maxlength="4" placeholder="—" data-in="gbVal" data-id="' + a.id + '" data-f="prova" aria-label="Prova de ' + U.esc(a.nome) + '" value="' + U.esc(row.prova) + '">' +
          '<input class="gb-inp' + (!ptOk ? ' invalid' : '') + '" type="text" inputmode="decimal" maxlength="4" placeholder="—" data-in="gbVal" data-id="' + a.id + '" data-f="trabalho" aria-label="Trabalho de ' + U.esc(a.nome) + '" value="' + U.esc(row.trabalho) + '">' +
          '<input class="gb-inp' + (!paOk ? ' invalid' : '') + '" type="text" inputmode="decimal" maxlength="4" placeholder="—" data-in="gbVal" data-id="' + a.id + '" data-f="participacao" aria-label="Participação de ' + U.esc(a.nome) + '" value="' + U.esc(row.participacao) + '">' +
          '<div class="gb-med" id="gbMed_' + a.id + '">' + (prev.ok ? pillNota(prev.media, prev.nivel) : '<span class="grade-pill gp-crit">!</span>') + '</div>' +
          '</li>';
      } else {
        var pcOk = N.parseNota(row.nota_consolidada).ok;
        b += '<li class="gb-row cons' + (prev.nivel === 'crit' || prev.nivel === 'att' ? ' is-low' : '') + '">' +
          '<div class="gb-al"><a href="' + linkPerfil + '"><b>' + U.esc(a.nome) + '</b></a><small>' + U.esc(metaAud) + '</small></div>' +
          '<input class="gb-inp lg' + (!pcOk ? ' invalid' : '') + '" type="text" inputmode="decimal" maxlength="4" placeholder="0,0" data-in="gbVal" data-id="' + a.id + '" data-f="nota_consolidada" aria-label="Nota consolidada de ' + U.esc(a.nome) + '" value="' + U.esc(row.nota_consolidada) + '">' +
          '<div class="gb-med" id="gbMed_' + a.id + '">' + (prev.ok ? pillNota(prev.media, prev.nivel) : '<span class="grade-pill gp-crit">0–10</span>') + '</div>' +
          '</li>';
      }
    });
    b += '</ul>';
    if (!mostrados) b += '<p class="empty">Nenhum aluno encontrado na busca.</p>';
    b += '</section>';

    // Barra de salvamento em lote
    b += '<div class="sticky-cta gb-cta">' +
      '<div class="row-between" style="margin-bottom:6px"><span class="sm muted">' +
      (stUi.dirty ? '<b class="t-att-txt">Alterações não salvas</b> · valide notas de 0,0 a 10,0' : 'Todas as notas salvas em ' + N.periodoNome(stUi.period)) +
      '</span><button type="button" class="link sm" data-act="gbResetar">Descartar</button></div>' +
      '<button type="button" class="btn primary block" style="margin-top:0" data-act="gbSalvar">' + U.icon('check') + 'Salvar notas em lote (' + U.esc(subAtual.shortName) + ' · ' + stUi.period + 'º ' + cfg.rotuloCurto + ')</button>' +
      '</div>';

    return b;
  }

  function gradebookHandlers(role, stUi, actor) {
    return {
      on: {
        gbDisc: function (el) { stUi.subject = el.value; carregarDraft(role, stUi, true); E.app.render({ keepScroll: true }); },
        gbPeriodo: function (el) { stUi.period = parseInt(el.getAttribute('data-p'), 10); carregarDraft(role, stUi, true); E.app.render({ keepScroll: true }); },
        gbModo: function (el) { stUi.modo = el.getAttribute('data-m'); carregarDraft(role, stUi, true); E.app.render({ keepScroll: true }); },
        gbResetar: function () { carregarDraft(role, stUi, true); E.app.render({ keepScroll: true }); },
        gbSalvar: function () {
          carregarDraft(role, stUi, false);
          var turmaId = turmaDoContexto(role);
          var alunos = Q.alunosTurma(turmaId);
          var entradas = alunos.map(function (a) {
            var r = stUi.draft[a.id] || {};
            return {
              aluno_id: a.id,
              modo: stUi.modo,
              prova: r.prova,
              trabalho: r.trabalho,
              participacao: r.participacao,
              nota_consolidada: r.nota_consolidada
            };
          });
          var res = N.salvarLote(turmaId, stUi.subject, stUi.period, entradas, actor);
          if (!res.ok) {
            stUi.erro = res.erro;
            E.app.toast(U.icon('alert') + ' ' + res.erro);
            E.app.render({ keepScroll: true });
            return;
          }
          stUi.erro = '';
          carregarDraft(role, stUi, true);
          var sub = N.disciplina(stUi.subject);
          E.app.toast(U.icon('check') + ' ' + U.plural(res.salvos, 'nota salva', 'notas salvas') + ' em ' + sub.shortName + ' (' + N.periodoNome(stUi.period) + ').');
          E.app.render({ keepScroll: true });
        }
      },
      input: {
        gbBusca: function (el) {
          stUi.busca = el.value;
          E.app.render({ keepScroll: true });
          var inp = document.querySelector('[data-in="gbBusca"]');
          if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
        },
        gbVal: function (el) {
          var id = el.getAttribute('data-id');
          var f = el.getAttribute('data-f');
          if (!stUi.draft || !stUi.draft[id]) return;
          stUi.draft[id][f] = el.value;
          stUi.dirty = true;
          stUi.erro = '';
          var p = N.parseNota(el.value);
          el.classList.toggle('invalid', !p.ok);
          // Atualiza média da linha instantaneamente sem perder o foco do campo
          var prev = previewMediaDraft(stUi.draft[id], stUi.modo);
          var medEl = document.getElementById('gbMed_' + id);
          if (medEl) {
            medEl.innerHTML = prev.ok ? pillNota(prev.media, prev.nivel) : '<span class="grade-pill gp-crit">0–10</span>';
          }
          var rowEl = el.closest('.gb-row');
          if (rowEl) rowEl.classList.toggle('is-low', prev.nivel === 'crit' || prev.nivel === 'att');
        }
      }
    };
  }

  /* Exporta utilitários para uso nas abas internas dos Perfis de Aluno */
  E.notasUI = {
    limpar: function () { notasUI = novoEstado(); },
    renderBoletim: renderBoletim,
    boletimHandlers: function (getAlunoId) {
      return {
        on: {
          bolToggleParciais: function () {
            notasUI.mostrarParciais = !notasUI.mostrarParciais;
            E.app.render({ keepScroll: true });
          },
          bolConfirmarCiencia: function () {
            var id = getAlunoId();
            var res = N.confirmarCiencia(id);
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var ses = E.auth.atual();
            E.app.toast(U.icon('check') + ' Ciência do boletim registrada em nome de ' + ses.responsavel.nome + ' (' + ses.vinculo.parentesco + ').');
            E.app.render({ keepScroll: true });
          }
        }
      };
    }
  };

  /* ================= 1. Diário de Notas da Professora (#/notas) ================= */
  var hProfGb = gradebookHandlers('professora', notasUI.prof, { id: 'helena', nome: 'Prof.ª Helena Duarte', role: 'professora' });
  V.notasProf = {
    perfil: 'prof', tab: 'notas',
    render: function () {
      var cfg = N.config();
      var b = renderGradebook('professora', notasUI.prof);
      return {
        titulo: 'Notas e Avaliações',
        sub: '4º ano B · ' + (cfg.regime === 'bimestre' ? 'Bimestral' : 'Trimestral') + ' · Média ' + N.formatNota(cfg.mediaAprovacao),
        body: b,
        bodyClass: 'has-sticky',
        explain: {
          passo: 'Registrar',
          hip: ['Diário de classe ágil', 'lançamento em lote por Disciplina e Período vinculado diretamente à turma ativa no cabeçalho.'],
          titulo: 'Lançamento de notas em lote',
          texto: 'Escolha a <b>disciplina</b> e o <b>período</b> (experimente o <b>4º B</b> em aberto ou edite o <b>3º B</b>). Alterne entre <b>Parciais (Prova, Trabalho, Participação)</b> e <b>Nota consolidada</b>. Valores fora de 0–10 são bloqueados e toda alteração grava a professora e a data.'
        }
      };
    },
    on: hProfGb.on,
    input: hProfGb.input
  };

  /* ================= 2. Gestão: Notas, Média Escolar e Grade Curricular (#/gestao/notas) ================= */
  var hGestGb = gradebookHandlers('gestao', notasUI.gestao, { id: 'marta', nome: 'Marta Azevedo', role: 'gestao' });
  V.notasGestao = {
    perfil: 'gestao',
    render: function () {
      var cfg = N.config();
      var todasSubs = N.disciplinas(true);
      var ativas = N.disciplinas(false);
      var stUi = notasUI.gestao;
      var turmaId = turmaDoContexto('gestao');
      var turmaObj = Q.turma(turmaId);
      carregarDraft('gestao', stUi, false);

      var turmaBar = '<div class="g-turma-bar" role="group" aria-label="Turma ativa no cabeçalho">' +
        '<span class="gtb-lbl">' + U.icon('users', 'ic-xs') + 'Turma ativa</span>' +
        '<div class="gtb-opts">' +
        '<button type="button" class="gtb-btn' + (turmaId === '4B' ? ' on' : '') + '" data-act="gSetTurma" data-id="4B" aria-pressed="' + (turmaId === '4B') + '">4º ano B · Prof.ª Helena</button>' +
        '<button type="button" class="gtb-btn' + (turmaId === '4A' ? ' on' : '') + '" data-act="gSetTurma" data-id="4A" aria-pressed="' + (turmaId === '4A') + '">4º ano A · Prof.ª Patrícia</button>' +
        '</div></div>';

      var b = E.gestaoHead('Notas e avaliações', 'Ensino Fundamental I · ' + (turmaObj ? turmaObj.nome : turmaId) + ' · configuração da média escolar, grade curricular e diário de classe', 'notas', turmaBar);
      b += E.hipStrip('Agir', 'Gestão pedagógica', 'a gestão define a média de aprovação, alterna Bimestres/Trimestres, ativa ou desativa disciplinas opcionais e edita notas da turma selecionada no topo.');

      // Painel superior de configuração (exclusivo da Gestão)
      b += '<div class="g-grid2">';
      b += '<section class="card">' +
        '<div class="card-h"><h3>' + U.icon('edit') + 'Regra de avaliação da escola</h3><span class="mini-chip">Exclusivo Gestão</span></div>' +
        '<span class="lbl first">Divisão de períodos</span>' +
        '<div class="seg tight" role="group" aria-label="Regime letivo">' +
        '<button type="button" data-act="gSetRegime" data-v="bimestre" class="' + (cfg.regime === 'bimestre' ? 'on' : '') + '">Bimestres (1º ao 4º)</button>' +
        '<button type="button" data-act="gSetRegime" data-v="trimestre" class="' + (cfg.regime === 'trimestre' ? 'on' : '') + '">Trimestres (1º ao 3º)</button>' +
        '</div>' +
        '<span class="lbl">Média mínima de aprovação</span>' +
        '<div class="chips wrap" role="group" aria-label="Média de aprovação">' +
        [5.0, 6.0, 6.5, 7.0].map(function (m) {
          var on = Math.abs(cfg.mediaAprovacao - m) < 0.01;
          return '<button type="button" class="fchip' + (on ? ' on' : '') + '" data-act="gSetMedia" data-v="' + m + '" aria-pressed="' + on + '">' + N.formatNota(m) + '</button>';
        }).join('') +
        '</div>' +
        '<p class="hint">Notas abaixo de <b>' + N.formatNota(cfg.mediaAprovacao) + '</b> recebem destaque automático em vermelho/âmbar para professoras, gestão e famílias.</p>' +
        '</section>';

      // Grade Curricular + toggles das disciplinas opcionais
      b += '<section class="card">' +
        '<div class="card-h"><h3>' + U.icon('book') + 'Grade Curricular · Fundamental I</h3><span class="muted sm">' + ativas.length + ' de ' + todasSubs.length + ' ativas</span></div>' +
        '<div class="subj-chips">' +
        todasSubs.map(function (s) {
          if (!s.optional) {
            return '<span class="subj-pill req">' + U.icon('check', 'ic-xs') + U.esc(s.name) + '</span>';
          }
          return '<button type="button" class="subj-pill opt' + (s.active ? ' on' : ' off') + '" data-act="gToggleSubj" data-id="' + s.id + '" aria-pressed="' + s.active + '">' +
            U.icon(s.active ? 'check' : 'x', 'ic-xs') + U.esc(s.name) + ' <span class="subj-st">' + (s.active ? 'ativa' : 'inativa') + '</span></button>';
        }).join('') +
        '</div>' +
        '<p class="hint">Toque em <b>Ensino Religioso</b> ou <b>Língua Inglesa</b> para ativar ou desativar a disciplina na escola.</p>' +
        '</section>';
      b += '</div>';

      // Grid desktop: resumo por disciplina à esquerda + diário editável à direita
      b += '<div class="g-notas-grid">';
      b += '<section class="card"><div class="card-h"><h3>Resumo por disciplina · ' + (turmaObj ? turmaObj.nome : turmaId) + ' (' + N.periodoNome(stUi.period) + ')</h3></div>' +
        '<div class="tbl-wrap"><table class="tbl hover"><thead><tr><th>Disciplina</th><th class="num">Lançadas</th><th class="num">Média</th><th class="num">Abaixo de ' + N.formatNota(cfg.mediaAprovacao) + '</th></tr></thead><tbody>' +
        ativas.map(function (s) {
          var r = N.resumoTurma(turmaId, s.id, stUi.period);
          return '<tr data-act="gPickSubj" data-id="' + s.id + '" class="' + (s.id === stUi.subject ? 'row-new' : '') + '">' +
            '<td><b>' + U.esc(s.name) + '</b></td>' +
            '<td class="num">' + r.lancados + '/' + r.total + '</td>' +
            '<td class="num">' + pillNota(r.media, N.nivelNota(r.media)) + '</td>' +
            '<td class="num">' + (r.abaixo ? '<span class="att-num">' + r.abaixo + '</span>' : '0') + '</td></tr>';
        }).join('') +
        '</tbody></table></div><p class="hint">Clique em qualquer disciplina para carregar o diário de classe ao lado.</p></section>';

      b += '<div class="gn-editor">' + renderGradebook('gestao', stUi) + '</div>';
      b += '</div>';

      return { titulo: 'Notas e avaliações', body: b };
    },
    on: Object.assign({
      gSetTurma: function (el) {
        E.turmaAtiva.set(el.getAttribute('data-id'));
        carregarDraft('gestao', notasUI.gestao, true);
        E.app.render({ keepScroll: true });
      },
      gSetRegime: function (el) {
        var res = N.atualizarConfig({ regime: el.getAttribute('data-v') }, { role: 'gestao', nome: 'Marta Azevedo' });
        if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
        carregarDraft('gestao', notasUI.gestao, true);
        carregarDraft('professora', notasUI.prof, true);
        E.app.toast(U.icon('check') + ' Regime atualizado para ' + (res.config.regime === 'bimestre' ? 'Bimestral (1º–4º)' : 'Trimestral (1º–3º)') + '.');
        E.app.render({ keepScroll: true });
      },
      gSetMedia: function (el) {
        var res = N.atualizarConfig({ mediaAprovacao: el.getAttribute('data-v') }, { role: 'gestao', nome: 'Marta Azevedo' });
        if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
        E.app.toast(U.icon('check') + ' Média escolar atualizada para ' + N.formatNota(res.config.mediaAprovacao) + '.');
        E.app.render({ keepScroll: true });
      },
      gToggleSubj: function (el) {
        var res = N.toggleDisciplina(el.getAttribute('data-id'), { role: 'gestao', nome: 'Marta Azevedo' });
        if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
        carregarDraft('gestao', notasUI.gestao, true);
        carregarDraft('professora', notasUI.prof, true);
        E.app.toast(U.icon('check') + ' ' + res.subject.name + (res.subject.active ? ' ativada.' : ' desativada.'));
        E.app.render({ keepScroll: true });
      },
      gPickSubj: function (el) {
        notasUI.gestao.subject = el.getAttribute('data-id');
        carregarDraft('gestao', notasUI.gestao, true);
        E.app.render({ keepScroll: true });
      }
    }, hGestGb.on),
    input: hGestGb.input
  };

  /* ================= 3. Sessão Aluno (Responsáveis): Boletim Somente Leitura (#/portal/notas) ================= */
  var hPortalBol = E.notasUI.boletimHandlers(function () {
    var ses = E.auth.atual();
    return ses ? ses.aluno.id : null;
  });

  V.portalNotas = {
    perfil: 'aluno', tab: 'notas',
    render: function () {
      var ses = E.auth.atual();
      if (!ses) return V.portalLogin.render();
      var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;

      var b = E.portal.banner(ses);
      b += renderBoletim(al.id, { role: 'responsavel', ses: ses, canEdit: false });

      return {
        titulo: 'Notas e Boletim',
        sub: U.esc(al.nome) + ' · ' + U.esc(resp.nome) + ' (' + U.esc(vinc.parentesco) + ')',
        back: '#/portal',
        body: b,
        explain: {
          passo: 'Interpretar',
          hip: ['Boletim transparente + Auditoria', 'o responsável acompanha todas as disciplinas do filho em modo somente leitura e confirma ciência com registro de ID.'],
          titulo: 'Boletim na Sessão Aluno',
          texto: 'Exibe automaticamente as notas de <b>' + U.esc(al.nome) + '</b> com destaque visual para notas abaixo da média escolar. Se <b>Cláudia</b> alternar entre <b>Lucas</b> e <b>Mariana</b>, o boletim atualiza na hora. Ao clicar em <b>Confirmar ciência</b>, a escola sabe exatamente qual responsável visualizou.'
        }
      };
    },
    on: Object.assign({
      portalTrocarResp: function () { E.app.go('#/portal/login'); },
      portalSelAluno: function (el) { V.portalHome.on.portalSelAluno(el); },
      portalEntrarForm: function () { V.portalLogin.on.portalEntrarForm(); },
      portalEntrarRapido: function (el) { V.portalLogin.on.portalEntrarRapido(el); }
    }, hPortalBol.on),
    input: {
      plEmail: function (el) { V.portalLogin.input.plEmail(el); },
      plPin: function (el) { V.portalLogin.input.plPin(el); }
    }
  };
})();
