/* e-DUC · Painel de Sinais de Risco (Evasão Escolar) e Alerta de Faltas — Visão Gestão */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, S = E.SEED;
  var V = E.views = E.views || {};

  function novoUI() {
    return {
      filtroNivel: 'alertas', // alertas | CRITICO | ATENCAO | abertos | silenciados | REGULAR
      turma: 'todas',
      busca: '',
      modalAcao: null,   // { alunoId, tipo, data, atendido_por, observacao, silenciar, silenciarDias }
      modalConfig: false,
      cfgDraft: null,
      expandidos: {}
    };
  }

  var rUI = novoUI();
  E.riscoUI = {
    limpar: function () { rUI = novoUI(); },
    abrirAcao: function (alunoId) {
      var av = E.risco.avaliarAluno(alunoId);
      if (!av) return;
      var c0 = av.contatos[0];
      rUI.modalAcao = {
        alunoId: alunoId,
        tipo: E.risco.TIPOS_ACAO[0],
        data: S.HOJE,
        atendido_por: c0 ? (c0.nome + ' (' + c0.parentesco + ')') : (av.aluno.resp + ' (' + av.aluno.respRel + ')'),
        observacao: '',
        silenciar: false,
        silenciarDias: E.risco.getConfig().diasSilenciamentoPadrao
      };
    }
  };

  function renderModalAcao() {
    var m = rUI.modalAcao;
    if (!m) return '';
    var av = E.risco.avaliarAluno(m.alunoId);
    if (!av) return '';
    var cfg = E.risco.getConfig();

    var h = '<div class="r-modal-bg" role="dialog" aria-modal="true" aria-label="Registrar contato ou ação com responsáveis" data-act="riscoFecharModal">';
    h += '<div class="r-modal" data-act="riscoStop">';
    h += '<div class="rm-head"><div><div class="kicker">Auditoria de Acompanhamento</div><h3>' + U.icon('phone') + 'Registrar Contato / Ação</h3></div>' +
      '<button type="button" class="btn sm ghost" data-act="riscoFecharModal" aria-label="Fechar">' + U.icon('x', 'ic-xs') + '</button></div>';

    h += '<div class="rm-al-strip">' + U.avatar(av.aluno, 'sm') +
      '<div><b>' + U.esc(av.aluno.nome) + '</b><small>' + U.esc(av.turma ? av.turma.nome : av.aluno.turma) + ' · Frequência ' + av.metricas.frequenciaPct + '% · ' + U.esc(av.motivoPrincipal) + '</small></div>' +
      '<span class="risk-pill ' + (av.nivel === 'CRITICO' ? 'rb-crit' : (av.nivel === 'ATENCAO' ? 'rb-att' : 'rb-ok')) + '">' + U.esc(av.label) + '</span></div>';

    if (av.contatos.length) {
      h += '<div class="rm-contatos"><span class="lbl first">Responsáveis vinculados (toque para preencher quem atendeu)</span><div class="chips wrap">';
      av.contatos.forEach(function (c) {
        var rotulo = c.nome + ' (' + c.parentesco + ')';
        h += '<button type="button" class="fchip sm' + (m.atendido_por === rotulo ? ' on' : '') + '" data-act="riscoPickResp" data-v="' + U.esc(rotulo) + '">' +
          U.icon('phone', 'ic-xs') + U.esc(c.nome) + ' · ' + U.esc(c.parentesco) + ' · ' + U.esc(c.telefone) + '</button>';
      });
      h += '</div></div>';
    }

    h += '<div class="rm-grid2">';
    h += '<div><label class="lbl" for="rmTipo">Tipo de tratativa</label><select id="rmTipo" class="inp" data-chg="riscoAcaoTipo">' +
      E.risco.TIPOS_ACAO.map(function (t) {
        return '<option value="' + U.esc(t) + '"' + (m.tipo === t ? ' selected' : '') + '>' + U.esc(t) + '</option>';
      }).join('') + '</select></div>';
    h += '<div><label class="lbl" for="rmData">Data do contato</label><input id="rmData" type="date" class="inp" value="' + U.esc(m.data) + '" data-chg="riscoAcaoData"></div>';
    h += '</div>';

    h += '<label class="lbl" for="rmAtendido">Quem atendeu / contato da família</label>' +
      '<input id="rmAtendido" type="text" class="inp" maxlength="100" value="' + U.esc(m.atendido_por) + '" data-in="riscoAcaoAtendido" placeholder="Ex.: Débora Pires (Mãe)">';

    h += '<label class="lbl" for="rmObs">Observação e encaminhamento <span class="req">*obrigatório</span></label>' +
      '<textarea id="rmObs" class="inp-ta" rows="3" maxlength="500" data-in="riscoAcaoObs" placeholder="Registre o retorno da família, justificativa, combinação de retorno ou data de reunião...">' + U.esc(m.observacao) + '</textarea>';

    h += '<label class="rm-check"><input type="checkbox" data-chg="riscoAcaoSil"' + (m.silenciar ? ' checked' : '') + '>' +
      '<span><b>Marcar como Acompanhado / Silenciar Alerta por ' + cfg.diasSilenciamentoPadrao + ' dias</b><small>Remove temporariamente o alerta da fila crítica enquanto a família resolve a pendência (histórico mantido em auditoria).</small></span></label>';

    h += '<div class="rm-foot">' +
      '<button type="button" class="btn ghost" data-act="riscoFecharModal">Cancelar</button>' +
      '<button type="button" class="btn primary" data-act="riscoSalvarAcao">' + U.icon('check') + 'Salvar tratativa</button>' +
      '</div>';
    h += '</div></div>';
    return h;
  }

  function renderModalConfig() {
    if (!rUI.modalConfig) return '';
    var c = rUI.cfgDraft || E.risco.getConfig();

    var h = '<div class="r-modal-bg" role="dialog" aria-modal="true" aria-label="Configurar gatilhos de risco" data-act="riscoFecharConfig">';
    h += '<div class="r-modal rm-cfg" data-act="riscoStop">';
    h += '<div class="rm-head"><div><div class="kicker">Parametrização Determinística · LDB</div><h3>' + U.icon('settings') + 'Configurar Gatilhos de Alerta</h3></div>' +
      '<button type="button" class="btn sm ghost" data-act="riscoFecharConfig" aria-label="Fechar">' + U.icon('x', 'ic-xs') + '</button></div>';

    h += '<p class="muted sm" style="margin:0 0 12px">Ajuste os limites objetivos utilizados para classificar alunos em <b>Risco Crítico</b> e <b>Em Atenção</b>. As alterações recalculam o painel imediatamente.</p>';

    h += '<div class="rm-cfg-sec crit"><h4>' + U.icon('alert', 'ic-xs') + 'Gatilhos de Nível Crítico (Vermelho)</h4><div class="rm-grid3">';
    h += '<div><label class="lbl" for="rcFaltasSegCrit">Faltas seguidas (F)</label><input id="rcFaltasSegCrit" type="number" min="2" max="10" class="inp" value="' + c.faltasSeguidasCritico + '" data-in="riscoCfg" data-k="faltasSeguidasCritico"><small class="muted">Padrão: 3 seguidas</small></div>';
    h += '<div><label class="lbl" for="rcFreqMin">Frequência mínima (%)</label><input id="rcFreqMin" type="number" min="50" max="90" class="inp" value="' + c.freqMinimaCritico + '" data-in="riscoCfg" data-k="freqMinimaCritico"><small class="muted">Padrão LDB: 75%</small></div>';
    h += '<div><label class="lbl" for="rcFaltas30">Faltas em 30 dias</label><input id="rcFaltas30" type="number" min="2" max="20" class="inp" value="' + c.faltas30DiasCritico + '" data-in="riscoCfg" data-k="faltas30DiasCritico"><small class="muted">Padrão: 5 faltas</small></div>';
    h += '</div></div>';

    h += '<div class="rm-cfg-sec att"><h4>' + U.icon('bell', 'ic-xs') + 'Gatilhos de Nível Atenção (Âmbar)</h4><div class="rm-grid3">';
    h += '<div><label class="lbl" for="rcFaltasSegAtt">Faltas seguidas (Atenção)</label><input id="rcFaltasSegAtt" type="number" min="1" max="5" class="inp" value="' + c.faltasSeguidasAtencao + '" data-in="riscoCfg" data-k="faltasSeguidasAtencao"><small class="muted">Padrão: 2 seguidas</small></div>';
    h += '<div><label class="lbl" for="rcFaltasSem">Faltas na semana</label><input id="rcFaltasSem" type="number" min="2" max="5" class="inp" value="' + c.faltasAlternadasSemana + '" data-in="riscoCfg" data-k="faltasAlternadasSemana"><small class="muted">Padrão: 3 alternadas</small></div>';
    h += '<div><label class="lbl" for="rcFreqAtt">Teto zona de atenção (%)</label><input id="rcFreqAtt" type="number" min="76" max="98" class="inp" value="' + c.freqAlertaAtencao + '" data-in="riscoCfg" data-k="freqAlertaAtencao"><small class="muted">Padrão: 84%</small></div>';
    h += '</div></div>';

    h += '<div class="rm-cfg-sec eng"><h4>' + U.icon('grade', 'ic-xs') + 'Desempenho & Silenciamento</h4><div class="rm-grid2">';
    h += '<div><label class="lbl" for="rcDisc">Disciplinas abaixo da média (c/ falta de ciência)</label><input id="rcDisc" type="number" min="1" max="8" class="inp" value="' + c.disciplinasAbaixoMedia + '" data-in="riscoCfg" data-k="disciplinasAbaixoMedia"><small class="muted">Padrão: 2 disciplinas</small></div>';
    h += '<div><label class="lbl" for="rcSilDias">Prazo de silenciamento (dias)</label><input id="rcSilDias" type="number" min="1" max="30" class="inp" value="' + c.diasSilenciamentoPadrao + '" data-in="riscoCfg" data-k="diasSilenciamentoPadrao"><small class="muted">Padrão: 7 dias</small></div>';
    h += '</div></div>';

    h += '<div class="rm-foot">' +
      '<button type="button" class="btn ghost" data-act="riscoResetConfig">' + U.icon('reset', 'ic-xs') + 'Restaurar padrão LDB</button>' +
      '<div class="rm-foot-r"><button type="button" class="btn ghost" data-act="riscoFecharConfig">Cancelar</button>' +
      '<button type="button" class="btn primary" data-act="riscoSalvarConfig">' + U.icon('check') + 'Salvar parâmetros</button></div>' +
      '</div>';
    h += '</div></div>';
    return h;
  }

  function renderCardAluno(av) {
    var a = av.aluno;
    var tNome = av.turma ? av.turma.nome : a.turma;
    var clsNivel = av.nivel === 'CRITICO' ? 'rc-crit' : (av.nivel === 'ATENCAO' ? 'rc-att' : 'rc-reg');
    var pctCls = av.metricas.frequenciaPct < E.risco.getConfig().freqMinimaCritico ? 'pct-crit'
      : (av.metricas.frequenciaPct <= E.risco.getConfig().freqAlertaAtencao ? 'pct-att' : 'pct-ok');
    var exp = !!rUI.expandidos[a.id];
    var cfg = E.risco.getConfig();

    var h = '<article class="card risk-card ' + clsNivel + (av.isSilenciado ? ' is-sil' : '') + '">';

    // Topo: Aluno + Turma + Status + Frequência
    h += '<div class="rc-top">';
    h += '<div class="rc-id">' + U.avatar(a, 'md') + '<div>' +
      '<div class="rc-name-row"><a class="rc-name" href="#/gestao/aluno/' + a.id + '">' + U.esc(a.nome) + '</a>' +
      '<span class="mini-chip">' + U.esc(tNome) + '</span>' +
      '<span class="risk-pill ' + (av.nivel === 'CRITICO' ? 'rb-crit' : (av.nivel === 'ATENCAO' ? 'rb-att' : 'rb-ok')) + '">' + U.icon(av.emAlerta ? 'alert' : 'check', 'ic-xs') + U.esc(av.label) + '</span>' +
      (av.isSilenciado ? '<span class="risk-pill rb-sil">' + U.icon('clock', 'ic-xs') + 'Acompanhado até ' + U.dataCurta(av.silenciado.ate) + '</span>' : '') +
      '</div>' +
      '<div class="rc-metrics">' +
      (av.metricas.dias ? '<span><b>' + av.metricas.faltasSeguidas + '</b> seguidas (F)</span><span><b>' + av.metricas.faltas30Dias + '</b> faltas em 30d</span><span><b>' + av.metricas.justificadas + '</b> justif. (J)</span>' : '<span class="muted">Sem chamadas diárias registradas nesta turma</span>') +
      (av.metricas.disciplinasAbaixoMedia ? '<span><b>' + av.metricas.disciplinasAbaixoMedia + '</b> disc. abaixo da média</span>' : '') +
      '</div></div></div>';

    h += '<div class="rc-freq ' + pctCls + '">' +
      '<span class="rc-freq-val">' + (av.metricas.dias ? av.metricas.frequenciaPct + '%' : '—') + '</span>' +
      '<small>frequência</small>' +
      '</div>';
    h += '</div>';

    // Tags coloridas dos motivos exatos do alerta
    h += '<div class="rc-motivos">';
    av.motivos.forEach(function (m) {
      var mCls = m.nivel === 'CRITICO' ? 'rm-crit' : (m.nivel === 'ATENCAO' ? 'rm-att' : 'rm-ok');
      h += '<span class="risk-tag ' + mCls + '">' + U.icon(m.nivel === 'REGULAR' ? 'check' : 'alert', 'ic-xs') + U.esc(m.texto) + '</span>';
    });
    h += '</div>';

    // Responsáveis vinculados (Nome, parentesco e telefone)
    h += '<div class="rc-contatos"><span class="rc-c-lbl">' + U.icon('phone', 'ic-xs') + 'Contatos dos responsáveis:</span><div class="rc-c-list">';
    av.contatos.forEach(function (c) {
      h += '<span class="rc-c-item"><b>' + U.esc(c.nome) + '</b> (' + U.esc(c.parentesco) + ') · <span class="rc-tel">' + U.esc(c.telefone) + '</span></span>';
    });
    h += '</div></div>';

    // Histórico auditado de tratativas registradas
    if (av.acoes.length) {
      var ult = av.acoes[0];
      h += '<div class="rc-hist">';
      h += '<div class="rc-hist-last">' + U.icon('check', 'ic-xs') +
        '<div><b>Última tratativa: ' + U.esc(ult.tipo) + '</b> · ' + U.dataCurta(ult.data) + (ult.hora ? ' às ' + ult.hora : '') +
        ' · Atendido por <b>' + U.esc(ult.atendido_por) + '</b>' +
        '<p>' + U.esc(ult.observacao) + '</p>' +
        '<small>Registrado por ' + U.esc(ult.registrado_por) + ' (' + U.esc(ult.registrado_perfil) + ')</small></div></div>';
      if (av.acoes.length > 1) {
        h += '<button type="button" class="link sm" data-act="riscoToggleHist" data-id="' + a.id + '">' +
          (exp ? 'Ocultar histórico anterior' : 'Ver histórico completo (' + av.acoes.length + ' registros)') + '</button>';
        if (exp) {
          h += '<ul class="rc-hist-all">';
          av.acoes.slice(1).forEach(function (ac) {
            h += '<li><b>' + U.esc(ac.tipo) + '</b> · ' + U.dataBR(ac.data) + ' · ' + U.esc(ac.atendido_por) + ' — ' + U.esc(ac.observacao) + ' <span class="muted">(' + U.esc(ac.registrado_por) + ')</span></li>';
          });
          h += '</ul>';
        }
      }
      h += '</div>';
    }

    // Ações de Gestão
    h += '<div class="rc-actions">';
    h += '<button type="button" class="btn primary sm" data-act="riscoAbrirAcao" data-id="' + a.id + '">' + U.icon('phone', 'ic-xs') + 'Registrar Contato / Ação</button>';
    if (av.isSilenciado) {
      h += '<button type="button" class="btn ghost sm" data-act="riscoReativar" data-id="' + a.id + '">' + U.icon('bell', 'ic-xs') + 'Reativar Alerta</button>';
    } else if (av.emAlerta) {
      h += '<button type="button" class="btn ghost sm" data-act="riscoSilenciar" data-id="' + a.id + '">' + U.icon('clock', 'ic-xs') + 'Marcar como Acompanhado (' + cfg.diasSilenciamentoPadrao + 'd)</button>';
    }
    h += '<a class="btn ghost sm" href="#/gestao/aluno/' + a.id + '">' + U.icon('user', 'ic-xs') + 'Ver perfil</a>';
    h += '</div>';

    h += '</article>';
    return h;
  }

  V.riscoGestao = {
    perfil: 'gestao',
    render: function () {
      var res = E.risco.resumoEscola();
      var cfg = E.risco.getConfig();
      var todos = E.risco.avaliarTodos({ turma: rUI.turma });

      // Contadores sobre a seleção de turma atual
      var nCrit = todos.filter(function (x) { return x.nivel === 'CRITICO' && !x.isSilenciado; }).length;
      var nAtt = todos.filter(function (x) { return x.nivel === 'ATENCAO' && !x.isSilenciado; }).length;
      var nAbertos = todos.filter(function (x) { return x.emAlerta && (x.emContato || x.isSilenciado); }).length;
      var nSil = todos.filter(function (x) { return x.isSilenciado; }).length;
      var nReg = todos.filter(function (x) { return x.nivel === 'REGULAR'; }).length;

      // Aplica filtro de nível/status
      var filtrados = todos.filter(function (x) {
        if (rUI.filtroNivel === 'CRITICO') return x.nivel === 'CRITICO' && !x.isSilenciado;
        if (rUI.filtroNivel === 'ATENCAO') return x.nivel === 'ATENCAO' && !x.isSilenciado;
        if (rUI.filtroNivel === 'abertos') return x.emAlerta && (x.emContato || x.isSilenciado);
        if (rUI.filtroNivel === 'silenciados') return x.isSilenciado;
        if (rUI.filtroNivel === 'REGULAR') return x.nivel === 'REGULAR';
        // padrão: 'alertas' (todos em alerta, ativos primeiro)
        return x.emAlerta;
      });

      // Aplica busca por nome de aluno ou responsável
      var qBusca = rUI.busca.trim().toLowerCase();
      if (qBusca) {
        filtrados = filtrados.filter(function (x) {
          var inAl = x.aluno.nome.toLowerCase().indexOf(qBusca) >= 0;
          var inResp = x.contatos.some(function (c) { return c.nome.toLowerCase().indexOf(qBusca) >= 0; });
          var inMot = x.motivos.some(function (m) { return m.texto.toLowerCase().indexOf(qBusca) >= 0; });
          return inAl || inResp || inMot;
        });
      }

      var b = E.gestaoHead(
        'Atenção & Risco de Evasão',
        'Monitoramento determinístico de faltas, frequência mínima LDB (' + cfg.freqMinimaCritico + '%) e queda de engajamento · prevenção precoce',
        'risco'
      );

      // Faixa explicativa das regras ativas + botão de parametrização
      b += '<div class="risk-rules-bar">' +
        '<div class="rrb-info">' + U.icon('shield', 'ic-xs') +
        '<span><b>Gatilhos ativos:</b> Crítico (&ge;' + cfg.faltasSeguidasCritico + ' faltas seguidas, freq. &lt;' + cfg.freqMinimaCritico + '% ou &ge;' + cfg.faltas30DiasCritico + ' faltas/30d) · Atenção (&ge;' + cfg.faltasSeguidasAtencao + ' seguidas, ' + cfg.freqMinimaCritico + '%–' + cfg.freqAlertaAtencao + '% ou &ge;' + cfg.disciplinasAbaixoMedia + ' disc. abaixo da média sem ciência)</span></div>' +
        '<button type="button" class="btn sm" data-act="riscoAbrirConfig">' + U.icon('settings', 'ic-xs') + 'Configurar gatilhos</button>' +
        '</div>';

      // Cards de Resumo Clicáveis no Topo
      b += '<div class="kpis k3 risk-kpis">' +
        '<button type="button" class="kpi-card rk-btn rk-crit' + (rUI.filtroNivel === 'CRITICO' ? ' on' : '') + '" data-act="riscoFiltro" data-v="CRITICO" aria-pressed="' + (rUI.filtroNivel === 'CRITICO') + '">' +
        '<div class="kc-lbl">' + U.icon('alert', 'ic-xs') + 'Risco Crítico</div>' +
        '<div class="kc-val">' + nCrit + '</div>' +
        '<div class="kc-sub">Alto risco de evasão · ação imediata</div>' +
        '</button>' +
        '<button type="button" class="kpi-card rk-btn rk-att' + (rUI.filtroNivel === 'ATENCAO' ? ' on' : '') + '" data-act="riscoFiltro" data-v="ATENCAO" aria-pressed="' + (rUI.filtroNivel === 'ATENCAO') + '">' +
        '<div class="kc-lbl">' + U.icon('bell', 'ic-xs') + 'Em Atenção</div>' +
        '<div class="kc-val">' + nAtt + '</div>' +
        '<div class="kc-sub">Alerta preventivo · zona ' + cfg.freqMinimaCritico + '%–' + cfg.freqAlertaAtencao + '%</div>' +
        '</button>' +
        '<button type="button" class="kpi-card rk-btn rk-open' + (rUI.filtroNivel === 'abertos' ? ' on' : '') + '" data-act="riscoFiltro" data-v="abertos" aria-pressed="' + (rUI.filtroNivel === 'abertos') + '">' +
        '<div class="kc-lbl">' + U.icon('phone', 'ic-xs') + 'Acompanhamentos em Aberto</div>' +
        '<div class="kc-val">' + nAbertos + '</div>' +
        '<div class="kc-sub">Tratativas iniciadas · ' + U.plural(nSil, 'silenciado', 'silenciados') + '</div>' +
        '</button>' +
        '</div>';

      // Barra de filtros secundários (Visão, Turma e Busca)
      b += '<div class="risk-toolbar">' +
        '<div class="chips wrap" role="group" aria-label="Filtrar lista">' +
        '<button type="button" class="fchip' + (rUI.filtroNivel === 'alertas' ? ' on' : '') + '" data-act="riscoFiltro" data-v="alertas">Todos em alerta <b>' + (nCrit + nAtt + nSil) + '</b></button>' +
        '<button type="button" class="fchip' + (rUI.filtroNivel === 'CRITICO' ? ' on' : '') + '" data-act="riscoFiltro" data-v="CRITICO">Críticos <b>' + nCrit + '</b></button>' +
        '<button type="button" class="fchip' + (rUI.filtroNivel === 'ATENCAO' ? ' on' : '') + '" data-act="riscoFiltro" data-v="ATENCAO">Atenção <b>' + nAtt + '</b></button>' +
        '<button type="button" class="fchip' + (rUI.filtroNivel === 'silenciados' ? ' on' : '') + '" data-act="riscoFiltro" data-v="silenciados">Acompanhados/Silenciados <b>' + nSil + '</b></button>' +
        '<button type="button" class="fchip' + (rUI.filtroNivel === 'REGULAR' ? ' on' : '') + '" data-act="riscoFiltro" data-v="REGULAR">Regulares <b>' + nReg + '</b></button>' +
        '</div>' +
        '<div class="risk-toolbar-r">' +
        '<select class="inp risk-sel" data-chg="riscoTurma" aria-label="Filtrar por turma">' +
        '<option value="todas"' + (rUI.turma === 'todas' ? ' selected' : '') + '>Todas as turmas</option>' +
        '<option value="4B"' + (rUI.turma === '4B' ? ' selected' : '') + '>4º ano B (Helena)</option>' +
        '<option value="4A"' + (rUI.turma === '4A' ? ' selected' : '') + '>4º ano A (Patrícia)</option>' +
        '</select>' +
        '<div class="search risk-search">' + U.icon('search') + '<input type="search" data-in="riscoBusca" placeholder="Buscar aluno, responsável ou motivo" aria-label="Buscar aluno em alerta" value="' + U.esc(rUI.busca) + '"></div>' +
        '</div></div>';

      // Lista Priorizada
      b += '<div class="row-between" style="margin:10px 0 8px"><h3 class="sec-title" style="margin:0">Lista priorizada de alunos</h3>' +
        '<span class="muted sm">Mostrando ' + U.plural(filtrados.length, 'aluno', 'alunos') + ' · ordenado do maior risco para o menor</span></div>';

      if (!filtrados.length) {
        b += '<section class="card"><p class="empty">Nenhum aluno encontrado para o filtro selecionado.</p></section>';
      } else {
        b += '<div class="risk-list">' + filtrados.map(renderCardAluno).join('') + '</div>';
      }

      b += renderModalAcao();
      b += renderModalConfig();

      return { titulo: 'Atenção & Risco de Evasão', body: b };
    },
    on: {
      riscoFiltro: function (el) {
        var v = el.getAttribute('data-v');
        rUI.filtroNivel = (rUI.filtroNivel === v && (v === 'CRITICO' || v === 'ATENCAO' || v === 'abertos')) ? 'alertas' : v;
        E.app.render({ keepScroll: true });
      },
      riscoTurma: function (el) {
        rUI.turma = el.value;
        E.app.render({ keepScroll: true });
      },
      riscoAbrirAcao: function (el) {
        E.riscoUI.abrirAcao(el.getAttribute('data-id'));
        E.app.render({ keepScroll: true });
      },
      riscoFecharModal: function () {
        rUI.modalAcao = null;
        E.app.render({ keepScroll: true });
      },
      riscoPickResp: function (el) {
        if (!rUI.modalAcao) return;
        rUI.modalAcao.atendido_por = el.getAttribute('data-v');
        E.app.render({ keepScroll: true });
      },
      riscoAcaoTipo: function (el) { if (rUI.modalAcao) rUI.modalAcao.tipo = el.value; },
      riscoAcaoData: function (el) { if (rUI.modalAcao) rUI.modalAcao.data = el.value; },
      riscoAcaoSil: function (el) { if (rUI.modalAcao) rUI.modalAcao.silenciar = !!el.checked; },
      riscoSalvarAcao: function () {
        if (!rUI.modalAcao) return;
        var res = E.risco.registrarAcao(rUI.modalAcao.alunoId, rUI.modalAcao);
        if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
        rUI.modalAcao = null;
        E.app.toast(U.icon('check') + ' Tratativa registrada e auditada com sucesso.');
        E.app.render({ keepScroll: true });
      },
      riscoSilenciar: function (el) {
        var id = el.getAttribute('data-id');
        var cfg = E.risco.getConfig();
        var res = E.risco.silenciar(id, cfg.diasSilenciamentoPadrao, 'Marcado como acompanhado pela gestão (' + cfg.diasSilenciamentoPadrao + ' dias)');
        if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
        E.app.toast(U.icon('clock') + ' Alerta marcado como acompanhado até ' + U.dataBR(res.ate) + '.');
        E.app.render({ keepScroll: true });
      },
      riscoReativar: function (el) {
        var id = el.getAttribute('data-id');
        E.risco.reativar(id);
        E.app.toast(U.icon('bell') + ' Alerta reativado no monitoramento prioritário.');
        E.app.render({ keepScroll: true });
      },
      riscoToggleHist: function (el) {
        var id = el.getAttribute('data-id');
        rUI.expandidos[id] = !rUI.expandidos[id];
        E.app.render({ keepScroll: true });
      },
      riscoAbrirConfig: function () {
        rUI.cfgDraft = E.risco.getConfig();
        rUI.modalConfig = true;
        E.app.render({ keepScroll: true });
      },
      riscoFecharConfig: function () {
        rUI.modalConfig = false;
        rUI.cfgDraft = null;
        E.app.render({ keepScroll: true });
      },
      riscoSalvarConfig: function () {
        var res = E.risco.salvarConfig(rUI.cfgDraft || E.risco.getConfig());
        rUI.modalConfig = false;
        rUI.cfgDraft = null;
        E.app.toast(U.icon('check') + ' Gatilhos de risco atualizados (mínimo ' + res.config.freqMinimaCritico + '%).');
        E.app.render({ keepScroll: true });
      },
      riscoResetConfig: function () {
        E.risco.resetConfig();
        rUI.cfgDraft = E.risco.getConfig();
        E.app.toast(U.icon('reset') + ' Parâmetros padrão LDB restaurados.');
        E.app.render({ keepScroll: true });
      },
      riscoStop: function (el, ev) { if (ev) ev.stopPropagation(); }
    },
    input: {
      riscoBusca: function (el) {
        rUI.busca = el.value;
        E.app.render({ keepScroll: true });
      },
      riscoAcaoAtendido: function (el) { if (rUI.modalAcao) rUI.modalAcao.atendido_por = el.value; },
      riscoAcaoObs: function (el) { if (rUI.modalAcao) rUI.modalAcao.observacao = el.value; },
      riscoCfg: function (el) {
        if (!rUI.cfgDraft) rUI.cfgDraft = E.risco.getConfig();
        var k = el.getAttribute('data-k');
        if (k) rUI.cfgDraft[k] = Number(el.value);
      }
    }
  };
})();
