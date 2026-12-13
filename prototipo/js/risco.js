/* e-DUC · Motor Determinístico de Sinais de Risco (Evasão Escolar) e Alerta de Faltas */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, S = E.SEED;

  var DEFAULT_CONFIG = {
    faltasSeguidasCritico: 3,
    faltasSeguidasAtencao: 2,
    faltasAlternadasSemana: 3,
    faltas30DiasCritico: 5,
    freqMinimaCritico: 75,
    freqAlertaAtencao: 84,
    disciplinasAbaixoMedia: 2,
    fechamentosSemCiencia: 2,
    diasSilenciamentoPadrao: 7
  };

  var TIPOS_ACAO = [
    'Ligação realizada',
    'Mensagem enviada aos responsáveis',
    'Reunião agendada',
    'Atestado recebido',
    'Encaminhamento pedagógico'
  ];

  function parseISO(iso) {
    var p = String(iso || S.HOJE).slice(0, 10).split('-');
    return new Date(+p[0], +p[1] - 1, +p[2]);
  }

  function formatISO(dt) {
    return dt.getFullYear() + '-' + U.pad(dt.getMonth() + 1) + '-' + U.pad(dt.getDate());
  }

  function adicionarDias(iso, dias) {
    var d = parseISO(iso);
    d.setDate(d.getDate() + (Number(dias) || 0));
    return formatISO(d);
  }

  function inicioSemanaISO(iso) {
    var d = parseISO(iso);
    var day = d.getDay(); // 0=dom, 1=seg
    var diff = day === 0 ? -6 : (1 - day);
    d.setDate(d.getDate() + diff);
    return formatISO(d);
  }

  function normalizarConfig(cfg) {
    var c = Object.assign({}, DEFAULT_CONFIG, cfg || {});
    c.faltasSeguidasCritico = Math.max(2, Math.min(10, Math.round(Number(c.faltasSeguidasCritico) || 3)));
    c.faltasSeguidasAtencao = Math.max(1, Math.min(c.faltasSeguidasCritico - 1, Math.round(Number(c.faltasSeguidasAtencao) || 2)));
    c.faltasAlternadasSemana = Math.max(2, Math.min(5, Math.round(Number(c.faltasAlternadasSemana) || 3)));
    c.faltas30DiasCritico = Math.max(2, Math.min(20, Math.round(Number(c.faltas30DiasCritico) || 5)));
    c.freqMinimaCritico = Math.max(50, Math.min(90, Math.round(Number(c.freqMinimaCritico) || 75)));
    c.freqAlertaAtencao = Math.max(c.freqMinimaCritico + 2, Math.min(98, Math.round(Number(c.freqAlertaAtencao) || 84)));
    c.disciplinasAbaixoMedia = Math.max(1, Math.min(8, Math.round(Number(c.disciplinasAbaixoMedia) || 2)));
    c.fechamentosSemCiencia = Math.max(1, Math.min(4, Math.round(Number(c.fechamentosSemCiencia) || 2)));
    c.diasSilenciamentoPadrao = Math.max(1, Math.min(30, Math.round(Number(c.diasSilenciamentoPadrao) || 7)));
    return c;
  }

  /**
   * Função pura e determinística de cálculo de risco de evasão escolar e alerta de faltas.
   *
   * @param {Object} input
   * @param {Array<{data:string, s:'P'|'F'|'A'|'J', obs?:string}>} input.historicoPresenca - Ordenado crescente ou decrescente
   * @param {number} [input.disciplinasAbaixoMedia] - Quantidade de disciplinas abaixo da média escolar
   * @param {number} [input.fechamentosSemCiencia] - Quantidade de fechamentos/boletins recentes sem ciência dos responsáveis
   * @param {string} [input.hoje] - Data de referência ISO (YYYY-MM-DD)
   * @param {Object} [config] - Parâmetros configuráveis pela Gestão
   * @returns {Object} Classificação determinística (CRITICO | ATENCAO | REGULAR), motivos e métricas
   */
  function calculateStudentRisk(input, config) {
    input = input || {};
    var cfg = normalizarConfig(config);
    var hoje = String(input.hoje || S.HOJE || '2026-12-03').slice(0, 10);
    var hist = Array.isArray(input.historicoPresenca) ? input.historicoPresenca.slice() : [];

    // Ordena cronologicamente (mais antigo -> mais recente)
    hist.sort(function (a, b) {
      return a.data < b.data ? -1 : (a.data > b.data ? 1 : 0);
    });

    var dias = hist.length;
    var presentes = 0, faltas = 0, atrasos = 0, justificadas = 0;
    var faltas30Dias = 0;
    var faltasSemana = 0;
    var semIni = inicioSemanaISO(hoje);
    var semFim = adicionarDias(semIni, 6);

    hist.forEach(function (item) {
      var st = item.s || 'P';
      if (st === 'F') faltas++;
      else if (st === 'A') atrasos++;
      else if (st === 'J') justificadas++;
      else presentes++;

      if (st === 'F') {
        var diff = U.diasEntre(item.data, hoje);
        if (diff >= 0 && diff <= 30) faltas30Dias++;
        if (item.data >= semIni && item.data <= semFim) faltasSemana++;
      }
    });

    // Sequência atual de faltas consecutivas não justificadas (F) a partir do registro mais recente
    var faltasSeguidas = 0;
    for (var i = hist.length - 1; i >= 0; i--) {
      if (hist[i].s === 'F') faltasSeguidas++;
      else break;
    }

    // Maior sequência consecutiva de faltas não justificadas registrada na janela recente (30 dias)
    var maxSeguidas30d = 0, curSeg = 0;
    hist.forEach(function (item) {
      var diff = U.diasEntre(item.data, hoje);
      if (diff < 0 || diff > 30) return;
      if (item.s === 'F') {
        curSeg++;
        if (curSeg > maxSeguidas30d) maxSeguidas30d = curSeg;
      } else {
        curSeg = 0;
      }
    });

    var taxa = dias ? (presentes + atrasos) / dias : 1;
    var frequenciaPct = Math.round(taxa * 100);

    var discAbaixo = Number(input.disciplinasAbaixoMedia) || 0;
    var semCiencia = Number(input.fechamentosSemCiencia) || 0;
    var quedaEngajamento = discAbaixo >= cfg.disciplinasAbaixoMedia && semCiencia >= cfg.fechamentosSemCiencia;

    var motivosCriticos = [];
    var motivosAtencao = [];

    // 1. Regras de Nível CRÍTICO (Vermelho)
    if (faltasSeguidas >= cfg.faltasSeguidasCritico) {
      motivosCriticos.push({
        codigo: 'FALTAS_SEGUIDAS_CRITICO',
        nivel: 'CRITICO',
        texto: faltasSeguidas + ' faltas seguidas sem justificativa'
      });
    }
    if (dias >= 3 && frequenciaPct < cfg.freqMinimaCritico) {
      motivosCriticos.push({
        codigo: 'FREQUENCIA_ABAIXO_LDB',
        nivel: 'CRITICO',
        texto: 'Frequência em ' + frequenciaPct + '% (abaixo de ' + cfg.freqMinimaCritico + '%)'
      });
    }
    if (faltas30Dias >= cfg.faltas30DiasCritico) {
      motivosCriticos.push({
        codigo: 'FALTAS_30D_CRITICO',
        nivel: 'CRITICO',
        texto: faltas30Dias + ' faltas não justificadas em 30 dias'
      });
    }

    // 2. Regras de Nível ATENÇÃO (Âmbar)
    if (faltasSeguidas >= cfg.faltasSeguidasAtencao && faltasSeguidas < cfg.faltasSeguidasCritico) {
      motivosAtencao.push({
        codigo: 'FALTAS_SEGUIDAS_ATENCAO',
        nivel: 'ATENCAO',
        texto: faltasSeguidas + ' faltas seguidas sem justificativa'
      });
    }
    if (faltasSemana >= cfg.faltasAlternadasSemana && faltasSeguidas < cfg.faltasSeguidasCritico) {
      motivosAtencao.push({
        codigo: 'FALTAS_ALTERNADAS_SEMANA',
        nivel: 'ATENCAO',
        texto: faltasSemana + ' faltas na mesma semana'
      });
    }
    if (dias >= 3 && frequenciaPct >= cfg.freqMinimaCritico && frequenciaPct <= cfg.freqAlertaAtencao) {
      motivosAtencao.push({
        codigo: 'FREQUENCIA_ZONA_ATENCAO',
        nivel: 'ATENCAO',
        texto: 'Frequência em ' + frequenciaPct + '% (próxima do limite mínimo)'
      });
    }
    if (quedaEngajamento) {
      motivosAtencao.push({
        codigo: 'QUEDA_ENGAJAMENTO',
        nivel: 'ATENCAO',
        texto: discAbaixo + ' disciplinas abaixo da média + sem ciência da família'
      });
    }

    var nivel = 'REGULAR';
    var prioridade = 1;
    var cor = 'green';
    var label = 'Regular';
    if (motivosCriticos.length) {
      nivel = 'CRITICO';
      prioridade = 3;
      cor = 'red';
      label = 'Risco Crítico';
    } else if (motivosAtencao.length) {
      nivel = 'ATENCAO';
      prioridade = 2;
      cor = 'amber';
      label = 'Em Atenção';
    }

    var motivos = motivosCriticos.concat(motivosAtencao);
    if (!motivos.length) {
      motivos.push({
        codigo: 'REGULAR',
        nivel: 'REGULAR',
        texto: dias ? 'Frequência regular (' + frequenciaPct + '%)' : 'Sem ocorrências de faltas'
      });
    }

    return {
      nivel: nivel,
      prioridade: prioridade,
      cor: cor,
      label: label,
      emAlerta: nivel !== 'REGULAR',
      alertaFaltas: faltasSeguidas >= cfg.faltasSeguidasAtencao || faltasSemana >= cfg.faltasAlternadasSemana || faltas30Dias >= cfg.faltas30DiasCritico || (dias >= 3 && frequenciaPct <= cfg.freqAlertaAtencao),
      motivos: motivos,
      motivosCriticos: motivosCriticos,
      motivosAtencao: motivosAtencao,
      motivoPrincipal: motivos[0].texto,
      metricas: {
        dias: dias,
        presentes: presentes,
        faltasTotal: faltas,
        atrasos: atrasos,
        justificadas: justificadas,
        frequenciaPct: frequenciaPct,
        taxa: taxa,
        faltasSeguidas: faltasSeguidas,
        maxSeguidas30d: maxSeguidas30d,
        faltasSemana: faltasSemana,
        faltas30Dias: faltas30Dias,
        disciplinasAbaixoMedia: discAbaixo,
        fechamentosSemCiencia: semCiencia,
        quedaEngajamento: quedaEngajamento
      }
    };
  }

  /* ---------- Coleta de dados reais do aluno para alimentar calculateStudentRisk ---------- */
  function coletarInputAluno(alunoId) {
    var a = Q.aluno(alunoId);
    if (!a) return null;

    // 1. Histórico de presença (4º B ao vivo; outras turmas sem chamada diária recebem lista vazia)
    var hist = [];
    if (a.turma === '4B') {
      var pa = Q.resumoPresencaAluno(alunoId);
      hist = (pa && pa.hist) ? pa.hist.slice() : [];
    }

    // 2. Disciplinas abaixo da média escolar (usando E.notas)
    var discAbaixo = 0;
    if (E.notas && E.notas.boletimAluno) {
      var bol = E.notas.boletimAluno(alunoId);
      var mediaMin = (bol && bol.cfg && bol.cfg.media_minima) ? bol.cfg.media_minima : 6.0;
      (bol && bol.linhas || []).forEach(function (lin) {
        if (typeof lin.mediaFinal === 'number' && !isNaN(lin.mediaFinal) && lin.mediaFinal < mediaMin) {
          discAbaixo++;
        }
      });
    }

    // 3. Ausência de interação / ciência dos responsáveis nos últimos 2 fechamentos / boletins
    var semCienciaCount = 0;
    var fechMap = (E.store.state && E.store.state.fechamentos && E.store.state.fechamentos[alunoId]) || {};
    var ordemBims = ['4', '3', '2', '1'];
    var avaliados = [];
    ordemBims.forEach(function (b) {
      var rec = fechMap[b];
      if (rec && rec.status === 'concluido') avaliados.push(rec);
    });
    if (avaliados.length >= 2) {
      avaliados.slice(0, 2).forEach(function (rec) {
        var c = Array.isArray(rec.ciencia_por) ? rec.ciencia_por : [];
        if (!c.length) semCienciaCount++;
      });
    } else {
      // Verifica fechamentos publicados disponíveis + ciência de boletim em gradeViews
      avaliados.forEach(function (rec) {
        if (!rec.ciencia_por || !rec.ciencia_por.length) semCienciaCount++;
      });
      var views = (E.store.state && E.store.state.gradeViews) || [];
      var viuBoletim = views.some(function (gv) { return gv.aluno_id === alunoId; });
      var intsFam = (E.store.state && E.store.state.interacoes || []).some(function (it) {
        return it.aluno_id === alunoId && (it.origem === 'responsavel' || (it.lido_por && it.lido_por.length > 0));
      });
      if (!viuBoletim) semCienciaCount++;
      if (!intsFam && semCienciaCount < 2) semCienciaCount++;
    }

    return {
      historicoPresenca: hist,
      disciplinasAbaixoMedia: discAbaixo,
      fechamentosSemCiencia: semCienciaCount,
      hoje: S.HOJE
    };
  }

  function contatosAluno(alunoId) {
    var a = Q.aluno(alunoId);
    if (!a) return [];
    var vincs = Q.responsaveisDoAluno ? Q.responsaveisDoAluno(alunoId) : [];
    if (vincs.length) {
      return vincs.map(function (x) {
        return {
          id: x.responsavel.id,
          nome: x.responsavel.nome,
          parentesco: x.vinculo.parentesco,
          telefone: x.responsavel.telefone || '(11) 99000-0000',
          principal: !!x.vinculo.principal
        };
      });
    }
    return [{
      id: null,
      nome: a.resp || 'Responsável legal',
      parentesco: a.respRel ? (a.respRel.charAt(0).toUpperCase() + a.respRel.slice(1)) : 'Responsável',
      telefone: '(11) 98800-0000',
      principal: true
    }];
  }

  function getConfig() {
    var st = E.store && E.store.state;
    return normalizarConfig(st && st.riscoConfig);
  }

  function salvarConfig(cfg, actor) {
    var st = E.store.state;
    var limpo = normalizarConfig(cfg);
    st.riscoConfig = limpo;
    E.store.save();
    E.store.logAcesso(
      'Atualizou parâmetros de Sinais de Risco (mín. ' + limpo.freqMinimaCritico + '%, ' + limpo.faltasSeguidasCritico + ' faltas seguidas)',
      'Configuração de Evasão',
      false,
      actor || 'Marta Azevedo',
      'Direção'
    );
    return { ok: true, config: limpo };
  }

  function resetConfig(actor) {
    return salvarConfig(DEFAULT_CONFIG, actor);
  }

  function acoesDoAluno(alunoId) {
    var lista = (E.store.state && E.store.state.riscoAcoes) || [];
    return lista.filter(function (x) { return x.aluno_id === alunoId; }).sort(function (a, b) {
      var ka = (a.criado_em || a.data || '');
      var kb = (b.criado_em || b.data || '');
      return ka < kb ? 1 : (ka > kb ? -1 : 0);
    });
  }

  function silenciamentoAtivo(alunoId) {
    var map = (E.store.state && E.store.state.riscoSilenciados) || {};
    var s = map[alunoId];
    if (!s || !s.ate) return null;
    if (s.ate < S.HOJE) return null;
    return s;
  }

  function avaliarAluno(alunoId, customCfg) {
    var a = Q.aluno(alunoId);
    if (!a) return null;
    var cfg = customCfg ? normalizarConfig(customCfg) : getConfig();
    var input = coletarInputAluno(alunoId);
    var calc = calculateStudentRisk(input, cfg);
    var acoes = acoesDoAluno(alunoId);
    var sil = silenciamentoAtivo(alunoId);
    var ultimaAcao = acoes[0] || null;
    var emContato = !!ultimaAcao;

    return Object.assign({}, calc, {
      aluno: a,
      turma: Q.turma(a.turma),
      contatos: contatosAluno(alunoId),
      acoes: acoes,
      ultimaAcao: ultimaAcao,
      emContato: emContato,
      silenciado: sil,
      isSilenciado: !!sil,
      acompanhamentoAberto: calc.emAlerta && !sil && (emContato || calc.nivel === 'CRITICO')
    });
  }

  function avaliarTodos(filtros) {
    filtros = filtros || {};
    var alunos = Q.alunosTurma('4B').concat(Q.alunosTurma('4A'));
    if (filtros.turma && filtros.turma !== 'todas') {
      alunos = alunos.filter(function (a) { return a.turma === filtros.turma; });
    }
    var cfg = getConfig();
    var lista = alunos.map(function (a) { return avaliarAluno(a.id, cfg); }).filter(Boolean);

    lista.sort(function (x, y) {
      // Silenciados ficam depois dos ativos no mesmo nível
      if (x.emAlerta && y.emAlerta && x.isSilenciado !== y.isSilenciado) {
        return x.isSilenciado ? 1 : -1;
      }
      if (x.prioridade !== y.prioridade) return y.prioridade - x.prioridade;
      if (x.metricas.faltasSeguidas !== y.metricas.faltasSeguidas) {
        return y.metricas.faltasSeguidas - x.metricas.faltasSeguidas;
      }
      if (x.metricas.frequenciaPct !== y.metricas.frequenciaPct) {
        return x.metricas.frequenciaPct - y.metricas.frequenciaPct;
      }
      return x.aluno.nome.localeCompare(y.aluno.nome);
    });
    return lista;
  }

  function resumoEscola() {
    var todos = avaliarTodos();
    var criticos = todos.filter(function (x) { return x.nivel === 'CRITICO' && !x.isSilenciado; });
    var atencao = todos.filter(function (x) { return x.nivel === 'ATENCAO' && !x.isSilenciado; });
    var acompanhamentos = todos.filter(function (x) { return x.emAlerta && (x.emContato || x.isSilenciado); });
    var silenciados = todos.filter(function (x) { return x.isSilenciado; });
    return {
      todos: todos,
      criticos: criticos.length,
      atencao: atencao.length,
      ativos: criticos.length + atencao.length,
      acompanhamentos: acompanhamentos.length,
      silenciados: silenciados.length
    };
  }

  function registrarAcao(alunoId, payload) {
    payload = payload || {};
    var a = Q.aluno(alunoId);
    if (!a) return { ok: false, erro: 'Aluno não encontrado.' };
    var tipo = String(payload.tipo || '').trim();
    var obs = String(payload.observacao || '').trim();
    var atendido = String(payload.atendido_por || '').trim();
    var data = String(payload.data || S.HOJE).slice(0, 10);
    if (!tipo) return { ok: false, erro: 'Selecione o tipo de contato ou ação.' };
    if (!obs) return { ok: false, erro: 'Descreva brevemente o retorno ou encaminhamento realizado.' };

    var ses = E.auth && E.auth.sessao ? E.auth.sessao() : null;
    var autor = payload.registrado_por || (ses && ses.user && ses.user.nome) || 'Marta Azevedo';
    var perfil = payload.registrado_perfil || (ses && ses.roleLabel) || 'Direção';
    var hora = U.agoraHora();

    var reg = {
      id: E.store.novoId(),
      aluno_id: alunoId,
      tipo: tipo,
      data: data,
      hora: hora,
      atendido_por: atendido || (a.resp + ' (' + a.respRel + ')'),
      observacao: obs,
      registrado_por: autor,
      registrado_perfil: perfil,
      criado_em: data + 'T' + hora
    };

    var st = E.store.state;
    st.riscoAcoes = st.riscoAcoes || [];
    st.riscoAcoes.unshift(reg);

    if (payload.silenciar) {
      var dias = Number(payload.silenciarDias) || getConfig().diasSilenciamentoPadrao;
      st.riscoSilenciados = st.riscoSilenciados || {};
      st.riscoSilenciados[alunoId] = {
        ate: adicionarDias(S.HOJE, dias),
        dias: dias,
        motivo: tipo + ': ' + obs.slice(0, 90),
        por: autor,
        em: S.HOJE + 'T' + hora
      };
    }

    E.store.save();
    E.store.logAcesso(
      'Tratativa de risco registrada (' + tipo + ')' + (payload.silenciar ? ' · alerta silenciado temporariamente' : ''),
      a.nome + ' (' + (Q.turma(a.turma) ? Q.turma(a.turma).nome : a.turma) + ')',
      false,
      autor,
      perfil
    );
    return { ok: true, acao: reg };
  }

  function silenciar(alunoId, dias, motivo, actor) {
    var a = Q.aluno(alunoId);
    if (!a) return { ok: false, erro: 'Aluno não encontrado.' };
    var d = Math.max(1, Math.min(30, Number(dias) || getConfig().diasSilenciamentoPadrao));
    var ses = E.auth && E.auth.sessao ? E.auth.sessao() : null;
    var autor = actor || (ses && ses.user && ses.user.nome) || 'Marta Azevedo';
    var hora = U.agoraHora();
    var ate = adicionarDias(S.HOJE, d);

    var st = E.store.state;
    st.riscoSilenciados = st.riscoSilenciados || {};
    st.riscoSilenciados[alunoId] = {
      ate: ate,
      dias: d,
      motivo: String(motivo || 'Acompanhamento em andamento pela gestão').trim(),
      por: autor,
      em: S.HOJE + 'T' + hora
    };
    E.store.save();
    E.store.logAcesso(
      'Alerta de risco marcado como acompanhado/silenciado até ' + U.dataBR(ate),
      a.nome + ' (' + (Q.turma(a.turma) ? Q.turma(a.turma).nome : a.turma) + ')',
      false,
      autor,
      'Direção'
    );
    return { ok: true, ate: ate };
  }

  function reativar(alunoId, actor) {
    var a = Q.aluno(alunoId);
    if (!a) return { ok: false, erro: 'Aluno não encontrado.' };
    var st = E.store.state;
    if (st.riscoSilenciados && st.riscoSilenciados[alunoId]) {
      delete st.riscoSilenciados[alunoId];
      E.store.save();
      E.store.logAcesso(
        'Alerta de risco reativado para monitoramento',
        a.nome,
        false,
        actor || 'Marta Azevedo',
        'Direção'
      );
    }
    return { ok: true };
  }

  /* Sinalização discreta para a visão do Professor (Chamada e Perfil do Aluno) */
  function renderBadgeProf(alunoId, modo) {
    var av = avaliarAluno(alunoId);
    if (!av || !av.emAlerta) return '';
    var cls = av.nivel === 'CRITICO' ? 'rb-crit' : 'rb-att';
    var gestaoInfo = '';
    if (av.isSilenciado) {
      gestaoInfo = '<span class="rb-gestao">' + U.icon('check', 'ic-xs') + 'Acompanhado pela Gestão até ' + U.dataCurta(av.silenciado.ate) + '</span>';
    } else if (av.emContato) {
      gestaoInfo = '<span class="rb-gestao">' + U.icon('phone', 'ic-xs') + 'Gestão já contatou a família (' + U.dataCurta(av.ultimaAcao.data) + ')</span>';
    }

    if (modo === 'chamada') {
      var titulo = av.label + ': ' + av.motivoPrincipal + (av.emContato ? ' · Gestão já iniciou contato (' + av.ultimaAcao.tipo + ' em ' + U.dataCurta(av.ultimaAcao.data) + ')' : '');
      return '<span class="risk-inline-wrap" title="' + U.esc(titulo) + '">' +
        '<span class="risk-pill ' + cls + '">' + U.icon('alert', 'ic-xs') + (av.nivel === 'CRITICO' ? 'Alerta crítico' : 'Alerta faltas') + '</span>' +
        (av.isSilenciado
          ? '<span class="risk-pill rb-ok">' + U.icon('check', 'ic-xs') + 'Acompanhado</span>'
          : (av.emContato ? '<span class="risk-pill rb-ok">' + U.icon('phone', 'ic-xs') + 'Gestão em contato</span>' : '')) +
        '</span>';
    }

    // Modo 'perfil' (selo discreto no cabeçalho do Perfil do Aluno)
    return '<div class="risk-prof-bar ' + cls + '" role="status">' +
      '<div class="rpb-top">' +
      '<span class="risk-pill ' + cls + '">' + U.icon('alert', 'ic-xs') + U.esc(av.label) + '</span>' +
      '<span class="rpb-reason">' + U.esc(av.motivoPrincipal) + '</span>' +
      '</div>' +
      (gestaoInfo
        ? '<div class="rpb-gestao">' + gestaoInfo + ' <span class="muted">· evite nova abordagem duplicada</span></div>'
        : '<div class="rpb-gestao muted">Monitorado pela Gestão · ainda sem contato registrado</div>') +
      '</div>';
  }

  E.risco = {
    DEFAULT_CONFIG: DEFAULT_CONFIG,
    TIPOS_ACAO: TIPOS_ACAO,
    calculateStudentRisk: calculateStudentRisk,
    getConfig: getConfig,
    salvarConfig: salvarConfig,
    resetConfig: resetConfig,
    avaliarAluno: avaliarAluno,
    avaliarTodos: avaliarTodos,
    resumoEscola: resumoEscola,
    acoesDoAluno: acoesDoAluno,
    silenciamentoAtivo: silenciamentoAtivo,
    registrarAcao: registrarAcao,
    silenciar: silenciar,
    reativar: reativar,
    renderBadgeProf: renderBadgeProf
  };

  window.calculateStudentRisk = calculateStudentRisk;
})();
