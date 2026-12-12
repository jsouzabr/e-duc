/* e-DUC · Tela de Login Unificada (Professor, Aluno/Responsáveis e Gestão) + Seletor de Aluno Vinculado */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, S = E.SEED;
  var V = E.views = E.views || {};

  var PERFIS = [
    {
      id: 'prof',
      titulo: 'Professor',
      sub: 'Turma, notas e mural',
      icon: 'users',
      placeholder: 'helena.duarte@horizontes.edu.br',
      cta: 'Entrar como Professor',
      dica: 'Acesso ao diário de classe, presença, notas em lote, registros e mural da turma.'
    },
    {
      id: 'aluno',
      titulo: 'Aluno',
      sub: 'Acesso para Responsáveis',
      icon: 'home',
      placeholder: 'claudia.ferreira@familia.horizontes.edu.br',
      cta: 'Entrar como Responsável',
      dica: 'Utilizado exclusivamente pelos responsáveis legais. Todas as interações registram quem acessou.'
    },
    {
      id: 'gestao',
      titulo: 'Gestão',
      sub: 'Painel escolar e currículo',
      icon: 'chart',
      placeholder: 'marta.azevedo@horizontes.edu.br',
      cta: 'Entrar na Gestão',
      dica: 'Visão geral das turmas, média escolar, disciplinas opcionais, vínculos e auditoria LGPD.'
    }
  ];

  var ls = {
    role: 'prof',
    ident: '',
    senha: '',
    lembrar: false,
    verSenha: false,
    erro: ''
  };

  function perfilMeta(id) {
    for (var i = 0; i < PERFIS.length; i++) if (PERFIS[i].id === id) return PERFIS[i];
    return PERFIS[0];
  }

  function contasDemoPorRole(role) {
    if (role === 'prof' || role === 'gestao') {
      return (S.usuarios || []).filter(function (u) { return u.role === role; }).map(function (u) {
        return { id: u.id, nome: u.nome, sub: u.cargo, email: u.email, badge: null };
      });
    }
    var destaque = ['resp_claudia', 'resp_ricardo', 'resp_debora'];
    return destaque.map(function (rid) {
      var r = Q.responsavel(rid);
      if (!r) return null;
      var als = Q.alunosDoResponsavel(r.id);
      var resumo = als.map(function (x) { return U.primeiro(x.aluno.nome) + ' (' + x.vinculo.parentesco + ')'; }).join(' · ');
      return {
        id: r.id,
        nome: r.nome,
        sub: resumo,
        email: r.email,
        badge: als.length > 1 ? (als.length + ' alunos · escolhe ao entrar') : '1 aluno · entrada direta'
      };
    }).filter(Boolean);
  }

  function renderSelecaoAluno(ses) {
    var resp = ses.responsavel;
    var b = '<div class="login-shell" data-login-role="aluno">';
    b += '<section class="login-card login-picker" aria-labelledby="lgPickTitle">';
    b += '<div class="lg-brand"><img class="lg-logo" src="' + (E.LOGO_URL || '/assets/aistudio/image_310c95bf.png') + '" alt="e-DUC"><span class="lg-school">Colégio Horizonte</span></div>';

    b += '<div class="lg-step-badge">' + U.icon('shield', 'ic-xs') + '<span>Responsável autenticado · <code class="sig-id">' + U.esc(resp.id) + '</code></span></div>';
    b += '<h1 id="lgPickTitle" class="lg-title">Olá, ' + U.esc(U.primeiro(resp.nome)) + '!</h1>';
    b += '<p class="lg-sub">Encontramos <b>' + ses.alunosVinculados.length + ' alunos vinculados</b> à sua conta (<b>' + U.esc(resp.nome) + '</b>). Escolha qual perfil deseja abrir agora:</p>';

    if (ls.erro) {
      b += '<div class="banner sens lg-err">' + U.icon('alert') + '<span>' + U.esc(ls.erro) + '</span></div>';
    }

    b += '<div class="lg-kid-list">';
    ses.alunosVinculados.forEach(function (x) {
      var t = Q.turma(x.aluno.turma);
      b += '<button type="button" class="lg-kid-btn" data-act="lgEscolherAluno" data-id="' + x.aluno.id + '">' +
        U.avatar(x.aluno, 'md') +
        '<span class="lg-kid-info"><b>' + U.esc(x.aluno.nome) + '</b>' +
        '<small>' + U.esc(t ? t.nome : x.aluno.turma) + ' · Vínculo: ' + U.esc(x.vinculo.parentesco) + '</small></span>' +
        '<span class="lg-kid-go">' + U.icon('chev') + '</span></button>';
    });
    b += '</div>';

    b += '<div class="lg-audit-note">' + U.icon('shield', 'ic-xs') +
      '<span>Você poderá alternar entre seus alunos a qualquer momento dentro da sessão, mantendo todas as ações auditadas em seu nome.</span></div>';

    b += '<button type="button" class="btn ghost block" data-act="lgCancelarEscolha">' + U.icon('logout', 'ic-xs') + 'Sair e voltar para o login</button>';
    b += '</section></div>';
    return { titulo: 'Selecionar aluno', doc: 'Selecionar aluno', body: b };
  }

  function renderFormulario() {
    var meta = perfilMeta(ls.role);
    var demos = contasDemoPorRole(ls.role);

    var b = '<div class="login-shell" data-login-role="' + ls.role + '">';
    b += '<section class="login-card" aria-labelledby="lgTitle">';
    b += '<div class="lg-accent-bar" aria-hidden="true"></div>';

    b += '<div class="lg-brand">' +
      '<img class="lg-logo" src="' + (E.LOGO_URL || '/assets/aistudio/image_310c95bf.png') + '" alt="e-DUC">' +
      '<span class="lg-school">Colégio Horizonte · Gestão do desenvolvimento do aluno</span>' +
      '</div>';

    b += '<div class="lg-head"><h1 id="lgTitle" class="lg-title">Acesse sua conta</h1>' +
      '<p class="lg-sub">Selecione seu perfil para entrar no ambiente adequado.</p></div>';

    // Seletor visual de perfil (3 opções: Professor, Aluno [Responsáveis], Gestão)
    b += '<div class="lg-roles" role="tablist" aria-label="Selecionar perfil de acesso">';
    PERFIS.forEach(function (p) {
      var on = ls.role === p.id;
      b += '<button type="button" role="tab" aria-selected="' + on + '" class="lg-role' + (on ? ' on' : '') + '" data-role="' + p.id + '" data-act="lgSelRole" data-r="' + p.id + '">' +
        '<span class="lgr-ic">' + U.icon(p.icon) + '</span>' +
        '<span class="lgr-txt"><b>' + p.titulo + '</b><small>' + p.sub + '</small></span>' +
        '</button>';
    });
    b += '</div>';

    b += '<p class="lg-role-hint">' + U.icon('shield', 'ic-xs') + '<span>' + meta.dica + '</span></p>';

    if (ls.erro) {
      b += '<div class="banner sens lg-err" role="alert">' + U.icon('alert') + '<span>' + U.esc(ls.erro) + '</span></div>';
    }

    // Formulário de credenciais
    b += '<form class="lg-form" id="lgForm" novalidate>';
    b += '<label class="lbl first" for="lgIdent">E-mail ou usuário</label>' +
      '<input id="lgIdent" class="inp" type="text" autocomplete="username" data-in="lgIdent" placeholder="' + U.esc(meta.placeholder) + '" value="' + U.esc(ls.ident) + '">';

    b += '<label class="lbl" for="lgSenha">Senha</label>' +
      '<div class="lg-pwd-wrap">' +
      '<input id="lgSenha" class="inp" type="' + (ls.verSenha ? 'text' : 'password') + '" autocomplete="current-password" data-in="lgSenha" placeholder="Digite sua senha (demo: 1234)" value="' + U.esc(ls.senha) + '">' +
      '<button type="button" class="lg-pwd-eye" data-act="lgToggleSenha" aria-label="' + (ls.verSenha ? 'Ocultar senha' : 'Mostrar senha') + '">' + U.icon('eye', 'ic-xs') + '</button>' +
      '</div>';

    b += '<label class="lg-remember">' +
      '<input type="checkbox" data-chg="lgLembrar"' + (ls.lembrar ? ' checked' : '') + '>' +
      '<span>Lembrar acesso neste dispositivo</span></label>';

    b += '<button type="submit" class="btn primary block lg-submit" data-act="lgEntrar">' + U.icon('check') + meta.cta + '</button>';
    b += '</form>';

    // Acesso rápido de demonstração para o perfil selecionado
    b += '<div class="lg-demo-sep"><span>Acesso rápido · Demonstração (' + meta.titulo + ')</span></div>';
    b += '<div class="lg-demo-list">';
    demos.forEach(function (d) {
      b += '<button type="button" class="lg-demo-btn" data-act="lgDemo" data-id="' + d.id + '">' +
        '<span class="lgd-main"><b>' + U.esc(d.nome) + '</b><small>' + U.esc(d.sub) + '</small></span>' +
        (d.badge ? '<span class="lgd-badge">' + U.esc(d.badge) + '</span>' : '<span class="lgd-go">' + U.icon('chev', 'ic-xs') + '</span>') +
        '</button>';
    });
    b += '</div>';

    b += '</section></div>';
    return { titulo: 'Entrar', doc: 'Login', body: b };
  }

  function finalizarLogin(res) {
    if (!res.ok) {
      ls.erro = res.erro;
      E.app.render({ keepScroll: true });
      return;
    }
    ls.erro = '';
    ls.senha = '';
    if (res.precisaEscolherAluno) {
      E.app.render();
      return;
    }
    var ses = res.sessao;
    var nome = ses && ses.user ? ses.user.nome : 'Usuário';
    E.app.go(res.redirect);
    E.app.toast(U.icon('check') + ' Bem-vindo(a), ' + U.esc(nome) + '.');
  }

  E.loginUI = {
    setRole: function (r) {
      if (r === 'prof' || r === 'aluno' || r === 'gestao') {
        ls.role = r;
        ls.erro = '';
      }
    },
    limpar: function () {
      ls = { role: 'prof', ident: '', senha: '', lembrar: false, verSenha: false, erro: '' };
    }
  };

  V.login = {
    perfil: 'login',
    render: function () {
      var ses = E.auth.sessao();
      if (ses && ses.role === 'aluno' && ses.pendenteSelecaoAluno) {
        return renderSelecaoAluno(ses);
      }
      return renderFormulario();
    },
    mount: function (stage) {
      var form = stage.querySelector('#lgForm');
      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          var res = E.auth.autenticar({
            role: ls.role,
            identificador: ls.ident,
            senha: ls.senha,
            lembrar: ls.lembrar
          });
          finalizarLogin(res);
        });
      }
    },
    on: {
      lgSelRole: function (el) {
        var r = el.getAttribute('data-r');
        if (!r || r === ls.role) return;
        ls.role = r;
        ls.erro = '';
        E.app.render({ keepScroll: true });
      },
      lgToggleSenha: function () {
        ls.verSenha = !ls.verSenha;
        E.app.render({ keepScroll: true });
      },
      lgLembrar: function (el) {
        ls.lembrar = !!el.checked;
      },
      lgEntrar: function (el, e) {
        if (e) e.preventDefault();
        var res = E.auth.autenticar({
          role: ls.role,
          identificador: ls.ident,
          senha: ls.senha,
          lembrar: ls.lembrar
        });
        finalizarLogin(res);
      },
      lgDemo: function (el) {
        var id = el.getAttribute('data-id');
        var res = E.auth.autenticarDemo(ls.role, id, ls.lembrar);
        finalizarLogin(res);
      },
      lgEscolherAluno: function (el) {
        var alunoId = el.getAttribute('data-id');
        var res = E.auth.confirmarAlunoLogin(alunoId);
        if (!res.ok) {
          ls.erro = res.erro;
          E.app.render({ keepScroll: true });
          return;
        }
        ls.erro = '';
        E.app.go(res.redirect);
        E.app.toast(U.icon('check') + ' Sessão aberta para ' + U.esc(res.sessao.aluno.nome) + '.');
      },
      lgCancelarEscolha: function () {
        E.auth.sair();
        ls.role = 'aluno';
        ls.erro = '';
        E.app.render();
      }
    },
    input: {
      lgIdent: function (el) { ls.ident = el.value; if (ls.erro) ls.erro = ''; },
      lgSenha: function (el) { ls.senha = el.value; if (ls.erro) ls.erro = ''; }
    }
  };
})();
