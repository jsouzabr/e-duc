/* e-DUC · Exportação em PDF do Dossiê Completo de Transição e Encerramento Anual (jsPDF + AutoTable) */
(function () {
  'use strict';
  var E = window.EDUC, U = E.u, Q = E.q, S = E.SEED;

  var COR = {
    tealDark: [13, 107, 99],
    teal: [15, 138, 128],
    tealBg: [235, 247, 245],
    tealBorder: [184, 224, 217],
    navy: [20, 33, 61],
    slate: [51, 65, 85],
    muted: [100, 116, 139],
    line: [216, 224, 234],
    softBg: [246, 249, 252],
    white: [255, 255, 255],
    red: [185, 28, 28],
    redBg: [254, 242, 242],
    amber: [180, 83, 9],
    amberBg: [255, 251, 235]
  };

  function limparNomeArquivo(nome) {
    var base = String(nome || 'Aluno')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return base || 'Aluno';
  }

  function nomeArquivo(aluno, ano) {
    return 'Dossie_Transicao_' + limparNomeArquivo(aluno && aluno.nome) + '_' + (ano || 2026) + '.pdf';
  }

  function fmtNota(v) {
    return (typeof v === 'number' && !isNaN(v)) ? v.toFixed(1).replace('.', ',') : '—';
  }

  function dataHoraEmissao() {
    var d = new Date();
    var dd = U.pad(d.getDate()), mm = U.pad(d.getMonth() + 1), yyyy = d.getFullYear();
    var hh = U.pad(d.getHours()), mi = U.pad(d.getMinutes());
    return dd + '/' + mm + '/' + yyyy + ' às ' + hh + ':' + mi;
  }

  function cicloRotulo(ciclo) {
    if (ciclo === 'recebido') return 'Recebido pelo próximo professor';
    if (ciclo === 'consolidado') return 'Consolidado · Pronto para recebimento';
    return 'Em preparação';
  }

  function statusFechRotulo(st) {
    if (st === 'concluido') return 'Publicado';
    if (st === 'revisao') return 'Em rascunho';
    return 'Pendente';
  }

  function textoLimpo(s) {
    return String(s || '')
      .replace(/\r\n/g, '\n')
      .replace(/\u2022/g, '-')
      .replace(/\u2192/g, '->')
      .trim();
  }

  function podeExportar(alunoId, role) {
    var al = Q.aluno(alunoId);
    if (!al) return false;
    if (role === 'professora' || role === 'gestao') return true;
    if (role === 'responsavel') {
      var ses = E.auth && E.auth.atual ? E.auth.atual() : null;
      if (!ses || ses.aluno.id !== alunoId || !Q.vinculo(ses.responsavel.id, alunoId)) return false;
      var fFinal = E.fechamento.get(alunoId, 'FINAL');
      return fFinal.status === 'concluido';
    }
    return false;
  }

  function obterJsPDF() {
    if (window.jspdf && window.jspdf.jsPDF) return window.jspdf.jsPDF;
    if (typeof window.jsPDF === 'function') return window.jsPDF;
    return null;
  }

  function gerar(alunoId, opts) {
    opts = opts || {};
    var role = opts.role || 'professora';
    var isResp = role === 'responsavel';
    var al = Q.aluno(alunoId);
    if (!al) return { ok: false, erro: 'Aluno não encontrado.' };

    if (!podeExportar(alunoId, role)) {
      var sesNeg = E.auth && E.auth.atual ? E.auth.atual() : null;
      E.store.logAcesso(
        'Tentativa de exportar Dossiê em PDF sem permissão — negado',
        al.nome,
        false,
        sesNeg ? sesNeg.responsavel.nome : (opts.actorName || 'Usuário'),
        isResp ? 'Responsável' : 'Desconhecido',
        { negado: true, responsavel_id: sesNeg ? sesNeg.responsavel.id : null }
      );
      return {
        ok: false,
        erro: isResp
          ? 'O Fechamento Final ainda não foi publicado pela escola para exportação.'
          : 'Sem permissão para exportar este dossiê.'
      };
    }

    var JsPDF = obterJsPDF();
    if (!JsPDF) {
      return { ok: false, erro: 'Biblioteca de geração de PDF não carregada. Recarregue a página e tente novamente.' };
    }

    var doc = new JsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    var PAGE_W = doc.internal.pageSize.getWidth();
    var PAGE_H = doc.internal.pageSize.getHeight();
    var M = 15;
    var CW = PAGE_W - M * 2;
    var BOTTOM_LIMIT = PAGE_H - 20;
    var anoLetivo = 2026;
    var escolaNome = (S.escola && S.escola.nome) || 'Colégio Horizonte';
    var emitidoEm = dataHoraEmissao();

    var turma = Q.turma(al.turma);
    var prof = turma ? Q.prof(turma.prof) : { nome: 'Professora Regente' };
    var respsAl = Q.responsaveisDoAluno(al.id);
    var fFinal = E.fechamento.get(al.id, 'FINAL');
    var dossie = E.fechamento.getDossie(al.id);
    var meta = dossie.meta;
    var talData = E.talentos.listar(al.id);
    var talentosValidados = (talData.itens || []).filter(function (t) { return t.validado !== false; });
    var bol = E.notas && E.notas.boletimAluno ? E.notas.boletimAluno(al.id) : null;
    var pa = Q.resumoPresencaAluno ? Q.resumoPresencaAluno(al.id) : null;

    var y = 0;

    function desenharHeaderContinuacao() {
      doc.setFillColor(COR.tealDark[0], COR.tealDark[1], COR.tealDark[2]);
      doc.rect(0, 0, PAGE_W, 11, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(escolaNome + '  |  e-DUC', M, 7.2);
      doc.setFont('helvetica', 'normal');
      doc.text('Dossiê de Transição e Encerramento ' + anoLetivo + ' · ' + al.nome, PAGE_W - M, 7.2, { align: 'right' });
      y = 18;
    }

    function garantirEspaco(alturaNecessaria) {
      if (y + alturaNecessaria > BOTTOM_LIMIT) {
        doc.addPage();
        desenharHeaderContinuacao();
        return true;
      }
      return false;
    }

    function tituloSecao(numero, titulo, subtitulo) {
      garantirEspaco(16);
      doc.setFillColor(COR.tealDark[0], COR.tealDark[1], COR.tealDark[2]);
      doc.roundedRect(M, y, 6.2, 6.2, 1.4, 1.4, 'F');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text(String(numero), M + 3.1, y + 4.4, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(COR.navy[0], COR.navy[1], COR.navy[2]);
      doc.text(titulo, M + 9, y + 4.6);

      if (subtitulo) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
        doc.text(subtitulo, PAGE_W - M, y + 4.4, { align: 'right' });
      }

      y += 8;
      doc.setDrawColor(COR.tealBorder[0], COR.tealBorder[1], COR.tealBorder[2]);
      doc.setLineWidth(0.35);
      doc.line(M, y, PAGE_W - M, y);
      y += 4.5;
    }

    /* ================= 1. CABEÇALHO INSTITUCIONAL ================= */
    doc.setFillColor(COR.tealDark[0], COR.tealDark[1], COR.tealDark[2]);
    doc.rect(0, 0, PAGE_W, 33, 'F');
    doc.setFillColor(COR.teal[0], COR.teal[1], COR.teal[2]);
    doc.rect(0, 33, PAGE_W, 2, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(196, 241, 234);
    doc.text(escolaNome.toUpperCase() + '  ·  PLATAFORMA e-DUC', M, 10.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.text('Dossiê de Transição e Encerramento Anual', M, 19.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(225, 244, 241);
    doc.text('Ano Letivo ' + anoLetivo + '  ·  Ensino Fundamental I  ·  Emitido em ' + emitidoEm, M, 26.5);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(255, 255, 255);
    var viaTxt = isResp ? 'VIA DA FAMÍLIA (SOMENTE LEITURA)' : 'VIA PEDAGÓGICA / INSTITUCIONAL';
    doc.text(viaTxt, PAGE_W - M, 10.5, { align: 'right' });

    y = 41;

    /* ================= 2. IDENTIFICAÇÃO DO ALUNO ================= */
    tituloSecao(1, 'Identificação do Aluno e Status do Ciclo', meta.origemTurma + ' -> ' + meta.destinoTurma);

    var listaResps = respsAl.length
      ? respsAl.map(function (x) { return x.responsavel.nome + ' (' + x.vinculo.parentesco + ')'; }).join('; ')
      : (al.resp + ' (' + al.respRel + ')');
    var linhasResp = doc.splitTextToSize(listaResps, CW - 8);
    var idCardH = 26 + (linhasResp.length * 4.3);
    garantirEspaco(idCardH + 4);

    doc.setFillColor(COR.softBg[0], COR.softBg[1], COR.softBg[2]);
    doc.setDrawColor(COR.line[0], COR.line[1], COR.line[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(M, y, CW, idCardH, 2.5, 2.5, 'FD');

    var col2X = M + CW * 0.54;
    var cy = y + 6;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
    doc.text('ALUNO(A)', M + 4, cy);
    doc.text('TURMA ATUAL / TRANSIÇÃO', col2X, cy);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(COR.navy[0], COR.navy[1], COR.navy[2]);
    doc.text(al.nome, M + 4, cy + 4.8);
    doc.setFontSize(9.5);
    doc.text((turma ? turma.nome : al.turma) + ' -> ' + meta.destinoTurma, col2X, cy + 4.8);

    cy += 11.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
    doc.text('ANO DE INGRESSO / PROFESSORA REGENTE', M + 4, cy);
    doc.text('STATUS DO DOSSIÊ / FECHAMENTO FINAL', col2X, cy);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.8);
    doc.setTextColor(COR.slate[0], COR.slate[1], COR.slate[2]);
    doc.text('Na escola desde ' + al.desde + '  ·  ' + prof.nome, M + 4, cy + 4.3);
    doc.setTextColor(COR.tealDark[0], COR.tealDark[1], COR.tealDark[2]);
    doc.text(cicloRotulo(dossie.ciclo_status) + '  (' + statusFechRotulo(fFinal.status) + ')', col2X, cy + 4.3);

    cy += 9.5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
    doc.text('RESPONSÁVEIS LEGAIS VINCULADOS', M + 4, cy);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(COR.navy[0], COR.navy[1], COR.navy[2]);
    doc.text(linhasResp, M + 4, cy + 4.2);

    y += idCardH + 7;

    /* ================= 3. BOLETIM CONSOLIDADO (NOTAS) ================= */
    var minAprov = bol && bol.cfg ? bol.cfg.mediaAprovacao : 6.0;
    tituloSecao(2, 'Boletim Consolidado (Notas Anuais)', 'Média mínima: ' + fmtNota(minAprov));

    if (bol && bol.linhas && bol.linhas.length && typeof doc.autoTable === 'function') {
      var headRow = ['Disciplina', '1º Bim', '2º Bim', '3º Bim', '4º Bim', 'Média Final', 'Situação'];
      var bodyRows = bol.linhas.map(function (lin) {
        var b1 = lin.periodos && lin.periodos[1] ? lin.periodos[1].media : null;
        var b2 = lin.periodos && lin.periodos[2] ? lin.periodos[2].media : null;
        var b3 = lin.periodos && lin.periodos[3] ? lin.periodos[3].media : null;
        var b4 = lin.periodos && lin.periodos[4] ? lin.periodos[4].media : null;
        var mf = lin.mediaFinal;
        var sit = mf === null ? '—' : (mf < minAprov ? 'Atenção' : 'Adequado');
        return [lin.subject.name, fmtNota(b1), fmtNota(b2), fmtNota(b3), fmtNota(b4), fmtNota(mf), sit];
      });
      bodyRows.push([
        'MÉDIA GERAL ANUAL',
        '—', '—', '—', '—',
        fmtNota(bol.mediaGeral),
        bol.mediaGeral === null ? '—' : (bol.mediaGeral < minAprov ? 'Abaixo da média' : 'Na média')
      ]);

      doc.autoTable({
        startY: y,
        head: [headRow],
        body: bodyRows,
        margin: { left: M, right: M, top: 18, bottom: 20 },
        rowPageBreak: 'avoid',
        showHead: 'everyPage',
        theme: 'grid',
        styles: {
          font: 'helvetica',
          fontSize: 8.4,
          cellPadding: 2.6,
          textColor: COR.navy,
          lineColor: COR.line,
          lineWidth: 0.25,
          valign: 'middle'
        },
        headStyles: {
          fillColor: COR.tealDark,
          textColor: COR.white,
          fontStyle: 'bold',
          halign: 'center'
        },
        columnStyles: {
          0: { halign: 'left', cellWidth: 58, fontStyle: 'bold' },
          1: { halign: 'center' },
          2: { halign: 'center' },
          3: { halign: 'center' },
          4: { halign: 'center' },
          5: { halign: 'center', fontStyle: 'bold' },
          6: { halign: 'center', cellWidth: 28 }
        },
        didParseCell: function (data) {
          if (data.section === 'head' && data.column.index === 0) {
            data.cell.styles.halign = 'left';
          }
          if (data.section === 'body') {
            var isSummaryRow = data.row.index === bodyRows.length - 1;
            if (isSummaryRow) {
              data.cell.styles.fillColor = COR.tealBg;
              data.cell.styles.fontStyle = 'bold';
            }
            if (data.column.index >= 1 && data.column.index <= 5) {
              var numStr = String(data.cell.raw || '').replace(',', '.');
              var numVal = parseFloat(numStr);
              if (!isNaN(numVal) && numVal < minAprov) {
                data.cell.styles.textColor = COR.red;
                data.cell.styles.fillColor = COR.redBg;
                data.cell.styles.fontStyle = 'bold';
              }
            }
            if (data.column.index === 6 && (data.cell.raw === 'Atenção' || data.cell.raw === 'Abaixo da média')) {
              data.cell.styles.textColor = COR.red;
              data.cell.styles.fillColor = COR.redBg;
              data.cell.styles.fontStyle = 'bold';
            }
          }
        },
        didDrawPage: function (data) {
          if (data.pageNumber > 1) {
            doc.setFillColor(COR.tealDark[0], COR.tealDark[1], COR.tealDark[2]);
            doc.rect(0, 0, PAGE_W, 11, 'F');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(255, 255, 255);
            doc.text(escolaNome + '  |  e-DUC', M, 7.2);
            doc.setFont('helvetica', 'normal');
            doc.text('Dossiê de Transição e Encerramento ' + anoLetivo + ' · ' + al.nome, PAGE_W - M, 7.2, { align: 'right' });
          }
        }
      });
      y = doc.lastAutoTable.finalY + 7;
    } else {
      garantirEspaco(10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
      doc.text('Nenhuma avaliação consolidada registrada até o momento.', M, y + 4);
      y += 10;
    }

    /* ================= 4. RESUMO DE FREQUÊNCIA E ASSIDUIDADE ================= */
    tituloSecao(3, 'Resumo de Frequência e Assiduidade', 'Chamada escolar ' + anoLetivo);

    var diasReg = pa ? pa.dias : 0;
    var pctFreq = pa && pa.dias ? Math.round(pa.taxa * 100) : null;
    var kpisFreq = [
      { lbl: 'FREQUÊNCIA ANUAL', val: pctFreq !== null ? (pctFreq + '%') : '—', alert: pctFreq !== null && pctFreq < 80 },
      { lbl: 'DIAS REGISTRADOS', val: String(diasReg) },
      { lbl: 'PRESENÇAS (P)', val: String(pa ? pa.presentes : 0) },
      { lbl: 'FALTAS (F)', val: String(pa ? pa.faltas : 0), alert: pa && pa.faltas >= 3 },
      { lbl: 'ATRASOS (A) / JUST. (J)', val: (pa ? pa.atrasos : 0) + ' A  ·  ' + (pa ? pa.justificadas : 0) + ' J' }
    ];
    garantirEspaco(22);
    var boxGap = 2.5;
    var boxW = (CW - boxGap * (kpisFreq.length - 1)) / kpisFreq.length;
    kpisFreq.forEach(function (k, idx) {
      var bx = M + idx * (boxW + boxGap);
      doc.setFillColor(k.alert ? COR.redBg[0] : COR.softBg[0], k.alert ? COR.redBg[1] : COR.softBg[1], k.alert ? COR.redBg[2] : COR.softBg[2]);
      doc.setDrawColor(COR.line[0], COR.line[1], COR.line[2]);
      doc.setLineWidth(0.25);
      doc.roundedRect(bx, y, boxW, 15.5, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(6.5);
      doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
      doc.text(k.lbl, bx + boxW / 2, y + 5, { align: 'center' });

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(k.alert ? COR.red[0] : COR.navy[0], k.alert ? COR.red[1] : COR.navy[1], k.alert ? COR.red[2] : COR.navy[2]);
      doc.text(k.val, bx + boxW / 2, y + 12, { align: 'center' });
    });
    y += 22;

    /* ================= 5. TALENTOS E POTENCIALIDADES OBSERVADAS ================= */
    tituloSecao(4, 'Talentos e Potencialidades Observadas', talentosValidados.length + ' ' + (talentosValidados.length === 1 ? 'insight validado' : 'insights validados'));

    if (!talentosValidados.length) {
      garantirEspaco(10);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
      doc.text('Nenhum talento validado registrado para este ciclo.', M, y + 4);
      y += 10;
    } else {
      talentosValidados.forEach(function (t) {
        var justLinhas = doc.splitTextToSize(textoLimpo(t.justificativa || ''), CW - 10);
        var cardH = 12.5 + justLinhas.length * 4.1;
        garantirEspaco(cardH + 3.5);

        doc.setFillColor(COR.tealBg[0], COR.tealBg[1], COR.tealBg[2]);
        doc.setDrawColor(COR.tealBorder[0], COR.tealBorder[1], COR.tealBorder[2]);
        doc.setLineWidth(0.3);
        doc.roundedRect(M, y, CW, cardH, 2.2, 2.2, 'FD');

        doc.setFillColor(COR.teal[0], COR.teal[1], COR.teal[2]);
        doc.rect(M, y, 2.2, cardH, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(COR.navy[0], COR.navy[1], COR.navy[2]);
        doc.text(textoLimpo(t.titulo), M + 5.5, y + 5.8);

        var tagRight = textoLimpo((t.categoria || 'Destaque') + (t.fonte ? '  ·  ' + t.fonte : ''));
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.3);
        doc.setTextColor(COR.tealDark[0], COR.tealDark[1], COR.tealDark[2]);
        doc.text(tagRight, PAGE_W - M - 4, y + 5.6, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.5);
        doc.setTextColor(COR.slate[0], COR.slate[1], COR.slate[2]);
        doc.text(justLinhas, M + 5.5, y + 10.6);

        y += cardH + 3.2;
      });
      y += 3;
    }

    /* ================= 6. SÍNTESE DOS PARECERES PEDAGÓGICOS ================= */
    tituloSecao(5, 'Síntese dos Pareceres Pedagógicos', '1º ao 4º Bimestre e Fechamento Final');

    function desenharBlocoTexto(rotulo, metaDireita, corpo, optsBloco) {
      optsBloco = optsBloco || {};
      var txt = textoLimpo(corpo);
      if (!txt) return;
      var linhas = doc.splitTextToSize(txt, CW - 9);
      var hBox = 11 + linhas.length * 4.1;
      garantirEspaco(hBox + 3.5);

      var bg = optsBloco.bg || COR.white;
      var border = optsBloco.border || COR.line;
      var accent = optsBloco.accent || COR.tealDark;

      doc.setFillColor(bg[0], bg[1], bg[2]);
      doc.setDrawColor(border[0], border[1], border[2]);
      doc.setLineWidth(0.3);
      doc.roundedRect(M, y, CW, hBox, 2, 2, 'FD');

      doc.setFillColor(accent[0], accent[1], accent[2]);
      doc.rect(M, y, 2, hBox, 'F');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.8);
      doc.setTextColor(COR.navy[0], COR.navy[1], COR.navy[2]);
      doc.text(rotulo, M + 5, y + 5.4);

      if (metaDireita) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.5);
        doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
        doc.text(metaDireita, PAGE_W - M - 3.5, y + 5.4, { align: 'right' });
      }

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.4);
      doc.setTextColor(COR.slate[0], COR.slate[1], COR.slate[2]);
      doc.text(linhas, M + 5, y + 10);
      y += hBox + 3.2;
    }

    ['1', '2', '3', '4'].forEach(function (bId) {
      var per = E.fechamento.periodoInfo(bId);
      var fb = E.fechamento.get(al.id, bId);
      /* RBAC: Responsáveis nunca visualizam rascunhos de bimestres não publicados */
      if (isResp && fb.status !== 'concluido') return;
      if (fb.status === 'pendente' && !fb.sintese && !fb.observacoes) return;
      var txtSint = fb.sintese || E.fechamento.sinteseSugerida(al.id, bId);
      if (fb.observacoes) txtSint += '\nObservações de desenvolvimento: ' + fb.observacoes;
      var metaB = statusFechRotulo(fb.status) + (fb.data ? ' · ' + U.dataBR(fb.data) : '');
      desenharBlocoTexto(per.nome, metaB, txtSint, { bg: COR.softBg, border: COR.line, accent: COR.teal });
    });

    /* Parecer Conclusivo do Fechamento Final */
    var sintFinal = fFinal.sintese || E.fechamento.sinteseSugerida(al.id, 'FINAL');
    if (fFinal.observacoes) sintFinal += '\nObservações finais: ' + fFinal.observacoes;
    desenharBlocoTexto(
      'Parecer Conclusivo · Fechamento Final',
      statusFechRotulo(fFinal.status) + (fFinal.data ? ' · ' + U.dataBR(fFinal.data) : ''),
      sintFinal,
      { bg: COR.tealBg, border: COR.tealBorder, accent: COR.tealDark }
    );

    var devFinal = fFinal.devolutiva || E.fechamento.devolutivaSugerida(al.id, 'FINAL');
    if (devFinal) {
      desenharBlocoTexto('Devolutiva Anual à Família', 'Comunicação oficial', devFinal, { bg: COR.white, border: COR.line, accent: COR.teal });
    }

    /* ================= 6B. DOSSIÊ PEDAGÓGICO DE TRANSIÇÃO (SOMENTE PROFESSOR E GESTÃO) ================= */
    if (!isResp) {
      y += 2;
      tituloSecao(6, 'Dossiê Pedagógico de Transição (Uso Interno)', meta.origemTurma + ' -> ' + meta.destinoTurma);
      if (dossie.resumo) desenharBlocoTexto('Resumo da trajetória escolar', 'Histórico acumulado', dossie.resumo, { bg: COR.softBg, border: COR.line, accent: COR.navy });
      if (dossie.funciona) desenharBlocoTexto('O que funciona com o aluno', 'Estratégias pedagógicas', dossie.funciona, { bg: COR.tealBg, border: COR.tealBorder, accent: COR.teal });
      if (dossie.atencoes) desenharBlocoTexto('Pontos de atenção', 'Acompanhamento 2027', dossie.atencoes, { bg: COR.amberBg, border: [246, 211, 138], accent: COR.amber });
      if (dossie.pendencias) desenharBlocoTexto('Pendências e combinados para 2027', 'Continuidade', dossie.pendencias, { bg: COR.softBg, border: COR.line, accent: COR.navy });
      if (dossie.saude && dossie.saude.trim() && dossie.saude.toLowerCase().indexOf('nenhum cuidado') !== 0) {
        desenharBlocoTexto('Saúde e cuidados (Dado sensível · LGPD)', 'Restrito à equipe escolar', dossie.saude, { bg: COR.redBg, border: [245, 198, 198], accent: COR.red });
      }
    }

    /* ================= 7. TRILHA DE AUDITORIA E ASSINATURAS ================= */
    var secNumAudit = isResp ? 6 : 7;
    y += 2;
    tituloSecao(secNumAudit, 'Trilha de Auditoria e Assinaturas', 'Registro oficial e-DUC');

    var linhasAudit = [];
    linhasAudit.push('Preparação / Publicação: ' + (fFinal.publicado_por || dossie.consolidado_por || prof.nome) +
      (fFinal.data ? ' (publicado em ' + U.dataBR(fFinal.data) + ')' : (dossie.consolidado_em ? ' (consolidado em ' + U.dataBR(dossie.consolidado_em) + ')' : ' (em elaboração)')));
    if (!isResp) {
      linhasAudit.push('Recebimento (Próximo Professor / Gestão): ' +
        (dossie.ciclo_status === 'recebido'
          ? (dossie.recebido_por || meta.profRecebe) + (dossie.recebido_em ? ' em ' + U.dataBR(dossie.recebido_em) + ' às ' + String(dossie.recebido_em).slice(11, 16) : '')
          : 'Aguardando confirmação de recebimento (' + meta.profRecebe + ')'));
    }

    var cienciaFinal = fFinal.ciencia_por || [];
    if (cienciaFinal.length) {
      cienciaFinal.forEach(function (c) {
        linhasAudit.push('Ciência do Fechamento Final: ' + c.nome + ' (' + c.parentesco + ' · ID ' + c.responsavel_id + ') em ' + U.dataBR(c.quando) + ' às ' + String(c.quando).slice(11, 16));
      });
    } else {
      linhasAudit.push('Ciência do Fechamento Final: Aguardando confirmação dos responsáveis.');
    }

    /* Também lista confirmações bimestrais recentes para rastreabilidade completa */
    var ciBims = [];
    ['1', '2', '3', '4'].forEach(function (bId) {
      var fb = E.fechamento.get(al.id, bId);
      if (fb.ciencia_por && fb.ciencia_por.length) {
        var per = E.fechamento.periodoInfo(bId);
        var nomes = fb.ciencia_por.map(function (c) { return c.nome + ' (' + c.parentesco + ', ' + U.dataBR(c.quando) + ')'; }).join('; ');
        ciBims.push(per.curto + ': ' + nomes);
      }
    });
    if (ciBims.length) {
      linhasAudit.push('Ciências bimestrais registradas: ' + ciBims.join(' | '));
    }

    var auditWrapped = [];
    linhasAudit.forEach(function (ln) {
      doc.splitTextToSize('• ' + textoLimpo(ln), CW - 9).forEach(function (w) { auditWrapped.push(w); });
    });

    var auditBoxH = 10 + auditWrapped.length * 4.1;
    var signH = 26;
    garantirEspaco(auditBoxH + signH + 6);

    doc.setFillColor(COR.softBg[0], COR.softBg[1], COR.softBg[2]);
    doc.setDrawColor(COR.line[0], COR.line[1], COR.line[2]);
    doc.setLineWidth(0.3);
    doc.roundedRect(M, y, CW, auditBoxH, 2.2, 2.2, 'FD');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.1);
    doc.setTextColor(COR.slate[0], COR.slate[1], COR.slate[2]);
    doc.text(auditWrapped, M + 4.5, y + 6);
    y += auditBoxH + 14;

    /* Linhas de assinatura institucional */
    var sigGap = 8;
    var sigW = (CW - sigGap * 2) / 3;
    var sigLabels = [
      { nome: prof.nome, cargo: 'Professora Regente' },
      { nome: 'Marta Azevedo', cargo: 'Direção / Coordenação' },
      { nome: respsAl.length ? respsAl[0].responsavel.nome : al.resp, cargo: 'Responsável Legal' }
    ];
    sigLabels.forEach(function (sg, idx) {
      var sx = M + idx * (sigW + sigGap);
      doc.setDrawColor(COR.muted[0], COR.muted[1], COR.muted[2]);
      doc.setLineWidth(0.3);
      doc.line(sx, y, sx + sigW, y);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.8);
      doc.setTextColor(COR.navy[0], COR.navy[1], COR.navy[2]);
      doc.text(sg.nome, sx + sigW / 2, y + 4.2, { align: 'center' });
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7);
      doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
      doc.text(sg.cargo, sx + sigW / 2, y + 7.8, { align: 'center' });
    });

    /* Rodapé paginado em TODAS as páginas */
    var totalPaginas = doc.internal.getNumberOfPages();
    for (var pg = 1; pg <= totalPaginas; pg++) {
      doc.setPage(pg);
      doc.setDrawColor(COR.line[0], COR.line[1], COR.line[2]);
      doc.setLineWidth(0.25);
      doc.line(M, PAGE_H - 13.5, PAGE_W - M, PAGE_H - 13.5);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(COR.muted[0], COR.muted[1], COR.muted[2]);
      doc.text(escolaNome + '  ·  e-DUC  ·  Dossiê de Transição ' + anoLetivo + '  ·  Emitido em ' + emitidoEm, M, PAGE_H - 8.8);
      doc.setFont('helvetica', 'bold');
      doc.text('Página ' + pg + ' de ' + totalPaginas, PAGE_W - M, PAGE_H - 8.8, { align: 'right' });
    }

    var arquivo = nomeArquivo(al, anoLetivo);

    /* Registro auditado da exportação */
    var sesAtual = isResp && E.auth && E.auth.atual ? E.auth.atual() : null;
    var sesGeral = E.auth && E.auth.sessao ? E.auth.sessao() : null;
    var quemLog = isResp && sesAtual
      ? sesAtual.responsavel.nome
      : (opts.actorName || (sesGeral && sesGeral.user && sesGeral.user.nome) || (role === 'gestao' ? 'Marta Azevedo' : 'Prof.ª Helena Duarte'));
    var perfilLog = isResp && sesAtual
      ? ('Responsável · ' + sesAtual.vinculo.parentesco)
      : (role === 'gestao' ? 'Direção' : 'Professora');
    var temSaude = !isResp && !!(dossie.saude && dossie.saude.trim() && dossie.saude.toLowerCase().indexOf('nenhum cuidado') !== 0);

    E.store.logAcesso(
      'Exportou Dossiê de Transição em PDF (' + arquivo + ')',
      al.nome + ' (' + (turma ? turma.nome : al.turma) + ')',
      temSaude,
      quemLog,
      perfilLog,
      sesAtual ? { responsavel_id: sesAtual.responsavel.id } : null
    );

    if (!opts.dryRun) {
      doc.save(arquivo);
    }

    return {
      ok: true,
      filename: arquivo,
      pages: totalPaginas,
      doc: opts.dryRun ? doc : null
    };
  }

  E.pdfExport = {
    nomeArquivo: nomeArquivo,
    podeExportar: podeExportar,
    gerar: gerar
  };
})();
