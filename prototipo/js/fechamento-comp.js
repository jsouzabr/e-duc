/* e-DUC · Componente reutilizável de Fechamento por Bimestre + Fechamento Final & Dossiê de Transição + Insights de Talentos */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, ui = E.ui, S = E.SEED;

  var devAberto = {};
  var bimSelecionado = {};
  var talEditId = {};   /* alunoId -> talId sendo editado inline */
  var talAddOpen = {};  /* alunoId -> boolean */
  var pdfGerando = {};  /* alunoId -> boolean */

  function chaveBim(role, alunoId) {
    return (role || 'prof') + ':' + (alunoId || '');
  }

  function chaveDev(alunoId, bim) {
    return (alunoId || '') + ':' + (bim || '4');
  }

  function bimestreInicial(alunoId, role, respId) {
    if (role === 'responsavel') {
      var pends = E.fechamento.pendentesCiencia(alunoId, respId);
      if (pends.length) return pends[pends.length - 1].id;
      var todos = E.fechamento.todos(alunoId);
      for (var i = todos.length - 1; i >= 0; i--) {
        if (todos[i].fechamento.status === 'concluido') return todos[i].periodo.id;
      }
      return E.fechamento.BIMESTRE_ATUAL;
    }
    var al = Q.aluno(alunoId);
    if (role === 'professora' && al && al.turma === '4A') return 'FINAL';
    return E.fechamento.BIMESTRE_ATUAL;
  }

  function getBimAtivo(alunoId, role, respId) {
    var k = chaveBim(role, alunoId);
    if (!bimSelecionado[k]) {
      bimSelecionado[k] = bimestreInicial(alunoId, role, respId);
    }
    return E.fechamento.normalizarBim(bimSelecionado[k]);
  }

  function setBimAtivo(alunoId, role, bim) {
    var k = chaveBim(role, alunoId);
    bimSelecionado[k] = E.fechamento.normalizarBim(bim);
  }

  function statusRotulo(st, isResp) {
    if (st === 'concluido') return 'Publicado';
    if (st === 'revisao') return isResp ? 'Em preparo' : 'Rascunho';
    return 'Pendente';
  }

  function statusBadge(st, isResp) {
    if (st === 'concluido') return '<span class="status s-ok">Publicado</span>';
    if (st === 'revisao') return '<span class="status s-rev">' + (isResp ? 'Em preparo' : 'Em rascunho') + '</span>';
    return '<span class="status s-pend">Pendente</span>';
  }

  function cicloInfo(ciclo) {
    if (ciclo === 'recebido') return { label: 'Recebido pelo próximo professor', curto: 'Recebido', badge: 's-ok', step: 3 };
    if (ciclo === 'consolidado') return { label: 'Dossiê Consolidado · Pronto para Recebimento', curto: 'Consolidado', badge: 's-rev', step: 2 };
    return { label: 'Em preparação', curto: 'Em preparo', badge: 's-pend', step: 1 };
  }

  function textoParaLista(txt) {
    return String(txt || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
  }

  function mediaDoBimestre(alunoId, bim) {
    if (!E.notas || !E.notas.boletimAluno) return { texto: '—', abaixo: false };
    var bol = E.notas.boletimAluno(alunoId);
    if (!bol) return { texto: '—', abaixo: false };
    var min = bol.cfg ? bol.cfg.mediaAprovacao : 6.0;
    if (bim === 'FINAL') {
      if (bol.mediaGeral === null) return { texto: '—', abaixo: false };
      return { texto: bol.mediaGeral.toFixed(1).replace('.', ','), abaixo: bol.mediaGeral < min };
    }
    var p = Number(bim);
    var soma = 0, n = 0;
    bol.linhas.forEach(function (lin) {
      var per = lin.periodos && lin.periodos[p];
      if (per && per.media !== null && typeof per.media === 'number') {
        soma += per.media;
        n += 1;
      }
    });
    if (!n) return { texto: '—', abaixo: false };
    var m = Math.round((soma / n) * 10) / 10;
    return { texto: m.toFixed(1).replace('.', ','), abaixo: m < min };
  }

  function renderBimSelector(a, bimAtivo, role, respId) {
    var isResp = role === 'responsavel';
    var lista = E.fechamento.todos(a.id);
    var dossie = !isResp ? E.fechamento.getDossie(a.id) : null;
    var h = '<nav class="fech-bim-bar" aria-label="Selecionar bimestre do fechamento">';
    lista.forEach(function (item) {
      var per = item.periodo;
      var f = item.fechamento;
      var on = per.id === bimAtivo;
      var stClass = f.status === 'concluido' ? 'ok' : (f.status === 'revisao' ? 'rev' : 'pend');
      var jaCiencia = isResp && respId && f.status === 'concluido' && (f.ciencia_por || []).some(function (c) { return c.responsavel_id === respId; });
      var pendCiencia = isResp && respId && f.status === 'concluido' && !jaCiencia;
      var subTxt = isResp && jaCiencia ? 'Ciente' : (pendCiencia ? 'Ler' : statusRotulo(f.status, isResp));
      if (!isResp && per.anual && dossie) {
        var ci = cicloInfo(dossie.ciclo_status);
        if (f.status === 'concluido') {
          subTxt = 'Publicado · ' + ci.curto;
          stClass = 'ok';
        } else {
          subTxt = ci.curto;
          stClass = dossie.ciclo_status === 'recebido' ? 'ok' : (dossie.ciclo_status === 'consolidado' ? 'rev' : 'pend');
        }
      }
      var rotulo = per.anual ? 'Fechamento Final' : per.nome;
      h += '<button type="button" class="fbim-btn' + (on ? ' on' : '') + (per.anual ? ' anual' : '') + '" ' +
        'data-act="fechSelBim" data-bim="' + U.esc(per.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="fbim-top"><span class="fbim-lbl">' + U.esc(rotulo) + '</span>' +
        (pendCiencia ? '<i class="fbim-ack-dot" title="Aguardando confirmação de ciência"></i>' : '') +
        '</span>' +
        '<span class="fbim-st st-' + stClass + '"><i class="fbim-dot"></i>' + U.esc(subTxt) + '</span>' +
        '</button>';
    });
    h += '</nav>';
    return h;
  }

  /* ---------- Bloco de Insights: Talentos e Potencialidades Observadas ---------- */
  function renderTalentosPanel(a, opts) {
    var isResp = opts.role === 'responsavel';
    var editavel = !isResp && opts.canEdit !== false && !opts.bloqueado;
    var dados = E.talentos.listar(a.id);
    var fontes = dados.fontes || {};
    var lista = isResp
      ? dados.itens.filter(function (t) { return t.validado !== false; })
      : dados.itens;

    var validadosCount = dados.itens.filter(function (t) { return t.validado !== false; }).length;
    var editId = talEditId[a.id] || null;
    var addOpen = !!talAddOpen[a.id];

    var h = '<section class="card tal-card" aria-label="Talentos e potencialidades observadas">';
    h += '<div class="card-h tal-head">' +
      '<div><span class="tal-kicker">' + U.icon('spark', 'ic-xs') + 'Insights do ano letivo</span>' +
      '<h3>Talentos e Potencialidades Observadas</h3></div>' +
      '<span class="tal-count">' + validadosCount + ' ' + (validadosCount === 1 ? 'validado' : 'validados') + '</span>' +
      '</div>';

    if (!isResp) {
      var pills = [];
      if (fontes.notasCount) pills.push('Notas (' + fontes.notasCount + ' disc.)');
      if (fontes.freqPct !== null && typeof fontes.freqPct === 'number') pills.push('Frequência (' + fontes.freqPct + '%)');
      if (fontes.regsPositivos) pills.push('Registros (' + fontes.regsPositivos + ' pos.)');
      if (fontes.bimsAnalisados) pills.push('Fechamentos (1º–' + fontes.bimsAnalisados + 'º bim.)');
      h += '<p class="tal-src">Cruzamento automático de ' + (pills.length ? pills.map(function (x) { return '<b>' + U.esc(x) + '</b>'; }).join(' · ') : 'dados do perfil anual') +
        '. ' + (editavel ? 'Valide, edite ou complemente os talentos antes de consolidar o Dossiê Final.' : 'Talentos validados para acompanhamento pedagógico.') + '</p>';
    } else {
      h += '<p class="tal-src">Potencialidades identificadas e validadas pela equipe pedagógica a partir das notas, frequência, vivências em sala e fechamentos do ano.</p>';
    }

    if (!lista.length) {
      h += '<p class="muted sm">Nenhum talento validado ainda para este aluno.</p>';
    } else {
      h += '<div class="tal-grid">';
      lista.forEach(function (t) {
        var ativo = t.validado !== false;
        var emEdicao = editavel && editId === t.id;
        h += '<article class="tal-item' + (ativo ? ' is-valid' : ' is-muted') + (emEdicao ? ' is-editing' : '') + '">';
        if (emEdicao) {
          h += '<div class="tal-edit-form">' +
            '<label class="lbl" for="talEdTit">Título do talento</label>' +
            '<input type="text" id="talEdTit" class="inp-sm" maxlength="80" value="' + U.esc(t.titulo) + '">' +
            '<label class="lbl" for="talEdCat" style="margin-top:6px">Origem / Categoria</label>' +
            '<input type="text" id="talEdCat" class="inp-sm" maxlength="40" value="' + U.esc(t.categoria || 'Observação Docente') + '">' +
            '<label class="lbl" for="talEdJust" style="margin-top:6px">Justificativa baseada nos dados</label>' +
            '<textarea id="talEdJust" class="inp-ta" rows="3" maxlength="320">' + U.esc(t.justificativa || '') + '</textarea>' +
            '<div class="tal-edit-acts">' +
            '<button type="button" class="btn primary sm" data-act="talSalvarEdicao" data-id="' + U.esc(t.id) + '">' + U.icon('check', 'ic-xs') + 'Salvar</button>' +
            '<button type="button" class="btn ghost sm" data-act="talCancelarEdicao">Cancelar</button>' +
            '</div></div>';
        } else {
          h += '<div class="tal-item-top">' +
            '<span class="tal-cat">' + U.esc(t.categoria || 'Destaque') + '</span>' +
            (t.fonte ? '<span class="tal-fonte">' + U.esc(t.fonte) + '</span>' : '') +
            '</div>' +
            '<h4 class="tal-title">' + U.esc(t.titulo) + (t.editado && !isResp ? ' <span class="tag-edit">editado</span>' : '') + '</h4>' +
            '<p class="tal-just">' + U.esc(t.justificativa || '') + '</p>';
          if (editavel) {
            h += '<div class="tal-acts">' +
              '<button type="button" class="tal-btn' + (ativo ? ' on' : '') + '" data-act="talToggle" data-id="' + U.esc(t.id) + '" aria-pressed="' + (ativo ? 'true' : 'false') + '">' +
              U.icon(ativo ? 'check' : 'plus', 'ic-xs') + (ativo ? 'Validado' : 'Incluir') + '</button>' +
              '<button type="button" class="tal-btn" data-act="talAbrirEdicao" data-id="' + U.esc(t.id) + '">' + U.icon('edit', 'ic-xs') + 'Editar</button>' +
              '<button type="button" class="tal-btn danger" data-act="talRemover" data-id="' + U.esc(t.id) + '" title="Remover insight">Remover</button>' +
              '</div>';
          }
        }
        h += '</article>';
      });
      h += '</div>';
    }

    if (editavel) {
      if (addOpen) {
        h += '<div class="tal-add-box">' +
          '<h4>Adicionar novo talento observado</h4>' +
          '<label class="lbl" for="talNewTit">Título do talento ou potencialidade</label>' +
          '<input type="text" id="talNewTit" class="inp-sm" maxlength="80" placeholder="Ex.: Expressão Musical, Mediação de Conflitos, Pensamento Científico">' +
          '<label class="lbl" for="talNewCat" style="margin-top:6px">Categoria</label>' +
          '<input type="text" id="talNewCat" class="inp-sm" maxlength="40" value="Observação Docente">' +
          '<label class="lbl" for="talNewJust" style="margin-top:6px">Justificativa observada</label>' +
          '<textarea id="talNewJust" class="inp-ta" rows="3" maxlength="320" placeholder="Descreva em que momentos do ano esse talento se destacou..."></textarea>' +
          '<div class="tal-edit-acts">' +
          '<button type="button" class="btn primary sm" data-act="talConfirmarAdd">' + U.icon('check', 'ic-xs') + 'Adicionar ao dossiê</button>' +
          '<button type="button" class="btn ghost sm" data-act="talCancelarAdd">Cancelar</button>' +
          '</div></div>';
      } else {
        h += '<div class="tal-footer-acts">' +
          '<button type="button" class="btn ghost sm" data-act="talAbrirAdd">' + U.icon('plus', 'ic-xs') + 'Adicionar talento</button>' +
          '<button type="button" class="btn ghost sm" data-act="talReanalisar">' + U.icon('reset', 'ic-xs') + 'Reanalisar dados</button>' +
          '</div>';
      }
    }
    h += '</section>';
    return h;
  }

  /* ---------- Bloco Unificado de Dossiê de Transição (Preparar + Receber) ---------- */
  function renderDossieTransicao(a, d, opts) {
    var ci = cicloInfo(d.ciclo_status);
    var meta = d.meta;
    var isPrep = d.ciclo_status === 'em_preparacao';
    var isConsol = d.ciclo_status === 'consolidado';
    var isRec = d.ciclo_status === 'recebido';
    var podeEditarDossie = opts.canEdit !== false && isPrep;
    var podeReabrir = opts.canEdit !== false && !isPrep;
    var podeReceber = isConsol && (opts.role === 'gestao' || opts.role === 'professora');

    var h = '<section class="card dossie-uni-card">';
    h += '<div class="card-h">' +
      '<div><span class="kicker">Passagem de ciclo · ' + U.esc(meta.origemTurma) + ' → ' + U.esc(meta.destinoTurma) + '</span>' +
      '<h3>' + U.icon('swap', 'ic-xs') + 'Dossiê de Transição e Encerramento</h3></div>' +
      '<span class="status ' + ci.badge + '">' + U.esc(ci.curto) + '</span>' +
      '</div>';

    /* Stepper visual de ciclo: Preparação -> Consolidado -> Recebido */
    h += '<ol class="ciclo-steps" aria-label="Status do ciclo de transição">' +
      '<li class="' + (ci.step >= 1 ? (ci.step === 1 ? 'cur' : 'done') : '') + '"><span>1</span><b>Em preparação</b></li>' +
      '<li class="' + (ci.step >= 2 ? (ci.step === 2 ? 'cur' : 'done') : '') + '"><span>2</span><b>Consolidado</b></li>' +
      '<li class="' + (ci.step >= 3 ? 'done cur' : '') + '"><span>3</span><b>Recebido (2027)</b></li>' +
      '</ol>';

    h += '<div class="dossie-meta-bar">' +
      '<span><b>Entrega:</b> ' + U.esc(meta.profEntrega) + '</span>' +
      '<span><b>Recebe (2027):</b> ' + U.esc(meta.profRecebe) + '</span>' +
      '</div>';

    if (isRec) {
      h += '<div class="banner ok">' + U.icon('check') + '<span><b>Recebido pelo próximo professor:</b> confirmado por <b>' + U.esc(d.recebido_por || meta.profRecebe) + '</b>' +
        (d.recebido_em ? ' em ' + U.dataBR(d.recebido_em) : '') + '.</span>' +
        (podeReabrir ? '<button type="button" class="link sm" data-act="fechReabrirDossie">Reabrir para edição</button>' : '') + '</div>';
    } else if (isConsol) {
      h += '<div class="banner info">' + U.icon('inbox') + '<span><b>Dossiê Consolidado · Pronto para Recebimento</b>' +
        (d.consolidado_por ? ' por <b>' + U.esc(d.consolidado_por) + '</b>' : '') +
        (d.consolidado_em ? ' em ' + U.dataBR(d.consolidado_em) : '') + '. Aguardando confirmação de recebimento para 2027.</span>' +
        (podeReabrir ? '<button type="button" class="link sm" data-act="fechReabrirDossie">Reabrir</button>' : '') + '</div>';
    } else {
      h += '<p class="src">' + U.icon('spark', 'ic-xs') + ' Rascunho pré-preenchido com <b>' + (d.fontes ? d.fontes.n : 0) + ' registros</b>' +
        (d.fontes && d.fontes.anos && d.fontes.anos.length ? ' (' + d.fontes.anos.join(', ') + ')' : '') +
        '. Uso interno pedagógico na troca de turma — nunca exposto aos responsáveis.</p>';
    }

    if (podeEditarDossie) {
      function campoDz(k, idEl, rot, cls, val, rows) {
        return '<div class="dz-box ' + cls + '">' +
          '<label class="dz-h" for="' + idEl + '">' + rot + '</label>' +
          '<textarea class="autogrow" id="' + idEl + '" data-in="fechDz" data-k="' + k + '" rows="' + (rows || 3) + '">' + U.esc(val || '') + '</textarea>' +
          '</div>';
      }
      h += campoDz('resumo', 'fechDzResumo', 'Resumo da trajetória', '', d.resumo, 3);
      h += campoDz('funciona', 'fechDzFunciona', U.icon('check', 'ic-xs') + 'O que funciona com o aluno', 'ok', d.funciona, 4);
      h += campoDz('atencoes', 'fechDzAtencoes', U.icon('alert', 'ic-xs') + 'Pontos de atenção', 'att', d.atencoes, 3);
      h += campoDz('pendencias', 'fechDzPendencias', U.icon('clip', 'ic-xs') + 'Pendências e combinados para 2027', 'pend', d.pendencias, 3);
      h += campoDz('saude', 'fechDzSaude', U.icon('lock', 'ic-xs') + 'Saúde e cuidados <span class="sens">dado sensível · LGPD</span>', 'sau', d.saude || 'Nenhum cuidado de saúde registrado.', 2);
      h += '<p class="hint">Uma linha por item. Ao consolidar, o dossiê fica pronto para acolhimento do próximo professor.</p>';
      h += '<div class="row2 fech-actions">' +
        '<button type="button" class="btn" data-act="fechSalvarDossie">' + U.icon('edit') + 'Salvar rascunho</button>' +
        '<button type="button" class="btn primary" data-act="fechConsolidarDossie">' + U.icon('check') + 'Consolidar Dossiê</button>' +
        '</div>';
    } else {
      /* Visão estruturada de Recebimento / Leitura do Dossiê Consolidado */
      var regs = Q.regsAluno(a.id);
      if (d.resumo) h += '<p class="dz-resumo">' + U.esc(d.resumo) + '</p>';
      if (d.saude && d.saude.trim() && d.saude.toLowerCase().indexOf('nenhum cuidado') !== 0) {
        h += '<div class="dz-read-blk sau"><h4>' + U.icon('lock', 'ic-xs') + 'Saúde e cuidados <span class="sens">dado sensível</span></h4><p>' + U.esc(d.saude) + '</p></div>';
      }
      h += '<div class="dz-read-blk ok"><h4>' + U.icon('check', 'ic-xs') + 'O que funciona</h4>' + ui.lista(textoParaLista(d.funciona), 'Sem estratégias registradas.') + '</div>';
      h += '<div class="dz-read-blk att"><h4>' + U.icon('alert', 'ic-xs') + 'Pontos de atenção</h4>' + ui.lista(textoParaLista(d.atencoes), 'Sem pontos de atenção registrados.') + '</div>';
      h += '<div class="dz-read-blk pend"><h4>' + U.icon('clip', 'ic-xs') + 'Pendências para 2027</h4>' + ui.lista(textoParaLista(d.pendencias), 'Sem pendências registradas.') + '</div>';
      if (a.hist && a.hist.length) {
        h += '<details class="used"><summary>Trajetória escolar (' + a.hist.length + ' ' + (a.hist.length === 1 ? 'ano' : 'anos') + ' · ' + U.plural(regs.length, 'registro', 'registros') + ')</summary>' +
          '<ul class="traj" style="margin-top:8px">' + a.hist.map(function (hi) {
            var n = regs.filter(function (r) { return +r.data.slice(0, 4) === hi.ano; }).length;
            var pObj = Q.prof(hi.prof);
            return '<li><b>' + hi.ano + '</b><span>' + U.esc(hi.turma) + ' · ' + U.esc(pObj ? pObj.nome : '') + '</span><em>' + n + '</em></li>';
          }).join('') + '</ul></details>';
      }
      if (podeReceber) {
        h += '<button type="button" class="btn primary block" style="margin-top:12px" data-act="fechReceberDossie">' + U.icon('check') + 'Confirmar recebimento do dossiê (2027)</button>';
      }
    }

    h += '</section>';
    return h;
  }

  function renderExportPdfBar(a, role) {
    if (!E.pdfExport || !E.pdfExport.podeExportar(a.id, role)) return '';
    var gerando = !!pdfGerando[a.id];
    var isResp = role === 'responsavel';
    return '<div class="pdf-export-bar">' +
      '<div class="pdf-export-info">' +
      U.icon('file', 'ic-sm') +
      '<div><b>Dossiê Completo (PDF)</b><small>' +
      (isResp
        ? 'Boletim anual, frequência, talentos validados e pareceres publicados'
        : 'Documento executivo pronto para impressão, transição e arquivamento') +
      '</small></div></div>' +
      '<button type="button" class="btn primary pdf-btn" data-act="fechExportarPdf"' + (gerando ? ' disabled aria-busy="true"' : '') + '>' +
      (gerando ? '<span class="pdf-spin" aria-hidden="true"></span>Gerando PDF...' : (U.icon('download', 'ic-xs') + 'Exportar Dossiê (PDF)')) +
      '</button></div>';
  }

  function renderListaCiencia(f, info, respsAl) {
    var ciencia = f.ciencia_por || [];
    var h = '<section class="card fech-audit"><div class="card-h"><h3>' + U.icon('shield') + 'Ciência dos responsáveis · ' + U.esc(info.curto) + '</h3>' +
      '<span class="muted sm">' + ciencia.length + ' de ' + Math.max(respsAl.length, ciencia.length) + '</span></div>';
    if (!ciencia.length) {
      h += '<p class="muted sm">' + (f.status === 'concluido'
        ? 'Publicado para a família (' + U.esc(info.nome) + ') — aguardando confirmação de leitura de um responsável.'
        : 'Após publicar o fechamento do ' + U.esc(info.nome) + ', as confirmações de leitura dos responsáveis aparecerão aqui com nome, vínculo e ID.') + '</p>';
    } else {
      h += '<ul class="resp-audit-list">' + ciencia.map(function (c) {
        return '<li><b>' + U.esc(c.nome) + '</b> <span class="mini-chip">' + U.esc(c.parentesco) + '</span>' +
          '<small>' + U.icon('check', 'ic-xs') + ' Ciente do ' + U.esc(info.nome) + ' confirmado em ' + U.dataBR(c.quando) + ' às ' + c.quando.slice(11, 16) +
          ' · <code class="sig-id">' + U.esc(c.responsavel_id) + '</code></small></li>';
      }).join('') + '</ul>';
    }
    h += '</section>';
    return h;
  }

  /* Renderização para Responsável (Sessão Aluno) — estritamente SOMENTE LEITURA + ciência auditada por período */
  function renderResponsavel(a, bim, f, opts) {
    var ses = opts.ses;
    var resp = ses.responsavel, vinc = ses.vinculo;
    var info = E.fechamento.periodoInfo(bim);
    var pa = a.turma === '4B' ? Q.resumoPresencaAluno(a.id) : null;
    var pctFreq = pa && pa.dias ? Math.round(pa.taxa * 100) + '%' : '—';
    var med = mediaDoBimestre(a.id, bim);
    var ciencia = f.ciencia_por || [];
    var minhaCiencia = ciencia.filter(function (c) { return c.responsavel_id === resp.id; })[0] || null;
    var jaConfirmei = !!minhaCiencia;
    var turma = Q.turma(a.turma);
    var prof = turma ? Q.prof(turma.prof) : { nome: 'Professora' };

    var b = '';
    b += renderBimSelector(a, bim, 'responsavel', resp.id);

    b += '<section class="card fech-head-card">' +
      '<div class="card-h"><h3>' + U.icon('clip') + 'Fechamento · ' + U.esc(info.nome) + '</h3>' + statusBadge(f.status, true) + '</div>' +
      '<p class="muted sm">Período de ' + U.dataCurta(info.ini) + ' a ' + U.dataCurta(info.fim) + ' · ' + U.esc(turma ? turma.nome : a.turma) + ' · ' + U.esc(prof.nome) + '</p>' +
      '<div class="fech-kpis">' +
      '<div><small>' + (info.anual ? 'Média anual' : 'Média no bimestre') + '</small><b' + (med.abaixo ? ' class="nt-low-txt"' : '') + '>' + U.esc(med.texto) + '</b></div>' +
      '<div><small>Frequência</small><b>' + pctFreq + '</b></div>' +
      '<div><small>Ciência (' + U.esc(info.curto) + ')</small><b>' + (ciencia.length ? U.plural(ciencia.length, 'confirmação', 'confirmações') : (f.status === 'concluido' ? 'Pendente' : '—')) + '</b></div>' +
      '</div></section>';

    /* Regra crítica de RBAC: nunca vazar rascunhos (DRAFT), pendentes (PENDING) ou dossiê interno aos responsáveis */
    if (f.status !== 'concluido') {
      var emRascunho = f.status === 'revisao';
      b += '<section class="card fech-pending">' +
        '<div class="fp-ic">' + U.icon('clock') + '</div>' +
        '<div><h3>' + U.esc(info.nome) + (emRascunho ? ' em preparação' : ' ainda não publicado') + '</h3>' +
        '<p class="muted sm">O fechamento do <b>' + U.esc(info.nome) + '</b> de <b>' + U.esc(a.nome) + '</b> ainda não foi publicado pela equipe pedagógica (previsão: ' + U.esc(info.prazo) + '). Assim que for liberado, o parecer e a devolutiva aparecerão aqui para leitura e confirmação de ciência.</p>' +
        '</div></section>';
      return b;
    }

    /* No Fechamento Final publicado, exibe botão de exportação PDF + Talentos Observados validados */
    if (bim === 'FINAL') {
      b += renderExportPdfBar(a, 'responsavel');
      b += renderTalentosPanel(a, { role: 'responsavel', canEdit: false, bloqueado: true });
    }

    var textoSint = f.sintese || E.fechamento.sinteseSugerida(a.id, bim);
    var textoDev = f.devolutiva || E.fechamento.devolutivaSugerida(a.id, bim);

    b += '<section class="card sint">' +
      '<div class="card-h"><h3>' + U.icon('spark') + 'Parecer pedagógico · ' + U.esc(info.nome) + '</h3><span class="mini-chip">Somente leitura</span></div>' +
      '<p class="src">Publicado por <b>' + U.esc(f.publicado_por || prof.nome) + '</b> em ' + U.dataBR(f.data || S.HOJE) + '. Dados sensíveis de saúde nunca são expostos em relatórios (LGPD, art. 11).</p>' +
      '<div class="dev-read-box">' + U.esc(textoSint).replace(/\n/g, '<br>') + '</div>' +
      (f.observacoes ? '<div class="fech-obs-read"><small>Observações de desenvolvimento</small><p>' + U.esc(f.observacoes).replace(/\n/g, '<br>') + '</p></div>' : '') +
      '</section>';

    b += '<section class="card dev">' +
      '<div class="card-h"><h3>' + U.icon('home') + 'Devolutiva à família · ' + U.esc(info.curto) + '</h3><span class="mini-chip">Somente leitura</span></div>' +
      '<div class="dev-read-box">' + U.esc(textoDev).replace(/\n/g, '<br>') + '</div>' +
      '</section>';

    b += '<section class="card fech-ciencia">';
    if (!jaConfirmei) {
      b += '<div class="card-h"><h3>' + U.icon('shield') + 'Confirmação de ciência · ' + U.esc(info.nome) + '</h3><span class="status s-rev">Aguardando você</span></div>' +
        '<p class="muted sm">Confirme que você leu o fechamento do <b>' + U.esc(info.nome) + '</b> de ' + U.esc(a.nome) + '. O registro grava seu nome, vínculo e ID para auditoria da escola.</p>' +
        '<div class="sig-preview">' + U.icon('shield', 'ic-xs') + '<span>Registro auditado: <b>' + U.esc(resp.nome) + ' — ' + U.esc(vinc.parentesco) + ' de ' + U.esc(a.nome) + '</b> <code class="sig-id">' + U.esc(resp.id) + '</code></span></div>' +
        '<button type="button" class="btn primary block" data-act="fechConfirmarCiencia" data-bim="' + U.esc(bim) + '">' + U.icon('check') + 'Confirmar ciência do ' + U.esc(info.curto) + ' como ' + U.esc(U.primeiro(resp.nome)) + '</button>';
    } else {
      b += '<div class="banner ok" style="margin-bottom:8px">' + U.icon('check') +
        '<span><b>Ciente do ' + U.esc(info.nome) + ' confirmado por:</b> ' + U.esc(resp.nome) + ' — ' + U.esc(vinc.parentesco) + ' em ' +
        U.dataBR(minhaCiencia.quando) + ' às ' + minhaCiencia.quando.slice(11, 16) + '.</span></div>';
    }
    if (ciencia.length) {
      b += '<div class="read-list">Confirmações do ' + U.esc(info.curto) + ': ' + ciencia.map(function (c) {
        return '<span><b>' + U.esc(c.nome) + '</b> (' + U.esc(c.parentesco) + ' · <code class="sig-id">' + U.esc(c.responsavel_id) + '</code> · ' + U.dataBR(c.quando) + ' ' + c.quando.slice(11, 16) + ')</span>';
      }).join(' · ') + '</div>';
    }
    b += '</section>';

    return b;
  }

  /* Renderização para Professora e Gestão — edição por bimestre + Fechamento Final unificado com Dossiê e Talentos */
  function renderEditor(a, bim, f, opts) {
    var canEdit = opts.canEdit !== false;
    var isFinal = bim === 'FINAL';
    var info = E.fechamento.periodoInfo(bim);
    var p = E.sintese.regsPeriodo(a.id);
    var sintese = f.sintese || E.fechamento.sinteseSugerida(a.id, bim);
    var observacoes = f.observacoes || '';
    var devol = f.devolutiva || E.fechamento.devolutivaSugerida(a.id, bim);
    var concl = f.status === 'concluido';
    var mostrarDev = devAberto[chaveDev(a.id, bim)] || !!f.devolutiva || concl || bim !== '4';
    var profs = {}; p.usados.forEach(function (r) { profs[r.autora] = 1; });
    var pa = a.turma === '4B' ? Q.resumoPresencaAluno(a.id) : null;
    var med = mediaDoBimestre(a.id, bim);
    var respsAl = Q.responsaveisDoAluno(a.id);

    var b = '';
    b += renderBimSelector(a, bim, opts.role, null);

    var dossie = isFinal ? E.fechamento.getDossie(a.id) : null;
    var talResumo = isFinal ? E.talentos.listar(a.id) : null;
    var talValidados = talResumo ? talResumo.itens.filter(function (t) { return t.validado !== false; }).length : 0;

    b += '<section class="card fech-head-card">' +
      '<div class="card-h"><h3>' + U.icon('clip') + (isFinal ? 'Fechamento Final & Dossiê' : ('Fechamento · ' + U.esc(info.nome))) + '</h3>' + statusBadge(f.status, false) + '</div>' +
      '<p class="muted sm">Vinculado a <b>' + U.esc(a.nome) + '</b> · período ' + U.dataCurta(info.ini) + ' a ' + U.dataCurta(info.fim) + ' · prazo ' + U.esc(info.prazo) +
      (f.updated_by ? ' · última atualização por <b>' + U.esc(f.updated_by) + '</b>' : '') + '</p>' +
      '<div class="fech-kpis' + (isFinal ? ' kpis-4' : '') + '">' +
      '<div><small>' + (info.anual ? 'Média anual' : 'Média no bimestre') + '</small><b' + (med.abaixo ? ' class="nt-low-txt"' : '') + '>' + U.esc(med.texto) + '</b></div>' +
      '<div><small>Frequência</small><b>' + (pa && pa.dias ? Math.round(pa.taxa * 100) + '%' : '—') + '</b></div>' +
      (isFinal ? '<div><small>Talentos</small><b>' + talValidados + '</b></div>' : '') +
      '<div><small>Ciência (' + U.esc(info.curto) + ')</small><b>' + (f.ciencia_por ? f.ciencia_por.length : 0) + '/' + Math.max(respsAl.length, 1) + '</b></div>' +
      '</div>' +
      (isFinal ? renderExportPdfBar(a, opts.role) : '') +
      '</section>';

    /* No Fechamento Final: Motor de Talentos + Dossiê Unificado de Transição (Preparar & Receber) */
    if (isFinal) {
      b += renderTalentosPanel(a, {
        role: opts.role,
        canEdit: canEdit,
        bloqueado: concl && dossie.ciclo_status === 'recebido'
      });
      b += renderDossieTransicao(a, dossie, { role: opts.role, canEdit: canEdit });
    }

    if (concl) {
      b += '<div class="banner ok">' + U.icon('check') + '<span><b>' + U.esc(info.nome) + ' publicado à família</b> em ' + U.dataBR(f.data || S.HOJE) +
        (f.publicado_por ? ' por <b>' + U.esc(f.publicado_por) + '</b>' : '') + '. Visível na sessão Aluno para os responsáveis.</span>' +
        (canEdit ? '<button type="button" class="link sm" data-act="fechReabrir" data-bim="' + U.esc(bim) + '">Reabrir para edição</button>' : '') + '</div>';
    } else if (f.status === 'revisao') {
      b += '<div class="banner info">' + U.icon('edit') + '<span><b>Em rascunho (' + U.esc(info.nome) + '):</b> visível apenas para Professora e Gestão até ser publicado à família.' +
        (f.updated_by ? ' Editado por ' + U.esc(f.updated_by) + '.' : '') + '</span></div>';
    }

    var readonlyAttr = (concl || !canEdit) ? ' readonly' : '';

    b += '<section class="card sint"><div class="card-h"><h3>' + U.icon('spark') + (isFinal ? 'Parecer final anual' : ('Parecer pedagógico · ' + U.esc(info.nome))) + '</h3>' + (f.sintese ? '<span class="tag-edit">editado</span>' : '') + '</div>';
    if (bim === '4') {
      b += '<p class="src">Apoiado em <b>' + U.plural(p.usados.length, 'registro', 'registros') + '</b> recentes' + (p.usados.length ? ' (' + E.sintese.contagem(p.usados) + ')' : '') + ', de ' + U.plural(Object.keys(profs).length, 'professora', 'professoras') + '.' +
        (p.saude.length ? ' ' + U.plural(p.saude.length, 'registro de saúde não entra', 'registros de saúde não entram') + ' no parecer.' : '') + '</p>';
    } else if (isFinal) {
      b += '<p class="src">Síntese anual do percurso do aluno para encerramento de ciclo e publicação aos responsáveis.</p>';
    } else {
      b += '<p class="src">Registro pedagógico independente do <b>' + U.esc(info.nome) + '</b> (alterações aqui não afetam os demais bimestres).</p>';
    }
    b += '<textarea class="big autogrow" id="fechSintTxt" data-in="fechSintese" rows="' + (isFinal ? '6' : '8') + '"' + readonlyAttr + ' aria-label="Parecer pedagógico do ' + U.esc(info.nome) + '">' + U.esc(sintese) + '</textarea>';
    if (canEdit && !concl) {
      b += '<p class="warn-line">' + U.icon('edit', 'ic-xs') + 'Revise o parecer pedagógico antes de publicar para a família.</p>';
    }
    if (bim === '4') {
      b += '<details class="used"><summary>Ver os ' + p.usados.length + ' registros de apoio</summary><div class="used-list">' + p.usados.map(function (r) { return ui.regCard(r); }).join('') + '</div></details>';
    }
    if (canEdit && !concl && f.sintese) {
      b += '<button type="button" class="link sm" data-act="fechResetSint" data-bim="' + U.esc(bim) + '">Voltar ao texto sugerido</button>';
    }
    b += '</section>';

    b += '<section class="card fech-obs-card"><div class="card-h"><h3>' + U.icon('edit') + 'Observações de desenvolvimento · ' + U.esc(info.curto) + '</h3></div>' +
      '<p class="src">Aspectos socioemocionais, autonomia, hábitos de estudo e metas para o período.</p>' +
      '<textarea class="big fech-obs-txt autogrow" id="fechObsTxt" data-in="fechObservacoes" rows="3"' + readonlyAttr +
      ' placeholder="Ex.: Participação em roda, organização do caderno, avanços em leitura ou encaminhamentos combinados com a família..." aria-label="Observações de desenvolvimento do ' + U.esc(info.nome) + '">' + U.esc(observacoes) + '</textarea>' +
      '</section>';

    if (!mostrarDev) {
      if (canEdit) {
        b += '<button type="button" class="btn primary block" data-act="fechGerarDev" data-bim="' + U.esc(bim) + '">' + U.icon('send') + 'Gerar devolutiva à família (' + U.esc(info.curto) + ')</button>';
      }
    } else {
      b += '<section class="card dev"><div class="card-h"><h3>' + U.icon('home') + 'Devolutiva à família · ' + U.esc(info.curto) + '</h3>' + (f.devolutiva ? '<span class="tag-edit">editada</span>' : '') + '</div>';
      b += '<p class="src">Destinatários: <b>' + (respsAl.length ? respsAl.map(function (x) { return U.esc(x.responsavel.nome) + ' (' + U.esc(x.vinculo.parentesco) + ')'; }).join(', ') : U.esc(a.resp) + ' (' + U.esc(a.respRel) + ')') + '</b> · dados sensíveis de saúde e notas internas do dossiê não entram na devolutiva.</p>';
      b += '<div class="msg-preview"><textarea class="big msg autogrow" id="fechDevTxt" data-in="fechDevolutiva" rows="8"' + readonlyAttr + ' aria-label="Devolutiva à família do ' + U.esc(info.nome) + '">' + U.esc(devol) + '</textarea></div>';
      b += '<div class="row2"><button type="button" class="btn ghost" data-act="fechCopiar">' + U.icon('copy') + 'Copiar texto</button>' +
        (canEdit && !concl ? '<button type="button" class="btn ghost" data-act="fechResetDev" data-bim="' + U.esc(bim) + '">' + U.icon('reset') + 'Texto sugerido</button>' : '') + '</div>';
      b += '</section>';
    }

    if (canEdit && !concl) {
      b += '<div class="row2 fech-actions">' +
        '<button type="button" class="btn" data-act="fechSalvarRascunho" data-bim="' + U.esc(bim) + '">' + U.icon('edit') + 'Salvar rascunho</button>' +
        '<button type="button" class="btn primary" data-act="fechPublicar" data-bim="' + U.esc(bim) + '"' + (mostrarDev ? '' : ' disabled') + '>' + U.icon('check') + 'Publicar ' + U.esc(isFinal ? 'Fechamento Final' : info.curto) + '</button>' +
        '</div>' +
        (mostrarDev ? '' : '<p class="hint center">Gere e revise a devolutiva à família antes de publicar este bimestre.</p>');
    }

    b += renderListaCiencia(f, info, respsAl);
    return b;
  }

  E.fechamentoUI = {
    limpar: function () { devAberto = {}; bimSelecionado = {}; talEditId = {}; talAddOpen = {}; pdfGerando = {}; },
    bimestreAtivo: function (alunoId, role, respId) { return getBimAtivo(alunoId, role, respId); },
    selecionarBimestre: function (alunoId, role, bim) { setBimAtivo(alunoId, role, bim); },

    render: function (alunoId, opts) {
      opts = opts || {};
      var a = Q.aluno(alunoId);
      if (!a) return '<p class="empty">Aluno não encontrado.</p>';
      var respId = opts.ses && opts.ses.responsavel ? opts.ses.responsavel.id : null;
      var bim = opts.bimestre ? E.fechamento.normalizarBim(opts.bimestre) : getBimAtivo(a.id, opts.role, respId);
      var f = E.fechamento.get(a.id, bim);
      if (opts.role === 'responsavel') {
        return renderResponsavel(a, bim, f, opts);
      }
      return renderEditor(a, bim, f, opts);
    },

    handlers: function (getCtx) {
      function ctx() {
        var c = getCtx() || {};
        var ses = c.role === 'responsavel' && E.auth && E.auth.atual ? E.auth.atual() : null;
        var respId = ses && ses.responsavel ? ses.responsavel.id : null;
        c.bim = getBimAtivo(c.alunoId, c.role, respId);
        return c;
      }
      function coletarPayload() {
        var s = document.getElementById('fechSintTxt');
        var o = document.getElementById('fechObsTxt');
        var d = document.getElementById('fechDevTxt');
        var payload = {};
        if (s) payload.sintese = s.value;
        if (o) payload.observacoes = o.value;
        if (d) payload.devolutiva = d.value;
        return payload;
      }
      function coletarDossie() {
        var payload = {};
        var map = {
          resumo: 'fechDzResumo',
          funciona: 'fechDzFunciona',
          atencoes: 'fechDzAtencoes',
          pendencias: 'fechDzPendencias',
          saude: 'fechDzSaude'
        };
        Object.keys(map).forEach(function (k) {
          var el = document.getElementById(map[k]);
          if (el) payload[k] = el.value;
        });
        return payload;
      }
      return {
        on: {
          fechSelBim: function (el) {
            var c = ctx();
            var bim = el.getAttribute('data-bim');
            if (!c.alunoId || !bim) return;
            setBimAtivo(c.alunoId, c.role, bim);
            E.app.render({ keepScroll: true });
          },
          fechGerarDev: function () {
            var c = ctx();
            if (!c.alunoId) return;
            devAberto[chaveDev(c.alunoId, c.bim)] = true;
            var res = E.fechamento.salvarRascunho(c.alunoId, c.bim, coletarPayload(), { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.render({ keepScroll: true });
            setTimeout(function () {
              var d = document.getElementById('fechDevTxt');
              if (d) d.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }, 30);
          },
          fechResetSint: function () {
            var c = ctx();
            var res = E.fechamento.resetCampo(c.alunoId, c.bim, 'sintese', { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.render({ keepScroll: true });
          },
          fechResetDev: function () {
            var c = ctx();
            var res = E.fechamento.resetCampo(c.alunoId, c.bim, 'devolutiva', { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.render({ keepScroll: true });
          },
          fechCopiar: function () {
            var t = document.getElementById('fechDevTxt');
            if (!t) return;
            var ok = function () { E.app.toast(U.icon('copy') + ' Texto copiado.'); };
            try {
              if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(t.value).then(ok, ok);
              else { t.select(); document.execCommand('copy'); ok(); }
            } catch (e) { ok(); }
          },
          fechSalvarRascunho: function () {
            var c = ctx();
            var info = E.fechamento.periodoInfo(c.bim);
            var res = E.fechamento.salvarRascunho(c.alunoId, c.bim, coletarPayload(), { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.toast(U.icon('check') + ' Rascunho do ' + info.nome + ' salvo.');
            E.app.render({ keepScroll: true });
          },
          fechPublicar: function () {
            var c = ctx();
            var info = E.fechamento.periodoInfo(c.bim);
            var res = E.fechamento.publicar(c.alunoId, c.bim, coletarPayload(), { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var al = Q.aluno(c.alunoId);
            E.app.toast(U.icon('check') + ' ' + info.nome + ' de ' + U.primeiro(al.nome) + ' publicado para a família.');
            E.app.render({ keepScroll: true });
          },
          fechReabrir: function () {
            var c = ctx();
            var info = E.fechamento.periodoInfo(c.bim);
            var res = E.fechamento.reabrir(c.alunoId, c.bim, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.toast(U.icon('edit') + ' ' + info.nome + ' reaberto para edição.');
            E.app.render({ keepScroll: true });
          },
          fechConfirmarCiencia: function (el) {
            var c = ctx();
            var bim = (el && el.getAttribute('data-bim')) || c.bim;
            var info = E.fechamento.periodoInfo(bim);
            var res = E.fechamento.confirmarCiencia(c.alunoId, bim);
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var ses = E.auth.atual();
            E.app.toast(U.icon('check') + ' Ciente do ' + info.nome + ' registrado em nome de ' + ses.responsavel.nome + ' (' + ses.vinculo.parentesco + ').');
            E.app.render({ keepScroll: true });
          },
          fechExportarPdf: function () {
            var c = ctx();
            if (!c.alunoId || pdfGerando[c.alunoId]) return;
            if (!E.pdfExport) {
              E.app.toast(U.icon('alert') + ' Exportador PDF indisponível.');
              return;
            }
            pdfGerando[c.alunoId] = true;
            E.app.render({ keepScroll: true });
            setTimeout(function () {
              var res;
              try {
                res = E.pdfExport.gerar(c.alunoId, { role: c.role, actorName: c.actorName });
              } catch (err) {
                res = { ok: false, erro: 'Não foi possível gerar o PDF (' + (err && err.message ? err.message : 'erro inesperado') + ').' };
              }
              pdfGerando[c.alunoId] = false;
              E.app.render({ keepScroll: true });
              if (!res || !res.ok) {
                E.app.toast(U.icon('alert') + ' ' + (res && res.erro ? res.erro : 'Falha ao gerar o PDF.'));
              } else {
                E.app.toast(U.icon('check') + ' PDF gerado: ' + res.filename + ' (' + res.pages + (res.pages === 1 ? ' página' : ' páginas') + ').');
              }
            }, 90);
          },

          /* Handlers de Dossiê de Transição (unificado ao Fechamento Final) */
          fechSalvarDossie: function () {
            var c = ctx();
            var res = E.fechamento.salvarDossie(c.alunoId, coletarDossie(), { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.toast(U.icon('check') + ' Rascunho do Dossiê de Transição salvo.');
            E.app.render({ keepScroll: true });
          },
          fechConsolidarDossie: function () {
            var c = ctx();
            var res = E.fechamento.consolidarDossie(c.alunoId, coletarDossie(), { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var al = Q.aluno(c.alunoId);
            E.app.toast(U.icon('check') + ' Dossiê de ' + U.primeiro(al.nome) + ' consolidado e pronto para recebimento.');
            E.app.render({ keepScroll: true });
          },
          fechReceberDossie: function () {
            var c = ctx();
            var res = E.fechamento.receberDossie(c.alunoId, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var al = Q.aluno(c.alunoId);
            E.app.toast(U.icon('check') + ' Recebimento do dossiê de ' + U.primeiro(al.nome) + ' confirmado.');
            E.app.render({ keepScroll: true });
          },
          fechReabrirDossie: function () {
            var c = ctx();
            var res = E.fechamento.reabrirDossie(c.alunoId, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.toast(U.icon('edit') + ' Dossiê reaberto para edição.');
            E.app.render({ keepScroll: true });
          },

          /* Handlers de Insights de Talentos */
          talToggle: function (el) {
            var c = ctx();
            var id = el.getAttribute('data-id');
            var res = E.talentos.alternarValidado(c.alunoId, id, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.render({ keepScroll: true });
          },
          talAbrirEdicao: function (el) {
            var c = ctx();
            talEditId[c.alunoId] = el.getAttribute('data-id');
            talAddOpen[c.alunoId] = false;
            E.app.render({ keepScroll: true });
          },
          talCancelarEdicao: function () {
            var c = ctx();
            talEditId[c.alunoId] = null;
            E.app.render({ keepScroll: true });
          },
          talSalvarEdicao: function (el) {
            var c = ctx();
            var id = el.getAttribute('data-id');
            var tit = document.getElementById('talEdTit');
            var cat = document.getElementById('talEdCat');
            var just = document.getElementById('talEdJust');
            var res = E.talentos.editar(c.alunoId, id, {
              titulo: tit ? tit.value : '',
              categoria: cat ? cat.value : '',
              justificativa: just ? just.value : ''
            }, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            talEditId[c.alunoId] = null;
            E.app.toast(U.icon('check') + ' Insight atualizado.');
            E.app.render({ keepScroll: true });
          },
          talRemover: function (el) {
            var c = ctx();
            var id = el.getAttribute('data-id');
            var res = E.talentos.remover(c.alunoId, id, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            if (talEditId[c.alunoId] === id) talEditId[c.alunoId] = null;
            E.app.toast(U.icon('check') + ' Insight removido do dossiê.');
            E.app.render({ keepScroll: true });
          },
          talAbrirAdd: function () {
            var c = ctx();
            talAddOpen[c.alunoId] = true;
            talEditId[c.alunoId] = null;
            E.app.render({ keepScroll: true });
          },
          talCancelarAdd: function () {
            var c = ctx();
            talAddOpen[c.alunoId] = false;
            E.app.render({ keepScroll: true });
          },
          talConfirmarAdd: function () {
            var c = ctx();
            var tit = document.getElementById('talNewTit');
            var cat = document.getElementById('talNewCat');
            var just = document.getElementById('talNewJust');
            var res = E.talentos.adicionar(c.alunoId, {
              titulo: tit ? tit.value : '',
              categoria: cat ? cat.value : 'Observação Docente',
              justificativa: just ? just.value : ''
            }, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            talAddOpen[c.alunoId] = false;
            E.app.toast(U.icon('spark') + ' Talento adicionado ao dossiê.');
            E.app.render({ keepScroll: true });
          },
          talReanalisar: function () {
            var c = ctx();
            var res = E.talentos.reanalisar(c.alunoId, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            talEditId[c.alunoId] = null;
            E.app.toast(U.icon('spark') + ' Insights reanalisados a partir dos dados atualizados do aluno.');
            E.app.render({ keepScroll: true });
          }
        },
        input: {
          fechSintese: function (el) {
            var c = ctx();
            if (c.role !== 'professora' && c.role !== 'gestao') return;
            E.fechamento.salvarRascunho(c.alunoId, c.bim, { sintese: el.value }, { role: c.role, nome: c.actorName });
          },
          fechObservacoes: function (el) {
            var c = ctx();
            if (c.role !== 'professora' && c.role !== 'gestao') return;
            E.fechamento.salvarRascunho(c.alunoId, c.bim, { observacoes: el.value }, { role: c.role, nome: c.actorName });
          },
          fechDevolutiva: function (el) {
            var c = ctx();
            if (c.role !== 'professora' && c.role !== 'gestao') return;
            E.fechamento.salvarRascunho(c.alunoId, c.bim, { devolutiva: el.value }, { role: c.role, nome: c.actorName });
          },
          fechDz: function (el) {
            var c = ctx();
            if (c.role !== 'professora' && c.role !== 'gestao') return;
            var k = el.getAttribute('data-k');
            if (!k) return;
            var p = {}; p[k] = el.value;
            E.fechamento.salvarDossie(c.alunoId, p, { role: c.role, nome: c.actorName });
          }
        }
      };
    }
  };
})();
