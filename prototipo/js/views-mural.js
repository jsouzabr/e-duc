/* e-DUC · Mural / Feed de Postagens (Professora, Gestão e Sessão Aluno/Responsáveis) */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q;
  var V = E.views = E.views || {};

  function novoEstado() {
    return {
      drafts: {
        professora: { texto: '', scope: 'ALL', targetStudentId: 'lucas', anexos: [] },
        gestao: { texto: '', scope: 'ALL', targetStudentId: 'lucas', anexos: [] },
        responsavel: { texto: '', anexos: [] }
      },
      filtros: {
        professora: { scope: 'todos', studentId: 'todos', media: 'todos' },
        gestao: { scope: 'todos', studentId: 'todos', media: 'todos' },
        responsavel: { scope: 'todos', media: 'todos' }
      },
      ultimoParamProf: null,
      lightbox: null,
      seqTmp: 1
    };
  }

  var muralUI = novoEstado();

  E.mural = {
    limpar: function () { muralUI = novoEstado(); }
  };

  /* Valida URL de mídia/anexo para renderização segura */
  function safeUrl(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    if (/^(data:(image|video|application|text)\/|blob:|media\/[\w./-]+$)/i.test(s)) return s;
    return '';
  }

  function extArquivo(nome) {
    var m = String(nome || '').match(/\.([a-z0-9]{2,5})$/i);
    return m ? m[1].toUpperCase() : 'ARQ';
  }

  function detectarTipoMidia(file, fallbackKind) {
    var mime = (file.type || '').toLowerCase();
    var nome = (file.name || '').toLowerCase();
    if (mime.indexOf('image/') === 0 || /\.(png|jpe?g|gif|webp|svg)$/i.test(nome)) return 'image';
    if (mime.indexOf('video/') === 0 || /\.(mp4|webm|ogg|mov)$/i.test(nome)) return 'video';
    if (fallbackKind === 'image' || fallbackKind === 'video') return fallbackKind;
    return 'document';
  }

  function processarUpload(role, inputEl) {
    var files = inputEl && inputEl.files;
    if (!files || !files.length) return;
    var draft = muralUI.drafts[role];
    var fallback = inputEl.getAttribute('data-kind') || 'document';
    var pendentes = 0;

    Array.prototype.forEach.call(files, function (file) {
      var tipo = detectarTipoMidia(file, fallback);
      var blobUrl = '';
      try { blobUrl = URL.createObjectURL(file); } catch (e) { blobUrl = ''; }

      var item = {
        tmpId: 'tmp_' + (muralUI.seqTmp++),
        media_type: tipo,
        file_name: file.name || ('anexo_' + muralUI.seqTmp),
        mime_type: file.type || (tipo === 'image' ? 'image/png' : (tipo === 'video' ? 'video/mp4' : 'application/octet-stream')),
        file_size: file.size || 0,
        caption: '',
        blobUrl: blobUrl,
        dataUrl: ''
      };
      draft.anexos.push(item);

      // Persiste em dataURL quando couber com folga no localStorage (<= 240 KB)
      if (file.size <= 240000 && typeof FileReader !== 'undefined') {
        pendentes++;
        var reader = new FileReader();
        reader.onload = function () {
          item.dataUrl = typeof reader.result === 'string' ? reader.result : '';
          pendentes--;
          if (pendentes === 0) E.app.render({ keepScroll: true });
        };
        reader.onerror = function () {
          pendentes--;
          if (pendentes === 0) E.app.render({ keepScroll: true });
        };
        reader.readAsDataURL(file);
      }
    });

    inputEl.value = '';
    E.app.render({ keepScroll: true });
  }

  function removerAnexo(role, tmpId) {
    var draft = muralUI.drafts[role];
    draft.anexos = draft.anexos.filter(function (a) { return a.tmpId !== tmpId; });
    E.app.render({ keepScroll: true });
  }

  /* Opções de alunos para seletor de visibilidade STUDENT_SPECIFIC */
  function opcoesAlunos(role, selecionado, turmaId) {
    if (role !== 'gestao') {
      var tid = turmaId || (E.turmaAtiva ? E.turmaAtiva.get('professora') : '4B');
      var tObj = Q.turma(tid);
      var profObj = tObj && tObj.prof ? Q.prof(tObj.prof) : null;
      var alunosT = Q.alunosTurma(tid);
      var labelT = (tObj ? tObj.nome : tid) + (profObj ? ' · ' + profObj.nome : '');
      var ht = '<optgroup label="' + U.esc(labelT) + '">';
      alunosT.forEach(function (a) {
        ht += '<option value="' + a.id + '"' + (a.id === selecionado ? ' selected' : '') + '>' + U.esc(a.nome) + ' (' + U.esc(tObj ? tObj.nome.replace(' ano ', ' ') : tid) + ')</option>';
      });
      ht += '</optgroup>';
      return ht;
    }
    var al4B = Q.alunosTurma('4B');
    var al4A = Q.alunosTurma('4A');
    var h = '<optgroup label="4º ano B · Prof.ª Helena Duarte">';
    al4B.forEach(function (a) {
      h += '<option value="' + a.id + '"' + (a.id === selecionado ? ' selected' : '') + '>' + U.esc(a.nome) + ' (4º B)</option>';
    });
    h += '</optgroup>';
    h += '<optgroup label="4º ano A · Prof.ª Patrícia Moura">';
    al4A.forEach(function (a) {
      h += '<option value="' + a.id + '"' + (a.id === selecionado ? ' selected' : '') + '>' + U.esc(a.nome) + ' (4º A)</option>';
    });
    h += '</optgroup>';
    return h;
  }

  /* ---------- Componente 1: Formulário Adaptável de Criação de Post ---------- */
  function renderComposer(role, ctx) {
    ctx = ctx || {};
    var draft = muralUI.drafts[role];
    var isResp = role === 'responsavel';
    var idPrefix = 'mc_' + role + '_';
    var turmaId = ctx.turmaId || (role === 'professora' && E.turmaAtiva ? E.turmaAtiva.get('professora') : '4B');
    var turmaObj = Q.turma(turmaId);
    var turmaNome = turmaObj ? turmaObj.nome : '4º ano B';

    var h = '<section class="card mural-comp" aria-label="Criar nova postagem">';
    h += '<div class="card-h"><h3>' + U.icon('edit') + (isResp ? 'Compartilhar no mural de ' + U.esc(U.primeiro(ctx.ses.aluno.nome)) : 'Nova postagem no mural') + '</h3>' +
      (isResp ? '<span class="vis-badge vis-priv">' + U.icon('lock', 'ic-xs') + 'Privado</span>' : '') + '</div>';

    if (!isResp) {
      // Professora e Gestão: escolha obrigatória do escopo de visibilidade
      var isPriv = draft.scope === 'STUDENT_SPECIFIC';
      h += '<div class="scope-box">' +
        '<span class="lbl first">Escopo de visibilidade <span class="req">*obrigatório</span></span>' +
        '<div class="seg tight" role="group" aria-label="Escopo de visibilidade">' +
        '<button type="button" data-act="muralScope" data-scope="ALL" class="' + (!isPriv ? 'on' : '') + '" aria-pressed="' + (!isPriv) + '">' + U.icon('globe', 'ic-xs') + 'Para Todos</button>' +
        '<button type="button" data-act="muralScope" data-scope="STUDENT_SPECIFIC" class="' + (isPriv ? 'on' : '') + '" aria-pressed="' + isPriv + '">' + U.icon('lock', 'ic-xs') + 'Aluno específico</button>' +
        '</div>';

      if (isPriv) {
        var alunosTurma = Q.alunosTurma(turmaId);
        var alvo = Q.aluno(draft.targetStudentId);
        if (!alvo || (role === 'professora' && alvo.turma !== turmaId)) {
          alvo = alunosTurma[0] || Q.alunosTurma('4B')[0];
        }
        if (alvo && draft.targetStudentId !== alvo.id) draft.targetStudentId = alvo.id;
        var respsAlvo = alvo ? Q.responsaveisDoAluno(alvo.id) : [];
        h += '<label class="lbl" for="' + idPrefix + 'alvo">Selecionar aluno destinatário</label>' +
          '<select id="' + idPrefix + 'alvo" class="inp mural-sel" data-chg="muralAlvo">' + opcoesAlunos(role, draft.targetStudentId, turmaId) + '</select>';
        h += '<div class="scope-hint priv">' + U.icon('lock', 'ic-xs') + '<span>Visível <b>apenas</b> para os responsáveis de <b>' + U.esc(alvo ? alvo.nome : '') + '</b>' +
          (respsAlvo.length ? ' (' + respsAlvo.map(function (x) { return U.esc(U.primeiro(x.responsavel.nome)) + ' · ' + U.esc(x.vinculo.parentesco); }).join(', ') + ')' : '') +
          ', Professora e Gestão. Outras famílias nunca visualizam.</span></div>';
      } else {
        h += '<div class="scope-hint pub">' + U.icon('globe', 'ic-xs') + '<span>Visível para todos os professores, gestão e <b>todos os responsáveis</b> ' +
          (role === 'gestao' ? 'da escola.' : 'dos alunos do ' + U.esc(turmaNome) + '.') + '</span></div>';
      }
      h += '</div>';
    } else {
      // Responsável: escopo oculto e forçado para o aluno ativo na sessão
      var al = ctx.ses.aluno;
      var resps = Q.responsaveisDoAluno(al.id);
      h += '<div class="mural-lock-box">' + U.icon('lock') +
        '<div><b>Postagem privada vinculada a ' + U.esc(al.nome) + '</b>' +
        '<small>Visível somente para os responsáveis de ' + U.esc(U.primeiro(al.nome)) +
        (resps.length ? ' (' + resps.map(function (x) { return U.esc(U.primeiro(x.responsavel.nome)) + ' · ' + U.esc(x.vinculo.parentesco); }).join(', ') + ')' : '') +
        ', Professora e Gestão. Outros alunos e famílias jamais veem este post.</small></div></div>';
    }

    h += '<label class="lbl" for="' + idPrefix + 'txt">Mensagem / legenda da postagem</label>' +
      '<textarea id="' + idPrefix + 'txt" class="inp-ta" rows="3" maxlength="800" data-in="muralTexto" placeholder="' +
      (isResp ? 'Compartilhe uma foto da atividade em casa, dúvida, vídeo ou documento para a professora...' : 'Escreva um relato da aula, comunicado, recado individual ou descrição dos anexos...') + '">' +
      U.esc(draft.texto) + '</textarea>';

    // Área de upload de fotos, vídeos e documentos
    h += '<div class="upload-bar" role="group" aria-label="Adicionar anexos">' +
      '<label class="upload-btn">' + U.icon('image', 'ic-xs') + '<span>Foto</span><input type="file" accept="image/*" multiple data-chg="muralUpload" data-kind="image"></label>' +
      '<label class="upload-btn">' + U.icon('video', 'ic-xs') + '<span>Vídeo</span><input type="file" accept="video/*" data-chg="muralUpload" data-kind="video"></label>' +
      '<label class="upload-btn">' + U.icon('paperclip', 'ic-xs') + '<span>Documento</span><input type="file" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv" multiple data-chg="muralUpload" data-kind="document"></label>' +
      '</div>';

    // Pré-visualização de anexos em staging
    if (draft.anexos.length) {
      h += '<div class="staged-list">';
      draft.anexos.forEach(function (a) {
        var previewUrl = safeUrl(a.blobUrl || a.dataUrl);
        h += '<div class="staged-item">';
        if (a.media_type === 'image' && previewUrl) {
          h += '<img class="staged-thumb" src="' + previewUrl + '" alt="' + U.esc(a.file_name) + '">';
        } else if (a.media_type === 'video') {
          h += '<span class="staged-ic vid">' + U.icon('video') + '</span>';
        } else {
          h += '<span class="staged-ic doc">' + U.esc(extArquivo(a.file_name)) + '</span>';
        }
        h += '<div class="staged-meta"><b>' + U.esc(a.file_name) + '</b><small>' +
          (a.media_type === 'image' ? 'Foto' : (a.media_type === 'video' ? 'Vídeo' : 'Documento')) +
          (a.file_size ? ' · ' + U.bytes(a.file_size) : '') + '</small></div>' +
          '<button type="button" class="staged-rm" data-act="muralRmAnexo" data-id="' + a.tmpId + '" aria-label="Remover anexo">' + U.icon('x', 'ic-xs') + '</button></div>';
      });
      h += '</div>';
    }

    // Assinatura automática de autoria
    if (isResp) {
      h += '<div class="sig-preview">' + U.icon('shield', 'ic-xs') +
        '<span>Autoria registrada: <b>Postado por: ' + U.esc(ctx.ses.responsavel.nome) + ' — ' + U.esc(ctx.ses.vinculo.parentesco) + '</b> <code class="sig-id">' + U.esc(ctx.ses.responsavel.id) + '</code></span></div>';
    } else {
      var autNome = role === 'gestao' ? 'Marta Azevedo (Direção)' : 'Prof.ª Helena Duarte (Professora)';
      h += '<div class="sig-preview esc">' + U.icon('user', 'ic-xs') + '<span>Publicando como: <b>' + autNome + '</b></span></div>';
    }

    h += '<button type="button" class="btn primary block" data-act="muralPublicar">' + U.icon('send') + 'Publicar no mural</button>';
    h += '</section>';
    return h;
  }

  /* ---------- Componente 2: Card de Postagem no Feed ---------- */
  function renderPostCard(post) {
    var anexos = Q.anexosDoPost(post.id);
    var imgs = anexos.filter(function (a) { return a.media_type === 'image'; });
    var vids = anexos.filter(function (a) { return a.media_type === 'video'; });
    var docs = anexos.filter(function (a) { return a.media_type === 'document'; });

    var isPriv = post.visibility_scope === 'STUDENT_SPECIFIC';
    var alvo = isPriv && post.target_student_id ? Q.aluno(post.target_student_id) : null;
    var alvoNome = alvo ? alvo.nome : (post.target_student_id || 'Aluno');

    var roleCls = post.author_role === 'responsavel' ? 'is-resp' : (post.author_role === 'gestao' ? 'is-gestao' : 'is-prof');
    var autorHtml;
    if (post.author_role === 'responsavel') {
      autorHtml = 'Postado por: <b>' + U.esc(post.author_name) + ' — ' + U.esc(post.author_parentesco || 'Responsável') + '</b> <code class="sig-id">' + U.esc(post.author_id) + '</code>';
    } else if (post.author_role === 'gestao') {
      autorHtml = 'Postado por: <b>' + U.esc(post.author_name) + '</b> · Direção';
    } else {
      autorHtml = 'Postado por: <b>' + U.esc(post.author_name) + '</b> · Professora';
    }

    var turmaPost = post.turma_id && post.turma_id !== 'escola' ? Q.turma(post.turma_id) : null;
    var badgeHtml = isPriv
      ? '<span class="vis-badge vis-priv">' + U.icon('lock', 'ic-xs') + 'Privado (Aluno: ' + U.esc(alvoNome) + ')</span>'
      : '<span class="vis-badge vis-all">' + U.icon('globe', 'ic-xs') + 'Público (' + (post.turma_id === 'escola' ? 'Escola / Todos' : 'Turma ' + U.esc(turmaPost ? turmaPost.nome.replace(' ano ', ' ') : (post.turma_id || '4º B'))) + ')</span>';

    var h = '<article class="card post-card ' + roleCls + (isPriv ? ' is-priv' : ' is-pub') + '">';

    // Cabeçalho com autoria completa + data/hora
    h += '<header class="post-head">' +
      U.avatar({ id: post.author_id, nome: post.author_name }, 'sm') +
      '<div class="post-author"><div class="pa-line">' + autorHtml + '</div>' +
      '<time>' + U.dataCurta(post.criado_em) + (post.criado_em.length >= 16 ? ' · ' + post.criado_em.slice(11, 16) : '') + '</time></div>' +
      '</header>';

    // Badge visual de visibilidade
    h += '<div class="post-vis-row">' + badgeHtml +
      (isPriv ? '<span class="post-aud">Somente família de ' + U.esc(U.primeiro(alvoNome)) + ', Professora e Gestão</span>' : '') +
      '</div>';

    // Conteúdo em texto
    if (post.texto) {
      h += '<p class="post-body">' + U.esc(post.texto).replace(/\n/g, '<br>') + '</p>';
    }

    // Galeria de fotos
    if (imgs.length) {
      h += '<div class="post-gallery' + (imgs.length > 1 ? ' multi' : '') + '">';
      imgs.forEach(function (img) {
        var u = safeUrl(img.url);
        if (!u) return;
        h += '<button type="button" class="pg-item" data-act="muralZoom" data-url="' + U.esc(u) + '" data-title="' + U.esc(img.caption || img.file_name) + '" data-file="' + U.esc(img.file_name) + '" aria-label="Ampliar foto ' + U.esc(img.file_name) + '">' +
          '<img src="' + u + '" alt="' + U.esc(img.caption || img.file_name) + '" loading="lazy">' +
          '<span class="pg-cap">' + U.icon('image', 'ic-xs') + '<span>' + U.esc(img.caption || img.file_name) + '</span></span></button>';
      });
      h += '</div>';
    }

    // Player de vídeo
    vids.forEach(function (vid) {
      var u = safeUrl(vid.url);
      if (!u) {
        h += '<div class="post-doc"><span class="doc-ext vid">VID</span><div class="doc-info"><b>' + U.esc(vid.file_name) + '</b><small>Vídeo temporário da sessão anterior — envie novamente para reproduzir.</small></div></div>';
        return;
      }
      h += '<div class="post-video">' +
        '<video controls playsinline preload="metadata" src="' + u + '"></video>' +
        '<div class="pv-foot"><span>' + U.icon('video', 'ic-xs') + '<b>' + U.esc(vid.caption || vid.file_name) + '</b>' +
        (vid.file_size ? ' <small>(' + U.bytes(vid.file_size) + ')</small>' : '') + '</span>' +
        '<a class="link sm" href="' + u + '" download="' + U.esc(vid.file_name) + '">Baixar</a></div></div>';
    });

    // Cards de download de documentos
    docs.forEach(function (doc) {
      var u = safeUrl(doc.url);
      var ext = extArquivo(doc.file_name);
      h += '<div class="post-doc">' +
        '<span class="doc-ext ' + (ext === 'PDF' ? 'pdf' : 'doc') + '">' + U.esc(ext) + '</span>' +
        '<div class="doc-info"><b>' + U.esc(doc.file_name) + '</b>' +
        '<small>' + (doc.caption ? U.esc(doc.caption) + ' · ' : '') + (doc.file_size ? U.bytes(doc.file_size) : 'Documento') + '</small></div>' +
        (u ? '<a class="btn sm ghost" href="' + u + '" download="' + U.esc(doc.file_name) + '">' + U.icon('download', 'ic-xs') + 'Baixar</a>' : '<span class="muted sm">indisponível</span>') +
        '</div>';
    });

    h += '</article>';
    return h;
  }

  /* Lightbox para ampliar imagens da galeria */
  function renderLightbox() {
    if (!muralUI.lightbox) return '';
    var lb = muralUI.lightbox;
    var u = safeUrl(lb.url);
    if (!u) return '';
    return '<div class="lightbox" role="dialog" aria-modal="true" aria-label="Visualizar imagem" data-act="muralCloseZoom">' +
      '<div class="lb-box" data-act="muralStop">' +
      '<div class="lb-head"><span>' + U.esc(lb.title || lb.fileName) + '</span>' +
      '<div class="lb-actions"><a class="btn sm ghost" href="' + u + '" download="' + U.esc(lb.fileName || 'imagem.png') + '">' + U.icon('download', 'ic-xs') + 'Baixar</a>' +
      '<button type="button" class="btn sm" data-act="muralCloseZoom" aria-label="Fechar">' + U.icon('x', 'ic-xs') + '</button></div></div>' +
      '<img src="' + u + '" alt="' + U.esc(lb.title || lb.fileName) + '">' +
      '</div></div>';
  }

  /* Barra de filtros do feed */
  function renderFiltros(role, viewer, totalVisiveis, ctx) {
    var f = muralUI.filtros[role];
    var baseFiltro = (ctx && ctx.turmaId) ? { turmaId: ctx.turmaId } : {};
    var todosPosts = Q.postsVisiveis(viewer, baseFiltro);
    var nPub = todosPosts.filter(function (p) { return p.visibility_scope === 'ALL'; }).length;
    var nPriv = todosPosts.filter(function (p) { return p.visibility_scope === 'STUDENT_SPECIFIC'; }).length;

    var privLabel = role === 'responsavel' && ctx && ctx.ses
      ? 'Privado (' + U.esc(U.primeiro(ctx.ses.aluno.nome)) + ')'
      : 'Privados (aluno)';

    var h = '<div class="mural-filters">';
    h += '<div class="chips scroll-x" role="group" aria-label="Filtrar por visibilidade">' +
      '<button type="button" class="fchip' + (f.scope === 'todos' ? ' on' : '') + '" data-act="muralFiltroScope" data-v="todos">Todos <b>' + todosPosts.length + '</b></button>' +
      '<button type="button" class="fchip' + (f.scope === 'ALL' ? ' on' : '') + '" data-act="muralFiltroScope" data-v="ALL">' + U.icon('globe', 'ic-xs') + 'Público <b>' + nPub + '</b></button>' +
      '<button type="button" class="fchip' + (f.scope === 'STUDENT_SPECIFIC' ? ' on' : '') + '" data-act="muralFiltroScope" data-v="STUDENT_SPECIFIC">' + U.icon('lock', 'ic-xs') + privLabel + ' <b>' + nPriv + '</b></button>' +
      '</div>';

    h += '<div class="mural-subfilters">';
    // Filtro por tipo de mídia
    h += '<div class="chips scroll-x" role="group" aria-label="Filtrar por mídia">' +
      [['todos', 'Todas mídias'], ['image', 'Fotos'], ['video', 'Vídeos'], ['document', 'Documentos']].map(function (m) {
        return '<button type="button" class="fchip sm' + (f.media === m[0] ? ' on' : '') + '" data-act="muralFiltroMedia" data-v="' + m[0] + '">' + m[1] + '</button>';
      }).join('') + '</div>';

    // Filtro por aluno específico (somente Professora e Gestão)
    if (role !== 'responsavel') {
      h += '<select class="inp mural-sel-sm" data-chg="muralFiltroAluno" aria-label="Filtrar por aluno">' +
        '<option value="todos"' + (f.studentId === 'todos' ? ' selected' : '') + '>Todos os alunos</option>' +
        opcoesAlunos(role, f.studentId, ctx && ctx.turmaId) + '</select>';
    }
    h += '</div>';
    if (totalVisiveis !== todosPosts.length) {
      h += '<p class="hint">Mostrando ' + U.plural(totalVisiveis, 'postagem', 'postagens') + ' de ' + todosPosts.length + ' visíveis neste perfil.</p>';
    }
    h += '</div>';
    return h;
  }

  /* Handlers compartilhados para os 3 perfis */
  function handlers(role) {
    return {
      on: {
        muralScope: function (el) {
          muralUI.drafts[role].scope = el.getAttribute('data-scope');
          E.app.render({ keepScroll: true });
        },
        muralAlvo: function (el) {
          muralUI.drafts[role].targetStudentId = el.value;
          E.app.render({ keepScroll: true });
        },
        muralUpload: function (el) { processarUpload(role, el); },
        muralRmAnexo: function (el) { removerAnexo(role, el.getAttribute('data-id')); },
        muralPublicar: function () {
          var d = muralUI.drafts[role];
          var turmaAtivaId = role === 'professora' && E.turmaAtiva ? E.turmaAtiva.get('professora') : null;
          var res = E.posts.criar({
            role: role,
            turma_id: turmaAtivaId,
            texto: d.texto,
            visibility_scope: role === 'responsavel' ? 'STUDENT_SPECIFIC' : d.scope,
            target_student_id: role === 'responsavel' ? null : d.targetStudentId,
            anexos: d.anexos
          });
          if (!res.ok) { E.app.toast(U.icon('alert') + ' ' + res.erro); return; }
          d.texto = '';
          d.anexos = [];
          var alvoAl = res.post.target_student_id ? Q.aluno(res.post.target_student_id) : null;
          var escopoMsg = res.post.visibility_scope === 'ALL'
            ? 'Publicado no mural público da turma.'
            : 'Post privado publicado para ' + (alvoAl ? U.primeiro(alvoAl.nome) : 'o aluno') + '.';
          E.app.toast(U.icon('check') + ' ' + escopoMsg);
          E.app.render({ keepScroll: true });
        },
        muralFiltroScope: function (el) {
          muralUI.filtros[role].scope = el.getAttribute('data-v');
          E.app.render({ keepScroll: true });
        },
        muralFiltroMedia: function (el) {
          muralUI.filtros[role].media = el.getAttribute('data-v');
          E.app.render({ keepScroll: true });
        },
        muralFiltroAluno: function (el) {
          muralUI.filtros[role].studentId = el.value;
          if (el.value !== 'todos') muralUI.filtros[role].scope = 'STUDENT_SPECIFIC';
          E.app.render({ keepScroll: true });
        },
        muralZoom: function (el) {
          muralUI.lightbox = {
            url: el.getAttribute('data-url'),
            title: el.getAttribute('data-title'),
            fileName: el.getAttribute('data-file')
          };
          E.app.render({ keepScroll: true });
        },
        muralCloseZoom: function () {
          muralUI.lightbox = null;
          E.app.render({ keepScroll: true });
        },
        muralStop: function (el, ev) { if (ev) ev.stopPropagation(); }
      },
      input: {
        muralTexto: function (el) { muralUI.drafts[role].texto = el.value; }
      }
    };
  }

  /* ================= 1. Mural da Professora (#/mural e #/mural/:alunoId) ================= */
  var hProf = handlers('professora');
  V.muralProf = {
    perfil: 'prof', tab: 'mural',
    render: function (alunoId) {
      var turmaId = E.turmaAtiva ? E.turmaAtiva.get('professora') : '4B';
      var turmaObj = Q.turma(turmaId);
      var profObj = turmaObj && turmaObj.prof ? Q.prof(turmaObj.prof) : null;
      var turmaLabel = turmaObj ? turmaObj.nome : '4º ano B';
      var profNome = profObj ? profObj.nome : 'Prof.ª Helena Duarte';

      if (alunoId !== muralUI.ultimoParamProf) {
        muralUI.ultimoParamProf = alunoId || null;
        if (alunoId && Q.aluno(alunoId)) {
          muralUI.drafts.professora.scope = 'STUDENT_SPECIFIC';
          muralUI.drafts.professora.targetStudentId = alunoId;
          muralUI.filtros.professora.scope = 'STUDENT_SPECIFIC';
          muralUI.filtros.professora.studentId = alunoId;
        } else if (!alunoId) {
          muralUI.drafts.professora.scope = 'ALL';
          muralUI.filtros.professora.scope = 'todos';
          muralUI.filtros.professora.studentId = 'todos';
        }
      }

      var viewer = { role: 'professora', id: profObj ? profObj.id : 'helena' };
      var filtroComTurma = Object.assign({}, muralUI.filtros.professora, { turmaId: turmaId });
      var posts = Q.postsVisiveis(viewer, filtroComTurma);
      var b = renderComposer('professora', { turmaId: turmaId });
      b += '<div class="row-between"><h3 class="sec-title">Feed do mural · ' + U.esc(turmaLabel) + '</h3><span class="muted sm">' + U.plural(posts.length, 'postagem', 'postagens') + '</span></div>';
      b += renderFiltros('professora', viewer, posts.length, { turmaId: turmaId });

      if (!posts.length) {
        b += '<p class="empty">Nenhuma postagem encontrada neste filtro.</p>';
      } else {
        b += '<div class="post-feed">' + posts.map(renderPostCard).join('') + '</div>';
      }
      b += renderLightbox();

      var alFoco = alunoId ? Q.aluno(alunoId) : null;
      return {
        titulo: alFoco ? 'Mural · ' + U.esc(U.primeiro(alFoco.nome)) : 'Mural da turma',
        sub: turmaLabel + ' · ' + profNome,
        back: alFoco ? '#/aluno/' + alFoco.id : null,
        body: b,
        explain: {
          passo: 'Agir',
          hip: ['Visibilidade controlada', 'a professora escolhe entre postar para Todos da turma ou para um Aluno específico — nunca vazando conteúdo individual para outras famílias.'],
          titulo: 'Mural com fotos, vídeos e documentos',
          texto: 'Ao criar uma postagem, escolha <b>Para Todos</b> (público para todas as famílias da turma) ou <b>Aluno específico</b> (privado apenas para os responsáveis daquele aluno, Professora e Gestão). Posts enviados por responsáveis aparecem aqui com <b>nome, parentesco e ID</b> do autor.'
        }
      };
    },
    on: hProf.on,
    input: hProf.input
  };

  /* ================= 2. Mural do Aluno / Responsável (#/portal/mural) ================= */
  var hAluno = handlers('responsavel');
  V.muralAluno = {
    perfil: 'aluno', tab: 'mural',
    render: function () {
      var ses = E.auth.atual();
      if (!ses) return V.portalLogin.render();
      var al = ses.aluno, resp = ses.responsavel, vinc = ses.vinculo;
      var viewer = { role: 'responsavel', responsavel_id: resp.id, aluno_id: al.id };
      var posts = Q.postsVisiveis(viewer, muralUI.filtros.responsavel);

      var b = E.portal.banner(ses);
      b += renderComposer('responsavel', { ses: ses });
      b += '<div class="row-between"><h3 class="sec-title">Mural de ' + U.esc(U.primeiro(al.nome)) + '</h3><span class="muted sm">' + U.plural(posts.length, 'postagem', 'postagens') + '</span></div>';
      b += renderFiltros('responsavel', viewer, posts.length, { ses: ses });

      if (!posts.length) {
        b += '<p class="empty">Nenhuma postagem visível neste filtro.</p>';
      } else {
        b += '<div class="post-feed">' + posts.map(renderPostCard).join('') + '</div>';
      }
      b += renderLightbox();

      return {
        titulo: 'Mural',
        sub: U.esc(al.nome) + ' · ' + U.esc(resp.nome) + ' (' + U.esc(vinc.parentesco) + ')',
        back: '#/portal',
        body: b,
        explain: {
          passo: 'Agir',
          hip: ['Isolamento entre famílias', 'posts de responsáveis são sempre privados ao aluno ativo — outras famílias jamais visualizam.'],
          titulo: 'Mural na Sessão Aluno',
          texto: 'O responsável vê apenas posts <b>Públicos da turma</b> e posts <b>Privados do aluno selecionado</b> (incluindo os enviados por outros responsáveis do mesmo aluno, como Pai, Mãe ou Avó). Experimente alternar entre <b>Lucas</b> e <b>Mariana</b> (ou trocar para <b>Débora</b>, mãe de Valentina) para comprovar o isolamento.'
        }
      };
    },
    on: Object.assign({}, hAluno.on, {
      portalTrocarResp: function () { E.app.go('#/portal/login'); },
      portalSelAluno: function (el) { V.portalHome.on.portalSelAluno(el); },
      portalEntrarForm: function () { V.portalLogin.on.portalEntrarForm(); },
      portalEntrarRapido: function (el) { V.portalLogin.on.portalEntrarRapido(el); }
    }),
    input: Object.assign({}, hAluno.input, {
      plEmail: function (el) { V.portalLogin.input.plEmail(el); },
      plPin: function (el) { V.portalLogin.input.plPin(el); }
    })
  };

  /* ================= 3. Mural da Gestão (#/gestao/mural) ================= */
  var hGestao = handlers('gestao');
  V.muralGestao = {
    perfil: 'gestao',
    render: function () {
      var viewer = { role: 'gestao', id: 'marta' };
      var todos = Q.postsVisiveis(viewer, {});
      var posts = Q.postsVisiveis(viewer, muralUI.filtros.gestao);
      var nPub = todos.filter(function (p) { return p.visibility_scope === 'ALL'; }).length;
      var nPriv = todos.filter(function (p) { return p.visibility_scope === 'STUDENT_SPECIFIC'; }).length;
      var nFam = todos.filter(function (p) { return p.author_role === 'responsavel'; }).length;

      var b = E.gestaoHead('Mural e postagens', 'Feed auditado da escola · textos, fotos, vídeos e documentos com controle estrito de visibilidade', 'mural');
      b += E.hipStrip('Agir', 'Privacidade + Autoria', 'a gestão publica comunicados gerais ou individuais e audita todas as postagens entre professoras e responsáveis.');

      b += '<div class="kpis k3">' +
        '<div class="kpi-card"><div class="kc-lbl">' + U.icon('globe', 'ic-xs') + 'Posts públicos (turma / escola)</div><div class="kc-val">' + nPub + '</div><div class="kc-sub">visíveis a todos os responsáveis</div></div>' +
        '<div class="kpi-card"><div class="kc-lbl">' + U.icon('lock', 'ic-xs') + 'Posts privados por aluno</div><div class="kc-val">' + nPriv + '</div><div class="kc-sub">isolados por vínculo familiar N:N</div></div>' +
        '<div class="kpi-card"><div class="kc-lbl">' + U.icon('shield', 'ic-xs') + 'Postagens de responsáveis</div><div class="kc-val">' + nFam + '</div><div class="kc-sub">com ID e vínculo auditados</div></div>' +
        '</div>';

      b += '<div class="g-mural">';
      b += '<div class="gm-side">' + renderComposer('gestao') + '</div>';
      b += '<div class="gm-main">';
      b += renderFiltros('gestao', viewer, posts.length);
      if (!posts.length) {
        b += '<section class="card"><p class="empty">Nenhuma postagem encontrada neste filtro.</p></section>';
      } else {
        b += '<div class="post-feed">' + posts.map(renderPostCard).join('') + '</div>';
      }
      b += '</div></div>';
      b += renderLightbox();

      return { titulo: 'Mural e postagens', body: b };
    },
    on: hGestao.on,
    input: hGestao.input
  };
})();
