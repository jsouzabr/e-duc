/* e-DUC · Componente reutilizável de Fechamento (aninhado ao Perfil do Aluno + RBAC por perfil) */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, ui = E.ui, S = E.SEED;

  var devAberto = {};

  function renderListaCiencia(f, respsAl) {
    var ciencia = f.ciencia_por || [];
    var h = '<section class="card fech-audit"><div class="card-h"><h3>' + U.icon('shield') + 'Ciência dos responsáveis</h3>' +
      '<span class="muted sm">' + ciencia.length + ' de ' + Math.max(respsAl.length, ciencia.length) + '</span></div>';
    if (!ciencia.length) {
      h += '<p class="muted sm">' + (f.status === 'concluido'
        ? 'Publicado para a família — aguardando confirmação de leitura de um responsável.'
        : 'Após publicar o fechamento, as confirmações de leitura dos responsáveis aparecerão aqui com nome, vínculo e ID.') + '</p>';
    } else {
      h += '<ul class="resp-audit-list">' + ciencia.map(function (c) {
        return '<li><b>' + U.esc(c.nome) + '</b> <span class="mini-chip">' + U.esc(c.parentesco) + '</span>' +
          '<small>' + U.icon('check', 'ic-xs') + ' Confirmado em ' + U.dataCurta(c.quando) + ' às ' + c.quando.slice(11, 16) +
          ' · <code class="sig-id">' + U.esc(c.responsavel_id) + '</code></small></li>';
      }).join('') + '</ul>';
    }
    h += '</section>';
    return h;
  }

  /* Renderização para Responsável (Sessão Aluno) — estritamente SOMENTE LEITURA + confirmação auditada */
  function renderResponsavel(a, f, opts) {
    var ses = opts.ses;
    var resp = ses.responsavel, vinc = ses.vinculo;
    var t = S.escola.trimestre;
    var pa = a.turma === '4B' ? Q.resumoPresencaAluno(a.id) : null;
    var pctFreq = pa && pa.dias ? Math.round(pa.taxa * 100) + '%' : '—';
    var ciencia = f.ciencia_por || [];
    var jaConfirmei = ciencia.some(function (c) { return c.responsavel_id === resp.id; });
    var minhaCiencia = ciencia.filter(function (c) { return c.responsavel_id === resp.id; })[0];
    var turma = Q.turma(a.turma);
    var prof = turma ? Q.prof(turma.prof) : { nome: 'Professora' };

    var b = '';
    b += '<section class="card fech-head-card">' +
      '<div class="card-h"><h3>' + U.icon('clip') + 'Fechamento · ' + U.esc(t.nome) + '</h3>' + ui.status(f.status) + '</div>' +
      '<p class="muted sm">Período de ' + U.dataCurta(t.ini) + ' a ' + U.dataCurta(t.fim) + ' · ' + U.esc(turma ? turma.nome : a.turma) + ' · ' + U.esc(prof.nome) + '</p>' +
      '<div class="fech-kpis">' +
      '<div><small>Frequência registrada</small><b>' + pctFreq + '</b></div>' +
      '<div><small>Situação do relatório</small><b>' + (f.status === 'concluido' ? 'Publicado' : 'Em elaboração') + '</b></div>' +
      '<div><small>Ciência da família</small><b>' + (ciencia.length ? U.plural(ciencia.length, 'confirmação', 'confirmações') : 'Pendente') + '</b></div>' +
      '</div></section>';

    if (f.status !== 'concluido') {
      b += '<section class="card fech-pending">' +
        '<div class="fp-ic">' + U.icon('clock') + '</div>' +
        '<div><h3>Fechamento em preparação</h3>' +
        '<p class="muted sm">A professora está revisando a síntese e a devolutiva do ' + U.esc(t.nome) + ' de <b>' + U.esc(a.nome) + '</b> (prazo: 18/12/2026). Assim que for publicado, o resumo consolidado ficará disponível aqui para leitura e confirmação de ciência.</p>' +
        '</div></section>';
      return b;
    }

    var textoDev = f.devolutiva || E.sintese.devolutiva(a.id);
    b += '<section class="card dev">' +
      '<div class="card-h"><h3>' + U.icon('home') + 'Devolutiva consolidada à família</h3><span class="mini-chip">Somente leitura</span></div>' +
      '<p class="src">Publicado por <b>' + U.esc(f.publicado_por || prof.nome) + '</b> em ' + U.dataBR(f.data || S.HOJE) + '. Dados sensíveis de saúde nunca são expostos em relatórios (LGPD, art. 11).</p>' +
      '<div class="dev-read-box">' + U.esc(textoDev).replace(/\n/g, '<br>') + '</div>' +
      '</section>';

    // Bloco de confirmação de ciência / leitura auditada
    b += '<section class="card fech-ciencia">';
    if (!jaConfirmei) {
      b += '<div class="card-h"><h3>' + U.icon('shield') + 'Confirmação de ciência</h3><span class="status s-rev">Aguardando você</span></div>' +
        '<p class="muted sm">Confirme que você leu o fechamento do ' + U.esc(t.nome) + ' de ' + U.esc(a.nome) + '. O registro grava seu nome, vínculo e ID para auditoria da escola.</p>' +
        '<div class="sig-preview">' + U.icon('shield', 'ic-xs') + '<span>Registro auditado: <b>' + U.esc(resp.nome) + ' — ' + U.esc(vinc.parentesco) + ' de ' + U.esc(a.nome) + '</b> <code class="sig-id">' + U.esc(resp.id) + '</code></span></div>' +
        '<button type="button" class="btn primary block" data-act="fechConfirmarCiencia">' + U.icon('check') + 'Confirmar ciência e leitura como ' + U.esc(U.primeiro(resp.nome)) + '</button>';
    } else {
      b += '<div class="banner ok" style="margin-bottom:8px">' + U.icon('check') +
        '<span><b>Ciência confirmada por você</b> (' + U.esc(resp.nome) + ' · ' + U.esc(vinc.parentesco) + ') em ' +
        U.dataCurta(minhaCiencia.quando) + ' às ' + minhaCiencia.quando.slice(11, 16) + '.</span></div>';
    }
    if (ciencia.length) {
      b += '<div class="read-list">Confirmado por: ' + ciencia.map(function (c) {
        return '<span><b>' + U.esc(c.nome) + '</b> (' + U.esc(c.parentesco) + ' · <code class="sig-id">' + U.esc(c.responsavel_id) + '</code> · ' + U.dataCurta(c.quando) + ' ' + c.quando.slice(11, 16) + ')</span>';
      }).join(' · ') + '</div>';
    }
    b += '</section>';

    return b;
  }

  /* Renderização para Professora e Gestão — permissão completa de criação, edição e publicação */
  function renderEditor(a, f, opts) {
    var canEdit = opts.canEdit !== false;
    var p = E.sintese.regsPeriodo(a.id);
    var t = S.escola.trimestre;
    var sintese = f.sintese || E.sintese.sugerir(a.id);
    var devol = f.devolutiva || E.sintese.devolutiva(a.id);
    var concl = f.status === 'concluido';
    var mostrarDev = devAberto[a.id] || !!f.devolutiva || concl;
    var profs = {}; p.usados.forEach(function (r) { profs[r.autora] = 1; });
    var pa = a.turma === '4B' ? Q.resumoPresencaAluno(a.id) : null;
    var respsAl = Q.responsaveisDoAluno(a.id);

    var b = '';
    b += '<section class="card fech-head-card">' +
      '<div class="card-h"><h3>' + U.icon('clip') + 'Fechamento · ' + U.esc(t.nome) + '</h3>' + ui.status(f.status) + '</div>' +
      '<p class="muted sm">Vinculado automaticamente a <b>' + U.esc(a.nome) + '</b> · prazo 18/12/2026' +
      (opts.role === 'gestao' ? ' · edição habilitada para Gestão' : (canEdit ? ' · edição habilitada para Professora regente' : ' · somente leitura (passagem 2027)')) + '</p>' +
      '<div class="fech-kpis">' +
      '<div><small>Registros no período</small><b>' + p.usados.length + '</b></div>' +
      '<div><small>Frequência</small><b>' + (pa && pa.dias ? Math.round(pa.taxa * 100) + '%' : '—') + '</b></div>' +
      '<div><small>Ciência da família</small><b>' + (f.ciencia_por ? f.ciencia_por.length : 0) + '/' + Math.max(respsAl.length, 1) + '</b></div>' +
      '</div></section>';

    if (concl) {
      b += '<div class="banner ok">' + U.icon('check') + '<span>Fechamento publicado em ' + U.dataBR(f.data || S.HOJE) +
        (f.publicado_por ? ' por <b>' + U.esc(f.publicado_por) + '</b>' : '') + '. Visível na sessão Aluno para os responsáveis.</span>' +
        (canEdit ? '<button type="button" class="link sm" data-act="fechReabrir">Reabrir para edição</button>' : '') + '</div>';
    }

    var readonlyAttr = (concl || !canEdit) ? ' readonly' : '';

    b += '<section class="card sint"><div class="card-h"><h3>' + U.icon('spark') + 'Síntese pedagógica do período</h3>' + (f.sintese ? '<span class="tag-edit">editada</span>' : '') + '</div>';
    b += '<p class="src">Montada a partir de <b>' + U.plural(p.usados.length, 'registro', 'registros') + '</b> do trimestre' + (p.usados.length ? ' (' + E.sintese.contagem(p.usados) + ')' : '') + ', de ' + U.plural(Object.keys(profs).length, 'professora', 'professoras') + '.' +
      (p.saude.length ? ' ' + U.plural(p.saude.length, 'registro de saúde não entra', 'registros de saúde não entram') + ' na síntese.' : '') + '</p>';
    b += '<textarea class="big autogrow" id="fechSintTxt" data-in="fechSintese" rows="10"' + readonlyAttr + ' aria-label="Síntese do período (editável)">' + U.esc(sintese) + '</textarea>';
    if (canEdit && !concl) {
      b += '<p class="warn-line">' + U.icon('edit', 'ic-xs') + 'Sugestão automática: revise e edite antes de publicar. A responsabilidade pelo texto final é da equipe pedagógica.</p>';
    }
    b += '<details class="used"><summary>Ver os ' + p.usados.length + ' registros usados</summary><div class="used-list">' + p.usados.map(function (r) { return ui.regCard(r); }).join('') + '</div></details>';
    if (canEdit && !concl && f.sintese) {
      b += '<button type="button" class="link sm" data-act="fechResetSint">Voltar ao texto sugerido</button>';
    }
    b += '</section>';

    if (!mostrarDev) {
      if (canEdit) {
        b += '<button type="button" class="btn primary block" data-act="fechGerarDev">' + U.icon('send') + 'Gerar devolutiva à família</button>';
      }
    } else {
      b += '<section class="card dev"><div class="card-h"><h3>' + U.icon('home') + 'Devolutiva à família</h3>' + (f.devolutiva ? '<span class="tag-edit">editada</span>' : '') + '</div>';
      b += '<p class="src">Destinatários: <b>' + (respsAl.length ? respsAl.map(function (x) { return U.esc(x.responsavel.nome) + ' (' + U.esc(x.vinculo.parentesco) + ')'; }).join(', ') : U.esc(a.resp) + ' (' + U.esc(a.respRel) + ')') + '</b> · dados sensíveis de saúde não entram automaticamente.</p>';
      b += '<div class="msg-preview"><textarea class="big msg autogrow" id="fechDevTxt" data-in="fechDevolutiva" rows="12"' + readonlyAttr + ' aria-label="Texto da devolutiva (editável)">' + U.esc(devol) + '</textarea></div>';
      b += '<div class="row2"><button type="button" class="btn ghost" data-act="fechCopiar">' + U.icon('copy') + 'Copiar texto</button>' +
        (canEdit && !concl ? '<button type="button" class="btn ghost" data-act="fechResetDev">' + U.icon('reset') + 'Texto sugerido</button>' : '') + '</div>';
      b += '</section>';
    }

    if (canEdit && !concl) {
      b += '<div class="row2 fech-actions">' +
        '<button type="button" class="btn" data-act="fechSalvarRascunho">' + U.icon('edit') + 'Salvar rascunho</button>' +
        '<button type="button" class="btn primary" data-act="fechPublicar"' + (mostrarDev ? '' : ' disabled') + '>' + U.icon('check') + 'Publicar fechamento</button>' +
        '</div>' +
        (mostrarDev ? '' : '<p class="hint center">Gere e revise a devolutiva à família antes de publicar.</p>');
    }

    b += renderListaCiencia(f, respsAl);
    return b;
  }

  E.fechamentoUI = {
    limpar: function () { devAberto = {}; },

    render: function (alunoId, opts) {
      opts = opts || {};
      var a = Q.aluno(alunoId);
      if (!a) return '<p class="empty">Aluno não encontrado.</p>';
      var f = E.fechamento.get(a.id);
      if (opts.role === 'responsavel') {
        return renderResponsavel(a, f, opts);
      }
      return renderEditor(a, f, opts);
    },

    /* Handlers compartilhados (vinculados ao alunoId e actor retornados por getCtx) */
    handlers: function (getCtx) {
      function ctx() { return getCtx() || {}; }
      return {
        on: {
          fechGerarDev: function () {
            var c = ctx();
            if (!c.alunoId) return;
            devAberto[c.alunoId] = true;
            var res = E.fechamento.salvarRascunho(c.alunoId, {}, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.render({ keepScroll: true });
            setTimeout(function () {
              var d = document.getElementById('fechDevTxt');
              if (d) d.scrollIntoView({ block: 'center', behavior: 'smooth' });
            }, 30);
          },
          fechResetSint: function () {
            var c = ctx();
            var res = E.fechamento.resetCampo(c.alunoId, 'sintese', { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.render({ keepScroll: true });
          },
          fechResetDev: function () {
            var c = ctx();
            var res = E.fechamento.resetCampo(c.alunoId, 'devolutiva', { role: c.role, nome: c.actorName });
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
            var s = document.getElementById('fechSintTxt'), d = document.getElementById('fechDevTxt');
            var payload = {};
            if (s) payload.sintese = s.value;
            if (d) payload.devolutiva = d.value;
            var res = E.fechamento.salvarRascunho(c.alunoId, payload, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.toast(U.icon('check') + ' Rascunho do fechamento salvo.');
            E.app.render({ keepScroll: true });
          },
          fechPublicar: function () {
            var c = ctx();
            var s = document.getElementById('fechSintTxt'), d = document.getElementById('fechDevTxt');
            var payload = {};
            if (s) payload.sintese = s.value;
            if (d) payload.devolutiva = d.value;
            var res = E.fechamento.publicar(c.alunoId, payload, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var al = Q.aluno(c.alunoId);
            E.app.toast(U.icon('check') + ' Fechamento de ' + U.primeiro(al.nome) + ' publicado para a família.');
            E.app.render({ keepScroll: true });
          },
          fechReabrir: function () {
            var c = ctx();
            var res = E.fechamento.reabrir(c.alunoId, { role: c.role, nome: c.actorName });
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            E.app.toast(U.icon('edit') + ' Fechamento reaberto para edição.');
            E.app.render({ keepScroll: true });
          },
          fechConfirmarCiencia: function () {
            var c = ctx();
            var res = E.fechamento.confirmarCiencia(c.alunoId);
            if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
            var ses = E.auth.atual();
            E.app.toast(U.icon('check') + ' Ciência registrada em nome de ' + ses.responsavel.nome + ' (' + ses.vinculo.parentesco + ').');
            E.app.render({ keepScroll: true });
          }
        },
        input: {
          fechSintese: function (el) {
            var c = ctx();
            if (c.role !== 'professora' && c.role !== 'gestao') return;
            E.fechamento.salvarRascunho(c.alunoId, { sintese: el.value }, { role: c.role, nome: c.actorName });
          },
          fechDevolutiva: function (el) {
            var c = ctx();
            if (c.role !== 'professora' && c.role !== 'gestao') return;
            E.fechamento.salvarRascunho(c.alunoId, { devolutiva: el.value }, { role: c.role, nome: c.actorName });
          }
        }
      };
    }
  };
})();
