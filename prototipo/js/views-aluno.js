/* e-DUC · telas do perfil Aluno (acesso exclusivo via Responsáveis Legais) */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, ui = E.ui, S = E.SEED;
  var V = E.views = E.views || {};

  var portalUI = {
    email: '',
    pin: '1234',
    erroLogin: '',
    chatFiltro: 'todos',
    compTipo: 'mensagem',
    compData: S.HOJE,
    compTexto: '',
    homeTexto: ''
  };

  E.portal = {
    limpar: function () {
      portalUI = { email: '', pin: '1234', erroLogin: '', chatFiltro: 'todos', compTipo: 'mensagem', compData: S.HOJE, compTexto: '', homeTexto: '' };
    }
  };

  function exigirSessao() {
    var ses = E.auth.atual();
    if (!ses) return null;
    return ses;
  }

  /* Cabeçalho de identidade ativa: Aluno selecionado + Responsável logado + alternador multi-filhos */
  function portalBanner(ses) {
    var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;
    var turma = Q.turma(al.turma);
    var prof = turma ? Q.prof(turma.prof) : { nome: '—' };
    var outros = Q.responsaveisDoAluno(al.id).filter(function (x) { return x.responsavel.id !== resp.id; });

    var h = '<section class="card portal-id">';
    h += '<div class="pid-top">' +
      U.avatar(al, 'lg') +
      '<div class="pid-al"><span class="kicker">Aluno selecionado</span><h2>' + U.esc(al.nome) + '</h2><p>' + U.esc(turma ? turma.nome : al.turma) + ' · ' + U.esc(prof.nome) + '</p></div>' +
      '</div>';

    h += '<div class="pid-resp">' +
      '<div class="pid-resp-info">' + U.icon('shield', 'ic-xs') +
      '<div><small>Responsável logado na sessão</small><b>' + U.esc(resp.nome) + ' · ' + U.esc(vinc.parentesco) + '</b><span class="pid-code">ID: ' + U.esc(resp.id) + '</span></div></div>' +
      '<button type="button" class="btn ghost sm" data-act="portalTrocarResp">' + U.icon('logout', 'ic-xs') + 'Trocar</button>' +
      '</div>';

    if (ses.alunosVinculados.length > 1) {
      h += '<div class="pid-switch"><small>Alternar aluno vinculado (mantém ' + U.esc(U.primeiro(resp.nome)) + ' logada):</small><div class="chips wrap">';
      ses.alunosVinculados.forEach(function (x) {
        var on = x.aluno.id === al.id;
        var t = Q.turma(x.aluno.turma);
        h += '<button type="button" class="fchip' + (on ? ' on' : '') + '" data-act="portalSelAluno" data-id="' + x.aluno.id + '" aria-pressed="' + on + '">' +
          U.esc(U.primeiro(x.aluno.nome)) + ' · ' + U.esc(t ? t.nome : x.aluno.turma) + ' (' + U.esc(x.vinculo.parentesco) + ')</button>';
      });
      h += '</div></div>';
    }

    if (outros.length) {
      h += '<div class="pid-outros">' + U.icon('users', 'ic-xs') + '<span>Outros responsáveis de ' + U.esc(U.primeiro(al.nome)) + ': ' +
        outros.map(function (o) { return '<b>' + U.esc(o.responsavel.nome) + '</b> (' + U.esc(o.vinculo.parentesco) + ')'; }).join(', ') + '.</span></div>';
    }
    h += '</section>';
    return h;
  }
  E.portal.banner = portalBanner;

  /* Renderização de um item de chat / comunicado com assinatura automática e confirmação de leitura */
  function renderInteracao(item, ses) {
    var al = ses.aluno, resp = ses.responsavel;
    var daFamilia = item.origem === 'responsavel';
    var minha = daFamilia && item.responsavel_id === resp.id;
    var lidoPorMim = (item.lido_por || []).some(function (l) { return l.responsavel_id === resp.id; });
    var tipoLbl = item.tipo === 'comunicado' ? 'Comunicado da escola' : (item.tipo === 'justificativa' ? 'Justificativa de falta' : (daFamilia ? 'Mensagem da família' : 'Mensagem da professora'));

    var h = '<article class="chat-item ' + (daFamilia ? 'from-fam' : 'from-esc') + (minha ? ' mine' : '') + (item.tipo === 'justificativa' ? ' is-just' : '') + '">';
    h += '<div class="chat-meta"><span class="chat-type">' + U.esc(tipoLbl) + '</span><time>' + U.dataCurta(item.data) + (item.hora ? ' · ' + item.hora : '') + '</time></div>';
    if (item.titulo) h += '<h4 class="chat-title">' + U.esc(item.titulo) + '</h4>';
    h += '<p class="chat-txt">' + U.esc(item.texto) + '</p>';

    if (daFamilia) {
      h += '<div class="chat-sig">' + U.icon('shield', 'ic-xs') + '<span>Enviado por: <b>' + U.esc(item.responsavel_nome) + '</b> — ' + U.esc(item.parentesco) + ' de ' + U.esc(al.nome) + ' <code class="sig-id">' + U.esc(item.responsavel_id) + '</code></span></div>';
    } else {
      h += '<div class="chat-sig esc">' + U.icon('user', 'ic-xs') + '<span>' + U.esc(item.autora_nome || 'Escola') + '</span></div>';
      if (item.tipo === 'comunicado') {
        h += '<div class="chat-read">';
        if (!lidoPorMim) {
          h += '<button type="button" class="btn sm primary" data-act="confirmarLeitura" data-id="' + item.id + '">' + U.icon('check', 'ic-xs') + 'Confirmar leitura como ' + U.esc(U.primeiro(resp.nome)) + '</button>';
        } else {
          h += '<span class="read-ok">' + U.icon('check', 'ic-xs') + 'Leitura confirmada por você</span>';
        }
        if (item.lido_por && item.lido_por.length) {
          h += '<div class="read-list">Visto por: ' + item.lido_por.map(function (l) {
            return '<span><b>' + U.esc(l.nome) + '</b> (' + U.esc(l.parentesco) + ' · ' + U.dataCurta(l.quando) + ' ' + l.quando.slice(11, 16) + ')</span>';
          }).join(' · ') + '</div>';
        }
        h += '</div>';
      }
    }
    h += '</article>';
    return h;
  }

  /* ================= 1. Login do Responsável ================= */
  V.portalLogin = {
    perfil: 'aluno', tab: 'inicio', semTabbar: true,
    render: function () {
      var resps = Q.responsaveis();
      var b = '';
      b += '<section class="card portal-hero">' +
        '<div class="ph-ic">' + U.icon('shield') + '</div>' +
        '<div><h2>Acesso dos Responsáveis</h2><p>Cada responsável legal entra com seu próprio login. Todas as interações ficam registradas com nome, vínculo e ID para auditoria.</p></div></section>';

      if (portalUI.erroLogin) {
        b += '<div class="banner sens">' + U.icon('alert') + '<span>' + U.esc(portalUI.erroLogin) + '</span></div>';
      }

      b += '<section class="card"><div class="card-h"><h3>Entrar com e-mail e PIN</h3></div>' +
        '<label class="lbl" for="plEmail">E-mail ou ID do responsável</label>' +
        '<input id="plEmail" class="inp" type="text" data-in="plEmail" placeholder="Ex.: claudia.ferreira@familia.horizontes.edu.br" value="' + U.esc(portalUI.email) + '">' +
        '<label class="lbl" for="plPin">PIN de acesso <span class="muted">(demo: 1234)</span></label>' +
        '<input id="plPin" class="inp" type="password" inputmode="numeric" maxlength="8" data-in="plPin" value="' + U.esc(portalUI.pin) + '">' +
        '<button type="button" class="btn primary block" data-act="portalEntrarForm">' + U.icon('check') + 'Entrar na sessão Aluno</button></section>';

      b += '<div class="row-between"><h3 class="sec-title">Acesso rápido (demonstração N:N)</h3><span class="muted sm">' + resps.length + ' perfis</span></div>';
      b += '<p class="lead sm">Teste <b>múltiplos alunos por responsável</b> (Cláudia → Lucas e Mariana) ou <b>múltiplos responsáveis pelo mesmo aluno</b> (Lucas → Cláudia, Ricardo e Sônia).</p>';
      b += '<ul class="resp-list">';
      resps.forEach(function (r) {
        var alList = Q.alunosDoResponsavel(r.id);
        var multi = alList.length > 1;
        b += '<li><button type="button" class="resp-card' + (multi ? ' is-multi' : '') + '" data-act="portalEntrarRapido" data-id="' + r.id + '">' +
          '<div class="rc-head">' + U.avatar(r, 'sm') + '<div class="rc-txt"><b>' + U.esc(r.nome) + '</b><small>' + U.esc(r.email) + ' · <code>' + U.esc(r.id) + '</code></small></div>' +
          (multi ? '<span class="status s-ok">' + alList.length + ' alunos</span>' : U.icon('chev', 'chev')) + '</div>' +
          '<div class="chips wrap rc-links">' + alList.map(function (x) {
            var t = Q.turma(x.aluno.turma);
            return '<span class="mini-chip">' + U.esc(x.vinculo.parentesco) + ' · <b>' + U.esc(x.aluno.nome) + '</b> (' + U.esc(t ? t.nome : x.aluno.turma) + ')</span>';
          }).join('') + '</div></button></li>';
      });
      b += '</ul>';

      return {
        titulo: 'Sessão Aluno', sub: 'Acesso exclusivo para responsáveis', body: b,
        explain: {
          passo: 'Agir',
          hip: ['RBAC + Auditoria', 'o relacionamento N:N separa a identidade do responsável da ficha do aluno.'],
          titulo: 'Login individual por responsável',
          texto: 'Não existe senha compartilhada da família: <b>Mãe, Pai e Avó</b> possuem perfis próprios (<code>resp_claudia</code>, <code>resp_ricardo</code>, <code>resp_sonia</code>). Se um responsável tiver mais de um aluno vinculado (como <b>Cláudia Ferreira</b>), alterna entre eles sem perder sua identidade na sessão.'
        }
      };
    },
    on: {
      portalEntrarForm: function () {
        var res = E.auth.login(portalUI.email, portalUI.pin);
        if (!res.ok) { portalUI.erroLogin = res.erro; E.app.render({ keepScroll: true }); return; }
        portalUI.erroLogin = '';
        E.app.toast(U.icon('shield') + ' Conectado como ' + res.sessao.responsavel.nome + '.');
        E.app.go('#/portal');
      },
      portalEntrarRapido: function (el) {
        var id = el.getAttribute('data-id');
        var res = E.auth.login(id, '1234');
        if (!res.ok) { portalUI.erroLogin = res.erro; E.app.render(); return; }
        portalUI.erroLogin = '';
        E.app.toast(U.icon('shield') + ' Conectado como ' + res.sessao.responsavel.nome + ' (' + res.sessao.vinculo.parentesco + ').');
        E.app.go('#/portal');
      }
    },
    input: {
      plEmail: function (el) { portalUI.email = el.value; portalUI.erroLogin = ''; },
      plPin: function (el) { portalUI.pin = el.value; portalUI.erroLogin = ''; }
    }
  };

  /* ================= 2. Início da Sessão Aluno ================= */
  V.portalHome = {
    perfil: 'aluno', tab: 'inicio',
    render: function () {
      var ses = exigirSessao();
      if (!ses) return V.portalLogin.render();
      var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;
      var ints = Q.interacoesAluno(al.id);
      var naoLidos = Q.naoLidosComunicados(al.id, resp.id);
      var pa = al.turma === '4B' ? Q.resumoPresencaAluno(al.id) : null;

      var b = portalBanner(ses);

      // Resumo rápido do aluno
      b += '<div class="stat-row portal-stats">' +
        '<div><b>' + ints.length + '</b><span>interações</span></div>' +
        '<div><b class="' + (naoLidos ? 't-att-txt' : '') + '">' + naoLidos + '</b><span>avisos novos</span></div>' +
        '<div><b>' + (pa && pa.dias ? Math.round(pa.taxa * 100) + '%' : '—') + '</b><span>frequência</span></div>' +
        '</div>';

      // Alerta de comunicados não lidos
      if (naoLidos) {
        b += '<a class="pres-banner pend" href="#/portal/chat">' +
          '<span class="pb-ic">' + U.icon('msg') + '</span>' +
          '<span class="pb-txt"><small>Ação pendente</small><span><b>' + U.plural(naoLidos, 'comunicado aguardando leitura', 'comunicados aguardando leitura') + '</b></span></span>' +
          U.icon('chev', 'chev') + '</a>';
      }

      // Acesso rápido ao Mural / Feed do aluno
      var postsVis = Q.postsVisiveis({ role: 'responsavel', responsavel_id: resp.id, aluno_id: al.id });
      var privAl = postsVis.filter(function (p) { return p.visibility_scope === 'STUDENT_SPECIFIC'; }).length;
      b += '<a class="pres-banner ok mural-banner" href="#/portal/mural">' +
        '<span class="pb-ic">' + U.icon('feed') + '</span>' +
        '<span class="pb-txt"><small>Mural de postagens (fotos, vídeos e docs)</small><span><b>' + U.plural(postsVis.length, 'postagem visível', 'postagens visíveis') + '</b>' + (privAl ? ' · ' + U.plural(privAl, 'privada de ' + U.primeiro(al.nome), 'privadas de ' + U.primeiro(al.nome)) : '') + '</span></span>' +
        U.icon('chev', 'chev') + '</a>';

      // Acesso rápido ao Boletim Escolar (BNCC Fundamental I)
      var bolResumo = E.notas.boletimAluno(al.id);
      b += '<a class="pres-banner ' + (bolResumo.disciplinasAbaixo ? 'pend' : 'ok') + '" href="#/portal/notas">' +
        '<span class="pb-ic">' + U.icon('grade') + '</span>' +
        '<span class="pb-txt"><small>Notas e Boletim · Ensino Fundamental I</small><span><b>Média geral ' + E.notas.formatNota(bolResumo.mediaGeral) + '</b>' +
        (bolResumo.disciplinasAbaixo ? ' · ' + U.plural(bolResumo.disciplinasAbaixo, 'disciplina abaixo da média', 'disciplinas abaixo da média') : ' · todas as disciplinas na média') +
        '</span></span>' + U.icon('chev', 'chev') + '</a>';

      // Resumo de frequência (para 4º B)
      if (pa && pa.dias) {
        var faltasPend = pa.hist.filter(function (h) { return h.s === 'F'; });
        b += '<section class="card"><div class="card-h"><h3>' + U.icon('calendar') + 'Frequência na semana</h3><a class="link sm" href="#/portal/frequencia">Ver detalhes</a></div>' +
          '<div class="pres-hist">' + pa.hist.slice(0, 6).map(function (h) {
            return '<span class="ph-chip st-' + h.s + '"><span>' + U.dataCurta(h.data) + '</span><b>' + h.s + '</b></span>';
          }).join('') + '</div>';
        if (faltasPend.length) {
          b += '<button type="button" class="alert-line" data-act="irJustificar" data-d="' + faltasPend[0].data + '">' + U.icon('alert') +
            '<span><b>Falta em ' + U.dataCurta(faltasPend[0].data) + '</b> — enviar justificativa assinada</span>' + U.icon('chev') + '</button>';
        }
        b += '</section>';
      }

      // Chat / Comunicados recentes + envio rápido com assinatura automática
      b += '<section class="card"><div class="card-h"><h3>' + U.icon('msg') + 'Chat e comunicados</h3><a class="link sm" href="#/portal/chat">Ver tudo (' + ints.length + ')</a></div>';
      if (!ints.length) {
        b += '<p class="empty">Nenhuma interação registrada ainda.</p>';
      } else {
        b += '<div class="chat-feed">' + ints.slice(-3).map(function (it) { return renderInteracao(it, ses); }).join('') + '</div>';
      }
      b += '<div class="quick-compose">' +
        '<label class="lbl" for="homeMsg">Enviar mensagem rápida à escola</label>' +
        '<textarea id="homeMsg" class="inp-ta" rows="2" maxlength="320" data-in="homeMsg" placeholder="Escreva um recado ou dúvida para a professora...">' + U.esc(portalUI.homeTexto) + '</textarea>' +
        '<div class="sig-preview">' + U.icon('shield', 'ic-xs') + '<span>Assinatura automática: <b>Enviado por: ' + U.esc(ses.assinatura) + '</b></span></div>' +
        '<div class="row2"><button type="button" class="btn primary" data-act="enviarHome">' + U.icon('send') + 'Enviar</button><a class="btn ghost" href="#/portal/chat">' + U.icon('msg') + 'Abrir chat</a></div>' +
        '</div></section>';

      // Atalho do Fechamento por bimestre (vinculado ao aluno ativo)
      var fechTodos = E.fechamento.todos(al.id);
      var fechPubs = fechTodos.filter(function (x) { return x.fechamento.status === 'concluido'; });
      var fechPends = E.fechamento.pendentesCiencia(al.id, resp.id);
      b += '<a class="pres-banner ' + (fechPends.length ? 'pend' : (fechPubs.length ? 'ok' : 'mural-banner')) + '" href="#/portal/fechamento">' +
        '<span class="pb-ic">' + U.icon('clip') + '</span>' +
        '<span class="pb-txt"><small>Fechamento por bimestre · 2026</small><span>' +
        (fechPends.length
          ? '<b>' + U.plural(fechPends.length, 'bimestre aguardando ciência', 'bimestres aguardando ciência') + '</b> · ' + U.esc(fechPends.map(function (p) { return p.curto; }).join(', '))
          : (fechPubs.length
            ? '<b>' + U.plural(fechPubs.length, 'bimestre publicado', 'bimestres publicados') + ' · ciência confirmada</b>'
            : '<b>Aguardando publicação dos bimestres</b>')) +
        '</span></span>' + U.icon('chev', 'chev') + '</a>';

      return {
        titulo: U.esc(al.nome),
        sub: U.esc(resp.nome) + ' (' + U.esc(vinc.parentesco) + ')',
        acao: '<button type="button" class="hbtn" data-act="portalTrocarResp" aria-label="Trocar responsável" title="Trocar responsável">' + U.icon('logout') + '</button>',
        body: b,
        explain: {
          passo: 'Agir',
          hip: ['Rastreabilidade', 'toda interação da família carrega automaticamente o ID e o vínculo do responsável logado.'],
          titulo: 'Sessão Aluno (visão do responsável)',
          texto: 'O cabeçalho mostra sempre <b>qual aluno</b> está selecionado e <b>qual responsável</b> está logado. Se o responsável tiver mais de um filho na escola, pode alternar entre eles mantendo sua própria identidade ativa na sessão.'
        }
      };
    },
    on: {
      portalTrocarResp: function () { E.app.go('#/portal/login'); },
      portalSelAluno: function (el) {
        var r = E.auth.selecionarAluno(el.getAttribute('data-id'));
        if (!r.ok) { E.app.toast(U.icon('alert') + ' ' + r.erro); return; }
        E.app.toast(U.icon('users') + ' Visualizando ' + r.sessao.aluno.nome + ' como ' + r.sessao.responsavel.nome + '.');
        E.app.render();
      },
      confirmarLeitura: function (el) {
        var r = E.auth.confirmarLeitura(el.getAttribute('data-id'));
        if (r.ok) {
          var ses = E.auth.atual();
          E.app.toast(U.icon('check') + ' Leitura registrada em nome de ' + ses.responsavel.nome + '.');
          E.app.render({ keepScroll: true });
        }
      },
      enviarHome: function () {
        var r = E.auth.enviarInteracao('mensagem', portalUI.homeTexto);
        if (!r.ok) { E.app.toast(U.icon('alert') + ' ' + r.erro); return; }
        portalUI.homeTexto = '';
        E.app.toast(U.icon('check') + ' Enviado com assinatura de ' + r.item.responsavel_nome + '.');
        E.app.render({ keepScroll: true });
      },
      irJustificar: function (el) {
        portalUI.compTipo = 'justificativa';
        portalUI.compData = el.getAttribute('data-d') || S.HOJE;
        E.app.go('#/portal/chat');
      },
      portalEntrarForm: function () { V.portalLogin.on.portalEntrarForm(); },
      portalEntrarRapido: function (el) { V.portalLogin.on.portalEntrarRapido(el); }
    },
    input: {
      homeMsg: function (el) { portalUI.homeTexto = el.value; },
      plEmail: function (el) { V.portalLogin.input.plEmail(el); },
      plPin: function (el) { V.portalLogin.input.plPin(el); }
    }
  };

  /* ================= 3. Chat, Comunicados e Justificativas ================= */
  V.portalChat = {
    perfil: 'aluno', tab: 'chat',
    render: function () {
      var ses = exigirSessao();
      if (!ses) return V.portalLogin.render();
      var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;
      var todas = Q.interacoesAluno(al.id);
      var filtradas = portalUI.chatFiltro === 'todos' ? todas : todas.filter(function (x) { return x.tipo === portalUI.chatFiltro; });

      var b = portalBanner(ses);

      b += '<div class="chips scroll-x" role="group" aria-label="Filtrar interações">' +
        [['todos', 'Todos', todas.length],
         ['comunicado', 'Comunicados', todas.filter(function (x) { return x.tipo === 'comunicado'; }).length],
         ['mensagem', 'Mensagens', todas.filter(function (x) { return x.tipo === 'mensagem'; }).length],
         ['justificativa', 'Justificativas', todas.filter(function (x) { return x.tipo === 'justificativa'; }).length]
        ].map(function (f) {
          return '<button type="button" class="fchip' + (portalUI.chatFiltro === f[0] ? ' on' : '') + '" data-act="chatFiltro" data-f="' + f[0] + '">' + f[1] + ' <b>' + f[2] + '</b></button>';
        }).join('') + '</div>';

      b += '<div class="chat-feed">';
      if (!filtradas.length) {
        b += '<p class="empty">Nenhuma interação neste filtro.</p>';
      } else {
        b += filtradas.map(function (it) { return renderInteracao(it, ses); }).join('');
      }
      b += '</div>';

      // Compositor de nova mensagem ou justificativa
      var isJust = portalUI.compTipo === 'justificativa';
      b += '<section class="card chat-composer" id="chatComposer">' +
        '<div class="seg tight" role="group" aria-label="Tipo de envio">' +
        '<button type="button" data-act="compTipo" data-t="mensagem" class="' + (!isJust ? 'on' : '') + '">Mensagem à escola</button>' +
        '<button type="button" data-act="compTipo" data-t="justificativa" class="' + (isJust ? 'on' : '') + '">Justificativa de falta</button></div>';
      if (isJust) {
        b += '<label class="lbl" for="compData">Data da ausência</label>' +
          '<input id="compData" type="date" class="inp" value="' + U.esc(portalUI.compData) + '" data-chg="compData">';
      }
      b += '<label class="lbl" for="compTxt">' + (isJust ? 'Motivo / justificativa' : 'Mensagem') + '</label>' +
        '<textarea id="compTxt" class="inp-ta" rows="3" maxlength="400" data-in="compTxt" placeholder="' + (isJust ? 'Ex.: Consulta médica pela manhã; levaremos o atestado.' : 'Escreva para a professora ou coordenação...') + '">' + U.esc(portalUI.compTexto) + '</textarea>' +
        '<div class="sig-preview">' + U.icon('shield', 'ic-xs') + '<span>Assinatura automática: <b>Enviado por: ' + U.esc(ses.assinatura) + '</b> <code class="sig-id">' + U.esc(resp.id) + '</code></span></div>' +
        '<button type="button" class="btn primary block" data-act="enviarChat">' + U.icon('send') + (isJust ? 'Enviar justificativa assinada' : 'Enviar mensagem assinada') + '</button></section>';

      return {
        titulo: 'Chat e comunicados',
        sub: U.esc(al.nome) + ' · ' + U.esc(resp.nome) + ' (' + U.esc(vinc.parentesco) + ')',
        back: '#/portal',
        body: b,
        explain: {
          passo: 'Agir',
          hip: ['Auditoria ponta a ponta', 'a professora e a gestão sabem exatamente qual responsável leu cada comunicado ou enviou cada mensagem.'],
          titulo: 'Chat com assinatura automática',
          texto: 'Cada mensagem, confirmação de leitura ou justificativa de falta grava o <b>ID do responsável</b> (<code>' + U.esc(resp.id) + '</code>), nome e vínculo. Experimente enviar como <b>Cláudia (Mãe)</b>, trocar para <b>Ricardo (Pai)</b> e conferir o histórico na visão da <b>Professora</b> e em <b>Privacidade e LGPD</b>.'
        }
      };
    },
    on: {
      portalTrocarResp: function () { E.app.go('#/portal/login'); },
      portalSelAluno: function (el) { V.portalHome.on.portalSelAluno(el); },
      confirmarLeitura: function (el) { V.portalHome.on.confirmarLeitura(el); },
      chatFiltro: function (el) { portalUI.chatFiltro = el.getAttribute('data-f'); E.app.render({ keepScroll: true }); },
      compTipo: function (el) { portalUI.compTipo = el.getAttribute('data-t'); E.app.render({ keepScroll: true }); },
      compData: function (el) { if (el.value) portalUI.compData = el.value; },
      enviarChat: function () {
        var r = E.auth.enviarInteracao(portalUI.compTipo, portalUI.compTexto, { data_ref: portalUI.compData });
        if (!r.ok) { E.app.toast(U.icon('alert') + ' ' + r.erro); return; }
        portalUI.compTexto = '';
        var msg = r.item.tipo === 'justificativa'
          ? 'Justificativa registrada e chamada atualizada (' + r.item.responsavel_nome + ').'
          : 'Mensagem enviada como ' + r.item.responsavel_nome + ' (' + r.item.parentesco + ').';
        E.app.toast(U.icon('check') + ' ' + msg);
        E.app.render({ keepScroll: true });
      },
      portalEntrarForm: function () { V.portalLogin.on.portalEntrarForm(); },
      portalEntrarRapido: function (el) { V.portalLogin.on.portalEntrarRapido(el); }
    },
    input: {
      compTxt: function (el) { portalUI.compTexto = el.value; },
      plEmail: function (el) { V.portalLogin.input.plEmail(el); },
      plPin: function (el) { V.portalLogin.input.plPin(el); }
    }
  };

  /* ================= 4. Frequência (visão do responsável) ================= */
  V.portalFreq = {
    perfil: 'aluno', tab: 'freq',
    render: function () {
      var ses = exigirSessao();
      if (!ses) return V.portalLogin.render();
      var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;
      var b = portalBanner(ses);

      if (al.turma !== '4B') {
        b += '<section class="card"><div class="card-h"><h3>' + U.icon('calendar') + 'Frequência</h3></div>' +
          '<p class="muted">Neste protótipo, a chamada diária ao vivo está disponível para a turma 4º ano B. Para alunos do 4º ano A, você pode enviar avisos ou justificativas de ausência pelo chat.</p>' +
          '<button type="button" class="btn primary block" data-act="irJustificar" data-d="' + S.HOJE + '">' + U.icon('send') + 'Enviar justificativa de ausência</button></section>';
      } else {
        var pa = Q.resumoPresencaAluno(al.id);
        var pct = Math.round(pa.taxa * 100);
        b += '<section class="card sum"><div class="sum-row"><div><div class="kpi">' + pct + '%</div><div class="kpi-lbl">frequência registrada</div></div>' +
          '<div class="sum-side"><b>' + pa.presentes + '</b> presenças · <b>' + pa.faltas + '</b> faltas<br><span class="muted">' + pa.atrasos + ' atrasos · ' + pa.justificadas + ' justificadas</span></div></div>' +
          E.charts.barra(pa.taxa, pct < 85 ? 'amber' : 'teal') + '</section>';

        b += '<h3 class="sec-title">Histórico da semana</h3><ul class="alist">';
        pa.hist.forEach(function (h) {
          var stInfo = E.PRES_STATUS[h.s];
          b += '<li class="arow"><div class="arow-main"><span class="ph-badge st-' + h.s + '">' + h.s + '</span>' +
            '<span class="arow-txt"><b>' + U.dataDia(h.data) + ' · ' + stInfo.nome + '</b><small>' + (h.obs ? U.esc(h.obs) : 'Sem observações') + '</small></span>' +
            (h.s === 'F' ? '<button type="button" class="btn sm ghost" data-act="irJustificar" data-d="' + h.data + '">Justificar</button>' : '') +
            '</div></li>';
        });
        b += '</ul>';
      }

      return {
        titulo: 'Frequência',
        sub: U.esc(al.nome) + ' · ' + U.esc(resp.nome) + ' (' + U.esc(vinc.parentesco) + ')',
        back: '#/portal',
        body: b,
        explain: {
          passo: 'Agir',
          hip: ['Integração em tempo real', 'justificativas enviadas pelo responsável atualizam a chamada da professora com autoria registrada.'],
          titulo: 'Frequência e justificativas',
          texto: 'Ao justificar uma falta, o sistema grava o <b>ID e nome do responsável</b> na justificativa e atualiza automaticamente o status do aluno na chamada do 4º ano B para <b>Justificada (J)</b>.'
        }
      };
    },
    on: {
      portalTrocarResp: function () { E.app.go('#/portal/login'); },
      portalSelAluno: function (el) { V.portalHome.on.portalSelAluno(el); },
      irJustificar: function (el) { V.portalHome.on.irJustificar(el); },
      portalEntrarForm: function () { V.portalLogin.on.portalEntrarForm(); },
      portalEntrarRapido: function (el) { V.portalLogin.on.portalEntrarRapido(el); }
    },
    input: {
      plEmail: function (el) { V.portalLogin.input.plEmail(el); },
      plPin: function (el) { V.portalLogin.input.plPin(el); }
    }
  };

  /* ================= 5. Fechamento (visão do responsável — somente leitura + ciência auditada) ================= */
  var fechRespHandlers = E.fechamentoUI.handlers(function () {
    var ses = E.auth.atual();
    return { alunoId: ses ? ses.aluno.id : null, role: 'responsavel' };
  });

  V.portalFechamento = {
    perfil: 'aluno', tab: 'fechamento',
    render: function () {
      var ses = exigirSessao();
      if (!ses) return V.portalLogin.render();
      var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;

      var b = portalBanner(ses);
      b += E.fechamentoUI.render(al.id, { role: 'responsavel', ses: ses, canEdit: false });

      return {
        titulo: 'Fechamento',
        sub: U.esc(al.nome) + ' · ' + U.esc(resp.nome) + ' (' + U.esc(vinc.parentesco) + ')',
        back: '#/portal',
        body: b,
        explain: {
          passo: 'Interpretar',
          hip: ['Fechamento bimestral auditado', 'o responsável navega entre o 1º, 2º, 3º, 4º Bimestre e Final em modo somente leitura e confirma ciência por bimestre.'],
          titulo: 'Fechamento por bimestre na Sessão Aluno',
          texto: 'Rascunhos da escola nunca ficam visíveis antes da publicação. Em cada bimestre publicado, o responsável registra ciência individual com nome, parentesco, ID e data.'
        }
      };
    },
    on: Object.assign({
      portalTrocarResp: function () { E.app.go('#/portal/login'); },
      portalSelAluno: function (el) { V.portalHome.on.portalSelAluno(el); },
      portalEntrarForm: function () { V.portalLogin.on.portalEntrarForm(); },
      portalEntrarRapido: function (el) { V.portalLogin.on.portalEntrarRapido(el); }
    }, fechRespHandlers.on),
    input: {
      plEmail: function (el) { V.portalLogin.input.plEmail(el); },
      plPin: function (el) { V.portalLogin.input.plPin(el); }
    }
  };
})();
