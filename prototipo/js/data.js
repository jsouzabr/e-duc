/* e-DUC · Protótipo — dados fictícios (Colégio Horizonte).
   Todos os nomes, turmas e registros abaixo são inventados. */
window.EDUC = window.EDUC || {};

EDUC.SEED = (function () {
  'use strict';

  var HOJE = '2026-12-03'; // quinta-feira (data simulada do protótipo)

  var professoras = {
    helena:   { nome: 'Prof.ª Helena Duarte',     curto: 'Helena' },
    patricia: { nome: 'Prof.ª Patrícia Nunes',    curto: 'Patrícia' },
    renata:   { nome: 'Prof.ª Renata Campos',     curto: 'Renata' },
    sandra:   { nome: 'Prof.ª Sandra Moreti',     curto: 'Sandra' },
    juliana:  { nome: 'Prof.ª Juliana Prado',     curto: 'Juliana' },
    fernanda: { nome: 'Prof.ª Fernanda Rios',     curto: 'Fernanda' },
    carla:    { nome: 'Prof.ª Carla Mendes (reforço)', curto: 'Carla' },
    tania:    { nome: 'Prof.ª Tânia Albuquerque', curto: 'Tânia' },
    luciana:  { nome: 'Prof.ª Luciana Freire',    curto: 'Luciana' },
    debora:   { nome: 'Prof.ª Débora Lins',       curto: 'Débora' },
    cristina: { nome: 'Prof.ª Cristina Valente',  curto: 'Cristina' },
    aline:    { nome: 'Prof.ª Aline Macedo',      curto: 'Aline' },
    roberta:  { nome: 'Prof.ª Roberta Guimarães', curto: 'Roberta' }
  };

  var escola = {
    nome: 'Colégio Horizonte',
    diretora: 'Marta Azevedo',
    coordenadora: 'Sílvia Rangel',
    semana: { ini: '2026-11-30', fim: '2026-12-04' },
    trimestre: { nome: '3º trimestre de 2026', ini: '2026-08-16', fim: '2026-12-18' }
  };

  /* Turmas de 2026 — estatísticas da semana para o painel da gestão.
     4º A e 4º B são calculadas ao vivo a partir dos registros. */
  var turmas = [
    { id: '1A', nome: '1º ano A', prof: 'tania',    alunos: 20, regSemana: 31, comRegistro: 16, atencao: 1, fech: 15, dossies: 10, ultimo: '2026-12-03' },
    { id: '1B', nome: '1º ano B', prof: 'luciana',  alunos: 20, regSemana: 0,  comRegistro: 0,  atencao: 0, fech: 4,  dossies: 0,  ultimo: '2026-11-12' },
    { id: '2A', nome: '2º ano A', prof: 'renata',   alunos: 23, regSemana: 38, comRegistro: 20, atencao: 2, fech: 18, dossies: 12, ultimo: '2026-12-03' },
    { id: '2B', nome: '2º ano B', prof: 'sandra',   alunos: 22, regSemana: 27, comRegistro: 16, atencao: 1, fech: 20, dossies: 15, ultimo: '2026-12-02' },
    { id: '3A', nome: '3º ano A', prof: 'fernanda', alunos: 24, regSemana: 42, comRegistro: 21, atencao: 3, fech: 24, dossies: 20, ultimo: '2026-12-03' },
    { id: '3B', nome: '3º ano B', prof: 'juliana',  alunos: 23, regSemana: 35, comRegistro: 19, atencao: 2, fech: 17, dossies: 9,  ultimo: '2026-12-03' },
    { id: '4A', nome: '4º ano A', prof: 'patricia', alunos: 24, live: true, fech: 17, ultimo: null },
    { id: '4B', nome: '4º ano B', prof: 'helena',   alunos: 24, live: true, ultimo: null },
    { id: '5A', nome: '5º ano A', prof: 'debora',   alunos: 23, regSemana: 22, comRegistro: 15, atencao: 2, fech: 11, dossies: 6,  ultimo: '2026-12-02' },
    { id: '5B', nome: '5º ano B', prof: 'cristina', alunos: 24, regSemana: 19, comRegistro: 13, atencao: 1, fech: 9,  dossies: 4,  ultimo: '2026-12-01' },
    { id: '6A', nome: '6º ano A', prof: 'aline',    alunos: 20, regSemana: 0,  comRegistro: 0,  atencao: 0, fech: 3,  dossies: 0,  ultimo: '2026-10-29' },
    { id: '6B', nome: '6º ano B', prof: 'roberta',  alunos: 19, regSemana: 12, comRegistro: 9,  atencao: 1, fech: 14, dossies: 7,  ultimo: '2026-12-02' }
  ];

  /* Série histórica da escola (estática, fictícia) */
  var serieSemanas = [
    { sem: '28/09', regs: 182 }, { sem: '05/10', regs: 195 }, { sem: '12/10', regs: 201 },
    { sem: '19/10', regs: 188 }, { sem: '26/10', regs: 214 }, { sem: '02/11', regs: 223 },
    { sem: '09/11', regs: 219 }, { sem: '16/11', regs: 236 }, { sem: '23/11', regs: 241 }
  ];
  var serieDimensoes = {
    rotulos: ['1º tri 25', '2º tri 25', '3º tri 25', '1º tri 26', '2º tri 26', '3º tri 26'],
    series: [
      { k: 'apr', nome: 'Aprendizagem',   valores: [52, 55, 58, 57, 61, 64] },
      { k: 'com', nome: 'Comportamento',  valores: [61, 60, 64, 66, 65, 69] },
      { k: 'soc', nome: 'Socioemocional', valores: [55, 58, 57, 60, 63, 62] }
    ]
  };

  /* ---------------- Alunos ---------------- */
  var alunos = [];
  function A(o) { alunos.push(o); }

  // 4º ano B (turma da Prof.ª Helena) — alunos com histórico rico
  A({ id: 'lucas', nome: 'Lucas Ferreira', sexo: 'M', turma: '4B', desde: 2024,
      resp: 'Cláudia Ferreira', respRel: 'mãe',
      hist: [{ ano: 2024, turma: '2º ano A', prof: 'renata' }, { ano: 2025, turma: '3º ano B', prof: 'juliana' }, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
      atencoes: [{ tipo: 'Alergia', texto: 'Alergia a amendoim (reação grave). Caneta de adrenalina na secretaria; cantina avisada.', desde: '2024-02-19', por: 'renata' }],
      funciona: ['Tarefas em dupla', 'Desenhar o problema antes de resolver', 'Tarefas curtas com prazo', 'Elogio ao esforço'] });
  A({ id: 'anaclara', nome: 'Ana Clara Ramos', sexo: 'F', turma: '4B', desde: 2024,
      resp: 'Renato Ramos', respRel: 'pai',
      hist: [{ ano: 2024, turma: '2º ano B', prof: 'sandra' }, { ano: 2025, turma: '3º ano A', prof: 'fernanda' }, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
      atencoes: [],
      funciona: ['Antecipar o formato da avaliação', 'Monitoria de leitura', 'Apresentar por último em seminários'] });
  A({ id: 'miguel', nome: 'Miguel Tavares', sexo: 'M', turma: '4B', desde: 2024,
      resp: 'Simone Tavares', respRel: 'mãe',
      hist: [{ ano: 2024, turma: '2º ano A', prof: 'renata' }, { ano: 2025, turma: '3º ano B', prof: 'juliana' }, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
      atencoes: [],
      funciona: ['“Cartão de calma” para sair e respirar', 'Papel de liderança nos jogos', 'Temas de esporte na escrita'] });
  A({ id: 'beatriz', nome: 'Beatriz Lima', sexo: 'F', turma: '4B', desde: 2024,
      resp: 'Paulo Lima', respRel: 'pai',
      hist: [{ ano: 2024, turma: '2º ano A', prof: 'renata' }, { ano: 2025, turma: '3º ano B', prof: 'juliana' }, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
      atencoes: [{ tipo: 'Asma', texto: 'Asma. Bombinha de uso em crise na mochila; pode usar com supervisão. Avisar o pai em qualquer crise.', desde: '2024-02-26', por: 'renata' }],
      funciona: ['Grupos pequenos', 'Sentar perto da Yasmin', 'Desenho como forma de expressão'] });
  A({ id: 'davi', nome: 'Davi Siqueira', sexo: 'M', turma: '4B', desde: 2025,
      resp: 'Marcos Siqueira', respRel: 'pai',
      hist: [{ ano: 2025, turma: '3º ano A', prof: 'fernanda' }, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
      atencoes: [],
      funciona: ['Dividir tarefas em etapas com check', 'Lista de checagem para revisar textos', 'Explicar oralmente'] });
  A({ id: 'sofia', nome: 'Sofia Martins', sexo: 'F', turma: '4B', desde: 2024,
      resp: 'Carolina Martins', respRel: 'mãe',
      hist: [{ ano: 2024, turma: '2º ano B', prof: 'sandra' }, { ano: 2025, turma: '3º ano A', prof: 'fernanda' }, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
      atencoes: [],
      funciona: ['Desafios extras em matemática', 'Liderar grupos', 'Elogio e escuta próxima'] });

  // 4º ano B — demais alunos (dados mínimos)
  var minimos4B = [
    ['alice', 'Alice Rocha', 'F', 'Mariana Rocha', 'mãe'],
    ['arthur', 'Arthur Gomes', 'M', 'Rodrigo Gomes', 'pai'],
    ['bernardo', 'Bernardo Almeida', 'M', 'Tatiana Almeida', 'mãe'],
    ['cecilia', 'Cecília Barbosa', 'F', 'Andréa Barbosa', 'mãe'],
    ['enzo', 'Enzo Ribeiro', 'M', 'Fábio Ribeiro', 'pai'],
    ['gabriel', 'Gabriel Carvalho', 'M', 'Luana Carvalho', 'mãe'],
    ['isabela', 'Isabela Teixeira', 'F', 'Roberto Teixeira', 'pai'],
    ['joaopedro', 'João Pedro Araújo', 'M', 'Kátia Araújo', 'mãe'],
    ['laura', 'Laura Fontes', 'F', 'Priscila Fontes', 'mãe'],
    ['manuela', 'Manuela Dias', 'F', 'Sérgio Dias', 'pai'],
    ['mateus', 'Mateus Freitas', 'M', 'Elaine Freitas', 'mãe'],
    ['nicolas', 'Nicolas Moreira', 'M', 'Gustavo Moreira', 'pai'],
    ['olivia', 'Olívia Cardoso', 'F', 'Natália Cardoso', 'mãe'],
    ['pedroh', 'Pedro Henrique Castro', 'M', 'Vanessa Castro', 'mãe'],
    ['rafael', 'Rafael Costa', 'M', 'Leandro Costa', 'pai'],
    ['valentina', 'Valentina Pires', 'F', 'Débora Pires', 'mãe'],
    ['yasmin', 'Yasmin Correia', 'F', 'Jorge Correia', 'pai'],
    ['heitor', 'Heitor Vieira', 'M', 'Simone Vieira', 'mãe']
  ];
  minimos4B.forEach(function (m, i) {
    var novo = m[0] === 'rafael';
    var t25 = (i % 2) ? { ano: 2025, turma: '3º ano A', prof: 'fernanda' } : { ano: 2025, turma: '3º ano B', prof: 'juliana' };
    A({ id: m[0], nome: m[1], sexo: m[2], turma: '4B', desde: novo ? 2026 : 2025, resp: m[3], respRel: m[4],
        hist: novo ? [{ ano: 2026, turma: '4º ano B', prof: 'helena' }] : [t25, { ano: 2026, turma: '4º ano B', prof: 'helena' }],
        atencoes: m[0] === 'manuela' ? [{ tipo: 'Intolerância', texto: 'Intolerância à lactose. Cantina avisada; lanche sem leite.', desde: '2026-02-24', por: 'helena' }] : [],
        funciona: [] , minimo: true });
  });

  // 4º ano A (Prof.ª Patrícia) = 5º ano A de 2027, turma que a Helena vai receber
  A({ id: 'mariana', nome: 'Mariana Alves', sexo: 'F', turma: '4A', desde: 2024, resp: 'Lúcia Alves', respRel: 'mãe',
      hist: [{ ano: 2024, turma: '2º ano B', prof: 'sandra' }, { ano: 2025, turma: '3º ano A', prof: 'fernanda' }, { ano: 2026, turma: '4º ano A', prof: 'patricia' }],
      atencoes: [], funciona: ['Roteiro visual (começo, meio e fim com desenhos)', 'Banco de palavras com figuras', 'Artes e ilustração'] });
  A({ id: 'theo', nome: 'Theo Barros', sexo: 'M', turma: '4A', desde: 2024, resp: 'Eduardo Barros', respRel: 'pai',
      hist: [{ ano: 2024, turma: '2º ano A', prof: 'renata' }, { ano: 2025, turma: '3º ano B', prof: 'juliana' }, { ano: 2026, turma: '4º ano A', prof: 'patricia' }],
      atencoes: [{ tipo: 'Diabetes tipo 1', texto: 'Diabetes tipo 1 (desde 2025). Medir glicemia antes do lanche, na secretaria. Lanche extra liberado. Kit com glicosímetro e sachê de glicose na secretaria.', desde: '2025-04-30', por: 'juliana' }],
      funciona: ['Monitoria de matemática', 'Medir a glicemia com discrição (secretaria)'] });
  A({ id: 'livia', nome: 'Lívia Monteiro', sexo: 'F', turma: '4A', desde: 2024, resp: 'Adriana Monteiro', respRel: 'mãe',
      hist: [{ ano: 2024, turma: '2º ano B', prof: 'sandra' }, { ano: 2025, turma: '3º ano A', prof: 'fernanda' }, { ano: 2026, turma: '4º ano A', prof: 'patricia' }],
      atencoes: [], funciona: ['Valorizar o processo, não só a nota', 'Desafios de lógica', 'Corrigir erros em público com leveza'] });
  A({ id: 'samuel', nome: 'Samuel Pereira', sexo: 'M', turma: '4A', desde: 2024, resp: 'Vanessa Pereira e Cláudio Pereira', respRel: 'mãe e pai',
      hist: [{ ano: 2024, turma: '2º ano A', prof: 'renata' }, { ano: 2025, turma: '3º ano B', prof: 'juliana' }, { ano: 2026, turma: '4º ano A', prof: 'patricia' }],
      atencoes: [], funciona: ['Agenda única de tarefas entre as duas casas', 'Futebol com os amigos no recreio', 'Clube de leitura'] });
  A({ id: 'clara', nome: 'Clara Nascimento', sexo: 'F', turma: '4A', desde: 2024, resp: 'Mônica Nascimento', respRel: 'mãe',
      hist: [{ ano: 2024, turma: '2º ano B', prof: 'sandra' }, { ano: 2025, turma: '3º ano A', prof: 'fernanda' }, { ano: 2026, turma: '4º ano A', prof: 'patricia' }],
      atencoes: [], funciona: ['Papéis definidos no grupo (relatora, cronometrista...)', 'Projetos com autonomia'] });

  /* 4º A — demais alunos: [id, nome, sexo, responsável, rel, funciona, atenção, pendência, saúde, registro] */
  var minimos4A = [
    ['antonio', 'Antônio Lopes', 'M', 'Carla Lopes', 'mãe', 'Atividades práticas e de construção', 'Letra pouco legível em textos longos', '—', null, ['2026-12-01', 'apr', ['escrita', 'avanço'], 'Caprichou na letra no texto sobre o bairro.']],
    ['lara', 'Lara Batista', 'F', 'Ana Batista', 'mãe', 'Ler para a turma; gosta de poesia', 'Sem pontos de atenção registrados', 'Indicada para o clube de leitura', null, ['2026-11-30', 'apr', ['leitura', 'participação'], 'Leu um poema de Cecília Meireles para a turma.']],
    ['joaquim', 'Joaquim Fernandes', 'M', 'Tiago Fernandes', 'pai', 'Tarefas curtas e movimento entre as atividades', 'Desatenção em atividades longas', 'Manter o combinado de pausas com a família', null, ['2026-12-02', 'com', ['desatenção'], 'Disperso na cópia; melhorou depois de uma pausa curta.']],
    ['giovanna', 'Giovanna Reis', 'F', 'Paula Reis', 'mãe', 'Trabalhos em grupo', 'Timidez para falar em público', '—', null, ['2026-12-01', 'soc', ['confiante'], 'Apresentou o cartaz do grupo com voz firme.']],
    ['lorenzo', 'Lorenzo Cunha', 'M', 'Marcelo Cunha', 'pai', 'Desafios de matemática', 'Conflitos no futebol do recreio', 'Retomar combinados de convivência no início do ano', null, ['2026-12-03', 'com', ['colaborou'], 'Ajudou a organizar o material da aula de ciências.']],
    ['mariaeduarda', 'Maria Eduarda Pinto', 'F', 'Cíntia Pinto', 'mãe', 'Elogio e responsabilidades na sala', 'Sem pontos de atenção registrados', '—', 'Usa óculos; sentar nas primeiras fileiras.', ['2026-11-30', 'apr', ['matemática', 'avanço'], 'Acertou todos os problemas de divisão.']],
    ['murilo', 'Murilo Santana', 'M', 'Rogério Santana', 'pai', 'Atividades com tecnologia', 'Dificuldade na divisão com dois algarismos', 'Reforçar divisão no 1º trimestre', null, ['2026-12-02', 'apr', ['matemática', 'dificuldade'], 'Ainda erra a divisão com dois algarismos no divisor.']],
    ['elisa', 'Elisa Cavalcanti', 'F', 'Bianca Cavalcanti', 'mãe', 'Escrita criativa', 'Ansiedade em avaliações', 'Antecipar o formato das provas', null, ['2026-10-14', 'soc', ['ansioso'], 'Nervosa antes da avaliação de ciências.']],
    ['vicente', 'Vicente Lacerda', 'M', 'Henrique Lacerda', 'pai', 'Experimentos e perguntas', 'Sem pontos de atenção registrados', '—', null, ['2026-12-01', 'apr', ['participação'], 'Fez ótimas perguntas no experimento de densidade.']],
    ['benicio', 'Benício Moraes', 'M', 'Juliana Moraes', 'mãe', 'Rotina previsível; avisar mudanças antes', 'Adaptação a mudanças de rotina', 'Apresentar a nova sala antes do 1º dia', null, ['2026-11-18', 'soc', ['ansioso'], 'Ficou agitado com a troca de sala para o ensaio.']],
    ['luiza', 'Luiza Andrade', 'F', 'Rita Andrade', 'mãe', 'Monitoria com colegas', 'Sem pontos de atenção registrados', '—', null, ['2026-12-03', 'soc', ['empático'], 'Acolheu uma colega que chorava no recreio.']],
    ['gustavo', 'Gustavo Brandão', 'M', 'Felipe Brandão', 'pai', 'Jogos de regras', 'Ortografia (troca de s/z)', 'Lista de palavras frequentes', null, ['2026-11-25', 'apr', ['escrita', 'dificuldade'], 'Ainda troca s e z em palavras frequentes.']],
    ['melissa', 'Melissa Farias', 'F', 'Clarice Farias', 'mãe', 'Artes e música', 'Sem pontos de atenção registrados', '—', 'Alergia a corante vermelho.', ['2026-11-30', 'apr', ['leitura', 'avanço'], 'Leitura fluente do capítulo em voz alta.']],
    ['caio', 'Caio Rezende', 'M', 'Danilo Rezende', 'pai', 'Responsabilidades práticas (ajudante do dia)', 'Faltas frequentes em setembro', 'Acompanhar frequência com a família', null, ['2026-09-28', 'fam', ['contato feito'], 'Contato com o pai sobre as faltas de setembro.']],
    ['lorena', 'Lorena Peixoto', 'F', 'Sabrina Peixoto', 'mãe', 'Leitura compartilhada', 'Sem pontos de atenção registrados', '—', null, ['2026-12-02', 'com', ['colaborou'], 'Organizou o cantinho de leitura com a Lara.']],
    ['lucca', 'Lucca Matos', 'M', 'Wesley Matos', 'pai', 'Desafios e competições amigáveis', 'Frustração ao perder jogos', '—', null, ['2026-12-03', 'com', ['liderança'], 'Capitão do time na gincana; incluiu todos.']],
    ['antonella', 'Antonella Queiroz', 'F', 'Larissa Queiroz', 'mãe', 'Tarefas com escolha', 'Sem pontos de atenção registrados', '—', null, ['2026-11-30', 'apr', ['escrita', 'avanço'], 'Texto de opinião muito bem argumentado.']],
    ['henrique', 'Henrique Sales', 'M', 'Mirela Sales', 'mãe', 'Explicações com material concreto', 'Frações (comparação)', 'Retomar frações no início do 5º ano', null, ['2026-11-26', 'apr', ['matemática', 'dificuldade'], 'Dificuldade para comparar frações com denominadores diferentes.']],
    ['pietra', 'Pietra Vasconcelos', 'F', 'Gisele Vasconcelos', 'mãe', 'Trabalho em dupla', 'Sem pontos de atenção registrados', '—', null, ['2026-12-01', 'soc', ['confiante'], 'Se ofereceu para apresentar o trabalho do grupo.']]
  ];
  minimos4A.forEach(function (m, i) {
    var t25 = (i % 2) ? { ano: 2025, turma: '3º ano A', prof: 'fernanda' } : { ano: 2025, turma: '3º ano B', prof: 'juliana' };
    A({ id: m[0], nome: m[1], sexo: m[2], turma: '4A', desde: 2025, resp: m[3], respRel: m[4],
        hist: [t25, { ano: 2026, turma: '4º ano A', prof: 'patricia' }],
        atencoes: m[8] ? [{ tipo: 'Saúde', texto: m[8], desde: '2026-02-10', por: 'patricia' }] : [],
        funciona: [m[5]], minimo: true });
  });

  /* ---------------- Registros ---------------- */
  var registros = [];
  var seq = 0;
  // R(aluno, data, autora, dimensão, marcadores, nota, [tom])
  function R(aluno, data, autora, dim, marc, nota, tom) {
    registros.push({ id: 's' + (++seq), aluno: aluno, data: data, hora: '', autora: autora, dim: dim, marc: marc, nota: nota || '', tom: tom || null });
  }

  /* ---- Lucas Ferreira: 2024 (2º A · Renata) → 2025 (3º B · Juliana) → 2026 (4º B · Helena) ---- */
  R('lucas', '2024-02-19', 'renata', 'sau', ['alergia'], 'Mãe informou na entrevista inicial: alergia a amendoim (reação na pele e falta de ar). Lancheira conferida; cantina avisada.');
  R('lucas', '2024-03-12', 'renata', 'apr', ['leitura', 'dificuldade'], 'Ainda não reconhece sílabas complexas. Lê palavra por palavra e perde o sentido do texto.');
  R('lucas', '2024-03-28', 'renata', 'soc', ['ansioso'], 'Ficou nervoso quando pedi para ler em voz alta para a turma. Chorou baixinho; conversamos depois.');
  R('lucas', '2024-04-15', 'renata', 'fam', ['reunião'], 'Reunião com a mãe (Cláudia). Combinamos 10 minutos de leitura por dia em casa com livros do cantinho.');
  R('lucas', '2024-05-07', 'renata', 'apr', ['matemática', 'participação'], 'Muito rápido no cálculo mental com dezenas. Ajudou os colegas no jogo do mercadinho.');
  R('lucas', '2024-06-03', 'renata', 'com', ['colaborou'], 'Em dupla com o Miguel, montou a maquete do bairro. Dividiram bem as tarefas.');
  R('lucas', '2024-06-20', 'renata', 'apr', ['leitura', 'dificuldade'], 'Avaliação diagnóstica de leitura: nível silábico-alfabético, abaixo do esperado para o 2º ano.');
  R('lucas', '2024-08-14', 'renata', 'apr', ['escrita', 'dificuldade'], 'Troca letras (p/b, t/d) na escrita espontânea. Sugeri acompanhamento no reforço.');
  R('lucas', '2024-09-05', 'renata', 'apr', ['leitura', 'avanço'], 'Leu sozinho uma frase completa de “O Menino Maluquinho”. Ficou orgulhoso!');
  R('lucas', '2024-09-26', 'renata', 'soc', ['confiante'], 'Em dupla fica bem mais seguro para ler. Funciona sentar perto de um colega leitor.');
  R('lucas', '2024-10-17', 'renata', 'com', ['desatenção'], 'Distraído nas atividades longas de cópia. Rende melhor com tarefas curtas e divididas.');
  R('lucas', '2024-11-21', 'renata', 'fam', ['contato feito'], 'Liguei para a mãe sobre a indicação de reforço de leitura em 2025. Ela concordou.');
  R('lucas', '2024-12-05', 'renata', 'apr', ['leitura', 'avanço'], 'Fechou o ano no nível alfabético. Lê textos curtos com ajuda; ainda silaba palavras longas.');

  R('lucas', '2025-02-10', 'juliana', 'apr', ['leitura'], 'Li o histórico do 2º ano: começou o reforço de leitura às terças e quintas. Vou acompanhar de perto.');
  R('lucas', '2025-02-11', 'juliana', 'sau', ['alergia'], 'Alergia a amendoim conferida com a família; plano de ação atualizado e enviado à cantina.');
  R('lucas', '2025-03-13', 'carla', 'apr', ['leitura', 'avanço'], 'Reforço: leitura com fichas de sílabas complexas. Já lê “br”, “cl” e “pr” com segurança.');
  R('lucas', '2025-03-27', 'juliana', 'com', ['colaborou'], 'Funciona muito bem em dupla. Com a Beatriz, explicou o problema de matemática com paciência.');
  R('lucas', '2025-04-22', 'juliana', 'apr', ['escrita', 'dificuldade'], 'Ortografia ainda instável (m antes de p e b). Fizemos combinados de revisão do texto.');
  R('lucas', '2025-05-15', 'juliana', 'soc', ['confiante'], 'Se ofereceu para ler a poesia na apresentação do Dia das Mães. Leu bem, com entonação!');
  R('lucas', '2025-06-12', 'juliana', 'apr', ['leitura', 'avanço'], 'Avaliação de fluência: 62 palavras por minuto. Bom avanço desde fevereiro (38).');
  R('lucas', '2025-06-26', 'juliana', 'fam', ['reunião', 'combinado'], 'Reunião de meio de ano: a mãe conta que ele pede para ler gibis em casa. Combinado manter o reforço até setembro.');
  R('lucas', '2025-08-19', 'juliana', 'sau', ['acidente'], 'Caiu na quadra e ralou o joelho. Curativo na enfermaria; mãe avisada por telefone na hora.');
  R('lucas', '2025-09-04', 'juliana', 'apr', ['matemática'], 'Tabuada do 6 e do 7 ainda insegura. Usa os dedos; por enquanto, tudo bem.');
  R('lucas', '2025-09-18', 'carla', 'apr', ['leitura', 'avanço'], 'Reforço: alta do reforço de leitura. Lê com autonomia os textos do 3º ano.');
  R('lucas', '2025-10-09', 'juliana', 'com', ['liderança'], 'Liderou o grupo na feira de ciências (ciclo da água). Organizou quem falava cada parte.');
  R('lucas', '2025-11-06', 'juliana', 'soc', ['empático'], 'Acolheu um colega que estava chorando no recreio e chamou a inspetora.');
  R('lucas', '2025-11-27', 'juliana', 'apr', ['matemática', 'dificuldade'], 'Dificuldade em problemas de divisão e com a ideia de metade e terço. Atenção para o 4º ano.');
  R('lucas', '2025-12-04', 'juliana', 'apr', ['leitura', 'avanço'], 'Fechamento: leitura fluente para o 3º ano (85 ppm). Segue precisando de apoio em matemática (divisão).');

  R('lucas', '2026-02-09', 'helena', 'apr', ['leitura'], 'Li o dossiê do 3º ano: leitura superada, atenção em divisão, alergia a amendoim, gosta de trabalhar em dupla. Sentei com o Miguel.');
  R('lucas', '2026-02-10', 'helena', 'sau', ['alergia'], 'Plano de alergia a amendoim conferido com a cantina e com a família. Caneta de adrenalina fica na secretaria.');
  R('lucas', '2026-03-05', 'helena', 'apr', ['leitura', 'avanço'], 'Leu “O Pequeno Príncipe” adaptado em duas semanas e fez um resumo oral completo.');
  R('lucas', '2026-03-24', 'helena', 'com', ['colaborou'], 'Dupla com a Ana Clara no projeto de frações da pizza. Muito engajado.');
  R('lucas', '2026-04-14', 'helena', 'apr', ['matemática', 'dificuldade'], 'Não compreende frações equivalentes (1/2 = 2/4). Ficou frustrado na atividade individual.');
  R('lucas', '2026-04-30', 'helena', 'fam', ['contato feito'], 'Mandei mensagem para a mãe sugerindo jogos de frações em casa (receitas, dividir a pizza).');
  R('lucas', '2026-05-21', 'helena', 'soc', ['confiante'], 'Apresentou o seminário sobre a Amazônia sem ler o papel.');
  R('lucas', '2026-06-11', 'helena', 'apr', ['matemática', 'avanço'], 'Com material concreto (tiras de frações), acertou 8 de 10 comparações.');
  R('lucas', '2026-06-25', 'helena', 'fam', ['reunião'], 'Reunião do 2º trimestre: mãe preocupada com matemática. Combinado: plantão de dúvidas às quartas.');
  R('lucas', '2026-08-13', 'helena', 'apr', ['matemática', 'dificuldade'], 'Voltou das férias com dificuldade para somar frações com denominadores diferentes.');
  R('lucas', '2026-08-27', 'helena', 'com', ['desatenção'], 'Disperso nas aulas depois do recreio. Melhora quando dou uma tarefa com prazo curto.');
  R('lucas', '2026-09-10', 'helena', 'apr', ['participação'], 'Participou do plantão de matemática. Pergunta mais e tem menos vergonha de errar.');
  R('lucas', '2026-09-24', 'helena', 'com', ['colaborou'], 'Em dupla, explica o raciocínio para o colega — aprende ensinando.');
  R('lucas', '2026-10-08', 'helena', 'apr', ['leitura', 'avanço'], 'Avaliação de leitura: 112 ppm, compreensão excelente. Indicado para o clube de leitura.');
  R('lucas', '2026-10-22', 'helena', 'apr', ['matemática', 'dificuldade'], 'Avaliação de frações: 5,5. Erra quando o problema é só texto, sem desenho.');
  R('lucas', '2026-11-05', 'helena', 'soc', ['ansioso'], 'Ficou ansioso antes da prova de matemática; disse que “é ruim em conta”. Conversamos.');
  R('lucas', '2026-11-12', 'helena', 'fam', ['combinado'], 'Combinado com a mãe: 15 minutos de jogo de frações, 3 vezes por semana. Ela vai anotar no caderno.');
  R('lucas', '2026-11-19', 'helena', 'apr', ['matemática', 'avanço'], 'Resolveu problemas de frações desenhando antes. A estratégia está funcionando.');
  R('lucas', '2026-12-01', 'helena', 'com', ['colaborou'], 'Atividade em dupla de medidas — ótima parceria com o Davi.');
  R('lucas', '2026-12-02', 'helena', 'apr', ['matemática', 'participação'], 'Foi ao quadro resolver 3/4 + 1/4 sem medo.');

  /* ---- Ana Clara Ramos ---- */
  R('anaclara', '2024-04-10', 'sandra', 'apr', ['leitura', 'avanço'], 'Já lê livros de capítulos. Pediu para levar “A Bolsa Amarela” para casa.');
  R('anaclara', '2024-09-12', 'sandra', 'soc', ['ansioso'], 'Chorou antes do ditado avaliativo; disse que tinha medo de errar. Acalmou com respiração.');
  R('anaclara', '2024-11-07', 'sandra', 'soc', ['empático'], 'Ajudou um colega que caiu no pátio e chamou a inspetora.');
  R('anaclara', '2025-03-18', 'fernanda', 'apr', ['escrita', 'avanço'], 'Produção de texto muito criativa, com parágrafos e diálogo.');
  R('anaclara', '2025-05-22', 'fernanda', 'soc', ['ansioso'], 'Ansiedade na semana de provas: dor de barriga no dia da avaliação de matemática.');
  R('anaclara', '2025-05-23', 'fernanda', 'fam', ['reunião', 'combinado'], 'Conversa com o pai sobre ansiedade em provas. Combinado: avisar as datas com antecedência e evitar cobrança por nota em casa.');
  R('anaclara', '2025-08-28', 'fernanda', 'soc', ['confiante'], 'Fez a avaliação oral sem sinais de nervosismo. Antecipar o formato da prova funcionou.');
  R('anaclara', '2025-10-16', 'fernanda', 'com', ['liderança'], 'Organizou o rodízio de leitura do cantinho da turma.');
  R('anaclara', '2026-02-23', 'helena', 'apr', ['leitura', 'participação'], 'Indicada para monitora do clube de leitura. Faz perguntas inteligentes sobre os textos.');
  R('anaclara', '2026-04-15', 'helena', 'soc', ['ansioso'], 'Travou na prova de frações e deixou a última questão em branco. Conversamos no fim da aula.');
  R('anaclara', '2026-04-16', 'helena', 'fam', ['contato feito'], 'Mensagem ao pai sobre a prova. Retomamos o combinado de 2025: avisar o formato da prova antes.');
  R('anaclara', '2026-06-18', 'helena', 'soc', ['confiante'], 'Com o roteiro da prova entregue antes, fez a avaliação tranquila. Nota 8,5.');
  R('anaclara', '2026-09-03', 'helena', 'com', ['colaborou'], 'Explicou frações equivalentes para o Lucas usando desenho. Dupla muito boa.');
  R('anaclara', '2026-10-01', 'helena', 'apr', ['escrita', 'avanço'], 'Texto de opinião sobre o uso de celular na escola, com argumentação madura.');
  R('anaclara', '2026-10-28', 'helena', 'soc', ['ansioso'], 'Ficou angustiada com a apresentação do seminário; pediu para apresentar por último.');
  R('anaclara', '2026-11-18', 'helena', 'soc', ['confiante'], 'Apresentou o seminário de ciências com segurança. Recebeu elogios da turma.');
  R('anaclara', '2026-12-02', 'helena', 'apr', ['participação'], 'Participou ativamente da roda de leitura e trouxe indicação de livro.');

  /* ---- Miguel Tavares ---- */
  R('miguel', '2024-03-20', 'renata', 'com', ['conflito'], 'Empurrou um colega na fila do lanche. Conversa e reparação: pediu desculpas.');
  R('miguel', '2024-05-29', 'renata', 'com', ['conflito'], 'Briga no futebol do recreio por causa de regra do jogo. Fica muito frustrado ao perder.');
  R('miguel', '2024-06-03', 'renata', 'com', ['colaborou'], 'Fez a maquete do bairro em dupla com o Lucas, sem conflitos.');
  R('miguel', '2024-08-22', 'renata', 'fam', ['reunião', 'combinado'], 'Reunião com a mãe. Combinado o “cartão de calma”: ele pode pedir para sair e respirar quando estiver nervoso.');
  R('miguel', '2024-10-03', 'renata', 'com', ['colaborou'], 'Usou o cartão de calma duas vezes na semana. Nenhuma briga.');
  R('miguel', '2025-03-11', 'juliana', 'com', ['conflito'], 'Discussão com colega no recreio; ele mesmo veio pedir ajuda para resolver. Grande avanço.');
  R('miguel', '2025-06-05', 'juliana', 'com', ['liderança'], 'Capitão do time na gincana. Incluiu colegas que ninguém escolhia.');
  R('miguel', '2025-09-25', 'juliana', 'apr', ['matemática', 'avanço'], 'Ótimo raciocínio lógico em problemas de multiplicação.');
  R('miguel', '2025-11-13', 'juliana', 'soc', ['empático'], 'Consolou um colega que perdeu o avô. Muito maduro.');
  R('miguel', '2026-03-12', 'helena', 'com', ['liderança'], 'Organizou os times da educação física com critério justo, sem reclamações.');
  R('miguel', '2026-05-07', 'helena', 'apr', ['escrita', 'dificuldade'], 'Letra difícil de ler e textos muito curtos. Precisa desenvolver a produção escrita.');
  R('miguel', '2026-08-20', 'helena', 'com', ['conflito'], 'Discutiu no futebol e voltou irritado do recreio. Resolvemos na roda de conversa.');
  R('miguel', '2026-09-17', 'helena', 'apr', ['escrita', 'avanço'], 'Escreveu uma narrativa de duas páginas sobre o campeonato. O interesse pelo tema ajuda.');
  R('miguel', '2026-10-15', 'helena', 'com', ['colaborou'], 'Mediou um conflito entre dois colegas no recreio. Lembrou do “cartão de calma”.');
  R('miguel', '2026-11-26', 'helena', 'apr', ['matemática', 'participação'], 'Resolveu os desafios de frações e ajudou o grupo.');
  R('miguel', '2026-12-01', 'helena', 'com', ['liderança'], 'Coordenou o grupo na atividade de medidas.');

  /* ---- Beatriz Lima ---- */
  R('beatriz', '2024-02-26', 'renata', 'sau', ['medicação'], 'Família informou asma. Bombinha de uso em crise fica na mochila; pode usar com supervisão.');
  R('beatriz', '2024-04-24', 'renata', 'soc', ['isolado'], 'Brinca sozinha no recreio quase todos os dias. Fala muito baixo em sala.');
  R('beatriz', '2024-09-18', 'renata', 'soc', ['isolado'], 'Ainda isolada. Aproximei da Yasmin, que também gosta de desenhar.');
  R('beatriz', '2025-03-27', 'juliana', 'com', ['colaborou'], 'Fez dupla com o Lucas no problema de matemática. Falou mais que de costume.');
  R('beatriz', '2025-05-08', 'juliana', 'sau', ['mal-estar', 'medicação'], 'Crise leve de asma depois da educação física. Usou a bombinha; pai avisado na hora.');
  R('beatriz', '2025-08-21', 'juliana', 'soc', ['confiante'], 'Mostrou seus desenhos na exposição da turma e explicou cada um.');
  R('beatriz', '2025-10-30', 'juliana', 'apr', ['leitura', 'avanço'], 'Lê muito bem, mas não gosta de ler em voz alta. Em grupo pequeno, participa.');
  R('beatriz', '2026-02-19', 'helena', 'soc', ['isolado'], 'Primeiras semanas: quieta, senta no fundo. Coloquei perto da Yasmin, como indicava o dossiê.');
  R('beatriz', '2026-04-09', 'helena', 'sau', ['mal-estar', 'medicação'], 'Falta de ar na educação física (tempo seco). Usou a bombinha; ligamos para o pai.');
  R('beatriz', '2026-05-14', 'helena', 'fam', ['reunião'], 'Reunião com o pai: atualizados o laudo da asma e o contato de emergência.');
  R('beatriz', '2026-06-04', 'helena', 'soc', ['confiante'], 'Pediu para fazer a ilustração da capa do livro da turma.');
  R('beatriz', '2026-09-01', 'helena', 'apr', ['participação'], 'Levantou a mão para responder pela primeira vez sem eu chamar.');
  R('beatriz', '2026-10-20', 'helena', 'soc', ['confiante'], 'Apresentou o seminário em trio e falou a sua parte com voz firme.');
  R('beatriz', '2026-11-24', 'helena', 'com', ['colaborou'], 'Integrou-se bem ao grupo novo na atividade de geografia.');

  /* ---- Davi Siqueira (entrou em 2025) ---- */
  R('davi', '2025-02-17', 'fernanda', 'apr', ['escrita', 'dificuldade'], 'Aluno novo, veio de outra escola sem histórico. Escrita com muitas omissões de letras.');
  R('davi', '2025-03-20', 'fernanda', 'com', ['desatenção'], 'Levanta muitas vezes durante a cópia. Rende melhor sentado na frente.');
  R('davi', '2025-06-10', 'fernanda', 'fam', ['reunião', 'combinado'], 'Reunião com os pais. Combinado: agenda de tarefas com check diário e rotina de estudo de 20 minutos.');
  R('davi', '2025-09-11', 'fernanda', 'apr', ['participação'], 'Excelente na oralidade: explicou o experimento de germinação para a turma.');
  R('davi', '2025-11-19', 'fernanda', 'apr', ['escrita', 'avanço'], 'Menos omissões; revisa o texto com a lista de checagem.');
  R('davi', '2026-02-26', 'helena', 'apr', ['escrita', 'dificuldade'], 'Ortografia: troca s, ss e ç. Textos curtos, mas com boas ideias.');
  R('davi', '2026-03-19', 'helena', 'com', ['desatenção'], 'Disperso nas atividades longas. Dividir em etapas com check funcionou.');
  R('davi', '2026-05-28', 'helena', 'apr', ['participação', 'avanço'], 'Projeto de ciências (vulcão): liderou a explicação oral.');
  R('davi', '2026-08-25', 'helena', 'com', ['desatenção'], 'Esqueceu a tarefa de casa três vezes na semana.');
  R('davi', '2026-08-26', 'helena', 'fam', ['contato feito'], 'Avisei a família sobre as tarefas; retomamos a agenda com check diário.');
  R('davi', '2026-09-29', 'helena', 'apr', ['escrita', 'avanço'], 'Ditado: de 12 erros (agosto) para 5. A lista de checagem está ajudando.');
  R('davi', '2026-11-10', 'helena', 'com', ['colaborou'], 'Trabalhou bem em dupla com o Lucas e manteve o foco até o fim.');
  R('davi', '2026-12-01', 'helena', 'com', ['colaborou'], 'Ótima parceria com o Lucas na atividade de medidas.');

  /* ---- Sofia Martins ---- */
  R('sofia', '2024-05-15', 'sandra', 'apr', ['matemática', 'avanço'], 'Resolve problemas de adição com reserva com facilidade.');
  R('sofia', '2024-10-24', 'sandra', 'com', ['liderança'], 'Organizou a turma para a coleta de tampinhas.');
  R('sofia', '2025-04-03', 'fernanda', 'apr', ['leitura', 'participação'], 'Lê com fluência e entonação; participa muito.');
  R('sofia', '2025-09-04', 'fernanda', 'sau', ['acidente'], 'Bateu a cabeça no brinquedo do parque. Gelo, observação por 30 minutos; mãe avisada por telefone e por bilhete.');
  R('sofia', '2025-11-27', 'fernanda', 'com', ['colaborou'], 'Ajudou a organizar a feira de ciências.');
  R('sofia', '2026-03-03', 'helena', 'apr', ['matemática', 'avanço'], 'Muito à frente em frações; recebeu desafios extras.');
  R('sofia', '2026-06-02', 'helena', 'soc', ['ansioso'], 'Chorou na aula; contou que a mãe teve bebê e que ela “não tem mais tempo” com ela.');
  R('sofia', '2026-06-03', 'helena', 'fam', ['contato feito'], 'Conversei com a mãe por telefone sobre a adaptação à chegada do irmão. Ela agradeceu o aviso.');
  R('sofia', '2026-08-18', 'helena', 'soc', ['isolado'], 'Mais quieta; recusou brincar no recreio dois dias seguidos.');
  R('sofia', '2026-09-15', 'helena', 'fam', ['reunião', 'combinado'], 'Reunião com a mãe: combinado um momento só das duas no fim de semana; a escola reforça os elogios.');
  R('sofia', '2026-10-06', 'helena', 'soc', ['confiante'], 'Voltou a sorrir e participar. Pediu para liderar o grupo do seminário.');
  R('sofia', '2026-11-03', 'helena', 'com', ['liderança'], 'Coordenou o grupo de ciências com muita organização.');
  R('sofia', '2026-12-03', 'helena', 'apr', ['matemática', 'avanço'], 'Fechou o trimestre com 10 na avaliação de frações.');

  /* ---- 4º B: demais alunos (2026) ---- */
  R('alice', '2026-03-10', 'helena', 'apr', ['leitura', 'participação'], 'Lê bem e gosta de ler para a turma.');
  R('alice', '2026-09-22', 'helena', 'com', ['colaborou'], 'Ajudou a organizar o material da sala.');
  R('alice', '2026-12-02', 'helena', 'apr', ['matemática', 'avanço'], 'Acertou todas as questões de frações equivalentes.');
  R('arthur', '2026-04-07', 'helena', 'com', ['desatenção'], 'Conversa muito durante as explicações; mudei de lugar.');
  R('arthur', '2026-10-14', 'helena', 'apr', ['matemática', 'dificuldade'], 'Dificuldade na divisão com dois algarismos.');
  R('arthur', '2026-11-11', 'helena', 'apr', ['matemática', 'avanço'], 'Melhorou na divisão com o uso do quadro valor de lugar.');
  R('bernardo', '2026-05-12', 'helena', 'apr', ['escrita', 'avanço'], 'Texto bem estruturado sobre as férias.');
  R('bernardo', '2026-12-01', 'helena', 'com', ['colaborou'], 'Boa participação na atividade de medidas em grupo.');
  R('cecilia', '2026-03-26', 'helena', 'soc', ['confiante'], 'Apresentou-se no sarau com um poema próprio.');
  R('cecilia', '2026-09-09', 'helena', 'sau', ['mal-estar'], 'Febre durante a aula; a mãe buscou às 10h.');
  R('cecilia', '2026-11-04', 'helena', 'apr', ['leitura', 'avanço'], 'Leitura fluente e ótima compreensão.');
  R('enzo', '2026-04-22', 'helena', 'com', ['conflito'], 'Discussão com colega por causa de material.');
  R('enzo', '2026-10-07', 'helena', 'com', ['colaborou'], 'Ajudou o grupo a terminar o cartaz.');
  R('enzo', '2026-12-02', 'helena', 'apr', ['participação'], 'Participou bem da correção coletiva.');
  R('gabriel', '2026-05-19', 'helena', 'apr', ['matemática', 'avanço'], 'Excelente em cálculo mental.');
  R('gabriel', '2026-10-27', 'helena', 'soc', ['ansioso'], 'Preocupado com a mudança de escola no ano que vem.');
  R('isabela', '2026-03-17', 'helena', 'apr', ['escrita', 'participação'], 'Capricha muito nos textos.');
  R('isabela', '2026-08-31', 'helena', 'soc', ['empático'], 'Ajudou um colega novo a se enturmar.');
  R('isabela', '2026-12-01', 'helena', 'com', ['colaborou'], 'Organizou bem as tarefas do grupo.');
  R('joaopedro', '2026-04-28', 'helena', 'apr', ['leitura', 'dificuldade'], 'Lê silabando textos longos; indicado para o plantão de leitura.');
  R('joaopedro', '2026-09-30', 'helena', 'apr', ['leitura', 'avanço'], 'Melhorou a fluência depois do plantão de leitura.');
  R('joaopedro', '2026-12-03', 'helena', 'apr', ['leitura', 'avanço'], 'Leu o capítulo inteiro em voz alta.');
  R('laura', '2026-06-09', 'helena', 'apr', ['matemática', 'participação'], 'Gosta dos desafios de lógica.');
  R('laura', '2026-10-13', 'helena', 'com', ['colaborou'], 'Boa parceira em dupla.');
  R('manuela', '2026-02-24', 'helena', 'sau', ['alergia'], 'Intolerância à lactose informada pela família; cantina avisada.');
  R('manuela', '2026-09-08', 'helena', 'apr', ['escrita', 'avanço'], 'Produção de texto com boa pontuação.');
  R('manuela', '2026-12-02', 'helena', 'soc', ['confiante'], 'Fez a apresentação do grupo com segurança.');
  R('mateus', '2026-05-05', 'helena', 'com', ['desatenção'], 'Distrai-se com facilidade nas atividades individuais.');
  R('mateus', '2026-10-21', 'helena', 'com', ['desatenção'], 'Ainda disperso; funciona sentar perto da mesa da professora.');
  R('mateus', '2026-11-25', 'helena', 'com', ['desatenção'], 'Não terminou a atividade de geografia; conversava com o colega.');
  R('mateus', '2026-12-01', 'helena', 'apr', ['matemática', 'participação'], 'Participou da correção no quadro.');
  R('nicolas', '2026-04-02', 'helena', 'soc', ['isolado'], 'Fica sozinho no recreio; aproximei de colegas do xadrez.');
  R('nicolas', '2026-09-16', 'helena', 'soc', ['confiante'], 'Ganhou o torneio de xadrez da turma; mais enturmado.');
  R('olivia', '2026-03-31', 'helena', 'apr', ['leitura', 'avanço'], 'Lê com fluência; empresta livros para os colegas.');
  R('olivia', '2026-12-03', 'helena', 'com', ['colaborou'], 'Ajudou a organizar o cantinho de leitura.');
  R('pedroh', '2026-05-26', 'helena', 'sau', ['acidente'], 'Torceu o pé na educação física; gelo e família avisada por telefone.');
  R('pedroh', '2026-10-05', 'helena', 'apr', ['matemática', 'dificuldade'], 'Dificuldade com frações impróprias.');
  R('pedroh', '2026-12-02', 'helena', 'apr', ['matemática', 'avanço'], 'Compreendeu frações impróprias usando desenho.');
  R('rafael', '2026-02-12', 'helena', 'apr', ['leitura', 'matemática'], 'Aluno novo, transferido de outra cidade, sem histórico. Diagnóstico: leitura adequada, matemática abaixo do esperado.');
  R('rafael', '2026-03-25', 'helena', 'soc', ['ansioso'], 'Ainda se adaptando; às vezes chora na entrada.');
  R('rafael', '2026-08-24', 'helena', 'soc', ['confiante'], 'Já tem um grupo de amigos; bem adaptado.');
  R('rafael', '2026-12-01', 'helena', 'apr', ['matemática', 'avanço'], 'Avançou bastante na multiplicação.');
  R('valentina', '2026-04-20', 'helena', 'apr', ['escrita', 'avanço'], 'Ótima ortografia.');
  R('valentina', '2026-10-19', 'helena', 'fam', ['reunião'], 'Reunião com a mãe sobre o excesso de faltas em outubro.');
  R('yasmin', '2026-03-02', 'helena', 'com', ['colaborou'], 'Ajuda a Beatriz a se enturmar; as duas desenham juntas.');
  R('yasmin', '2026-12-02', 'helena', 'apr', ['participação'], 'Participou bem da roda de leitura.');
  R('heitor', '2026-03-09', 'helena', 'apr', ['matemática', 'dificuldade'], 'Dificuldade com a tabuada do 7, do 8 e do 9.');
  R('heitor', '2026-08-17', 'helena', 'apr', ['matemática', 'avanço'], 'Tabuada consolidada; usa a estratégia do dobro.');

  /* ---- 4º A (5º A em 2027) ---- */
  R('mariana', '2024-06-12', 'sandra', 'apr', ['escrita', 'dificuldade'], 'Escrita ainda silábica no fim do 1º semestre.');
  R('mariana', '2024-11-14', 'sandra', 'apr', ['escrita', 'avanço'], 'Alcançou a escrita alfabética com apoio de imagens.');
  R('mariana', '2025-04-08', 'fernanda', 'apr', ['escrita', 'dificuldade'], 'Junta palavras na escrita (hipossegmentação). Usa bem o banco de palavras com figuras.');
  R('mariana', '2025-10-02', 'fernanda', 'apr', ['participação'], 'Ilustrou o livro da turma; muito criativa.');
  R('mariana', '2026-03-16', 'patricia', 'apr', ['escrita', 'dificuldade'], 'Textos curtos e com muitas trocas. Rende mais com roteiro visual (começo, meio e fim com desenhos).');
  R('mariana', '2026-06-22', 'patricia', 'fam', ['reunião'], 'Reunião com a mãe: acompanhamento com fonoaudióloga iniciado em maio.');
  R('mariana', '2026-09-14', 'patricia', 'apr', ['escrita', 'avanço'], 'Com o roteiro visual, escreveu uma narrativa completa de 15 linhas.');
  R('mariana', '2026-11-09', 'patricia', 'soc', ['confiante'], 'Leu o próprio texto para a turma pela primeira vez.');

  R('theo', '2024-05-09', 'renata', 'apr', ['matemática', 'avanço'], 'Gosta muito de matemática; resolve desafios rapidamente.');
  R('theo', '2025-04-14', 'juliana', 'sau', ['mal-estar'], 'Muita sede, idas frequentes ao banheiro e tontura. Família avisada para procurar o pediatra.');
  R('theo', '2025-04-30', 'juliana', 'sau', ['medicação'], 'Diagnóstico de diabetes tipo 1 informado pela família. Plano: medir glicemia antes do lanche; lanche extra liberado; sinais de hipoglicemia afixados na sala.');
  R('theo', '2025-05-20', 'juliana', 'soc', ['ansioso'], 'Envergonhado de medir a glicemia na frente dos colegas. Combinamos fazer na secretaria.');
  R('theo', '2025-09-23', 'juliana', 'soc', ['confiante'], 'Explicou para a turma o que é diabetes, com a ajuda do pai. Turma muito acolhedora.');
  R('theo', '2026-02-10', 'patricia', 'sau', ['medicação'], 'Plano de cuidado do diabetes revisado com o pai e a enfermaria. Kit com glicosímetro e sachê de glicose na secretaria.');
  R('theo', '2026-05-06', 'patricia', 'sau', ['mal-estar'], 'Hipoglicemia leve (tremor, suor) antes do recreio. Sachê de glicose; melhorou em 15 minutos. Pai avisado.');
  R('theo', '2026-08-19', 'patricia', 'apr', ['matemática', 'participação'], 'É o monitor de matemática da turma.');
  R('theo', '2026-10-26', 'patricia', 'com', ['colaborou'], 'Ajudou os colegas no projeto de geometria.');
  R('theo', '2026-11-04', 'patricia', 'sau', ['mal-estar'], 'Glicemia alta depois de uma festa de aniversário na sala. Pai avisado; combinado com a enfermaria o aviso prévio de festas.');

  R('livia', '2024-08-28', 'sandra', 'apr', ['matemática', 'avanço'], 'Muito à frente da turma em matemática.');
  R('livia', '2025-06-17', 'fernanda', 'soc', ['ansioso'], 'Chorou ao errar uma questão e apagou a folha inteira.');
  R('livia', '2025-06-18', 'fernanda', 'fam', ['reunião', 'combinado'], 'Conversa com a mãe sobre perfeccionismo; combinamos valorizar o processo e não só a nota.');
  R('livia', '2026-04-13', 'patricia', 'soc', ['ansioso'], 'Ficou muito nervosa ao receber nota 8. Disse que “decepcionou”.');
  R('livia', '2026-08-24', 'patricia', 'soc', ['confiante'], 'Aceitou corrigir o erro no quadro e riu do próprio engano. Avanço!');
  R('livia', '2026-10-19', 'patricia', 'apr', ['matemática', 'avanço'], 'Representou a escola na olimpíada de matemática.');
  R('livia', '2026-11-23', 'patricia', 'com', ['colaborou'], 'Explica com paciência para os colegas no grupo.');

  R('samuel', '2024-10-09', 'renata', 'com', ['colaborou'], 'Muito querido pelos colegas; colabora em tudo.');
  R('samuel', '2025-08-13', 'juliana', 'apr', ['leitura', 'avanço'], 'Leitura fluente e boa compreensão.');
  R('samuel', '2026-03-23', 'patricia', 'com', ['desatenção'], 'Mais disperso que o habitual; tarefas incompletas.');
  R('samuel', '2026-04-06', 'patricia', 'fam', ['reunião'], 'Reunião com a mãe: pais em processo de separação. Combinado: comunicados enviados aos dois responsáveis.');
  R('samuel', '2026-05-25', 'patricia', 'soc', ['isolado'], 'Quieto, sem querer brincar no recreio.');
  R('samuel', '2026-08-31', 'patricia', 'fam', ['combinado'], 'Combinado com pai e mãe: agenda única de tarefas que circula entre as duas casas.');
  R('samuel', '2026-10-13', 'patricia', 'soc', ['confiante'], 'Mais animado; voltou a jogar futebol com os amigos.');
  R('samuel', '2026-11-30', 'patricia', 'apr', ['leitura', 'participação'], 'Participou bem do clube de leitura.');

  R('clara', '2024-04-17', 'sandra', 'com', ['liderança'], 'Organiza as brincadeiras do recreio.');
  R('clara', '2025-05-29', 'fernanda', 'com', ['conflito'], 'Discussão no grupo: queria decidir tudo sozinha no trabalho de ciências.');
  R('clara', '2025-10-23', 'fernanda', 'com', ['liderança'], 'Conduziu bem o grupo depois do combinado de dividir papéis.');
  R('clara', '2026-03-30', 'patricia', 'com', ['conflito'], 'Conflito no grupo do projeto de história; os colegas reclamaram que ela não escuta.');
  R('clara', '2026-04-01', 'patricia', 'com', ['colaborou'], 'Com papéis definidos (relatora, cronometrista...), o grupo funcionou bem.');
  R('clara', '2026-09-21', 'patricia', 'apr', ['escrita', 'avanço'], 'Excelente texto argumentativo, com vocabulário rico.');
  R('clara', '2026-11-16', 'patricia', 'com', ['liderança'], 'Coordenou a feira cultural da turma.');

  minimos4A.forEach(function (m) { var r = m[9]; R(m[0], r[0], 'patricia', r[1], r[2], r[3]); });

  /* ---------------- Fechamentos por Bimestre (1º, 2º, 3º, 4º Bimestre e Final · 2026) ---------------- */
  var fechamentos = {};
  function mkFech(alunoId, bim, o) {
    fechamentos[alunoId] = fechamentos[alunoId] || {};
    fechamentos[alunoId][bim] = Object.assign({
      aluno_id: alunoId,
      bimestre: bim,
      status: 'pendente',
      status_code: 'PENDING',
      data: null,
      sintese: null,
      observacoes: '',
      devolutiva: null,
      updated_by: null,
      updated_role: null,
      atualizado_em: null,
      publicado_por: null,
      publicado_role: null,
      ciencia_por: []
    }, o || {});
  }

  // Todos os alunos do 4º B e 4º A têm 1º, 2º e 3º Bimestres publicados (histórico letivo de 2026)
  alunos.forEach(function (a) {
    var profNome = a.turma === '4A' ? 'Prof.ª Patrícia Nunes' : 'Prof.ª Helena Duarte';
    var prim = a.nome.split(' ')[0];
    mkFech(a.id, '1', {
      status: 'concluido', status_code: 'PUBLISHED', data: '2026-04-17',
      sintese: prim + ' iniciou o ano letivo com boa adaptação à rotina do ' + (a.turma === '4A' ? '4º ano A' : '4º ano B') + ', participando das atividades em grupo e consolidando os combinados de sala.',
      observacoes: 'Adaptação positiva aos combinados de turma e organização do material escolar.',
      devolutiva: 'Olá, família de ' + prim + '! No 1º Bimestre acompanhamos uma adaptação tranquila à rotina da turma, com boa participação nas atividades coletivas e avanço consistente nos projetos iniciais de leitura e matemática.',
      updated_by: profNome, updated_role: 'professora', atualizado_em: '2026-04-17T16:20',
      publicado_por: profNome, publicado_role: 'professora'
    });
    mkFech(a.id, '2', {
      status: 'concluido', status_code: 'PUBLISHED', data: '2026-06-30',
      sintese: 'No 2º Bimestre, ' + prim + ' apresentou evolução na autonomia durante as tarefas individuais e manteve vínculo construtivo com os colegas nas propostas em dupla.',
      observacoes: 'Ganho de autonomia na revisão de cadernos e maior participação oral nas rodas de conversa.',
      devolutiva: 'Olá, família! Encerramos o 2º Bimestre com avanços importantes na autonomia de ' + prim + ' em sala. Seguimos incentivando a leitura diária em casa e o registro organizado das atividades.',
      updated_by: profNome, updated_role: 'professora', atualizado_em: '2026-06-30T17:10',
      publicado_por: profNome, publicado_role: 'professora'
    });
    mkFech(a.id, '3', {
      status: 'concluido', status_code: 'PUBLISHED', data: '2026-10-09',
      sintese: 'Durante o 3º Bimestre, ' + prim + ' consolidou aprendizagens essenciais em produção textual e resolução de problemas, demonstrando responsabilidade nos projetos bimestrais.',
      observacoes: 'Consolidação das metas do 3º bimestre; foco na revisão atenta antes da entrega das avaliações.',
      devolutiva: 'Olá, família! No 3º Bimestre ' + prim + ' demonstrou dedicação nos projetos da turma e boa evolução na interpretação de enunciados. Parabéns pelo acompanhamento contínuo!',
      updated_by: profNome, updated_role: 'professora', atualizado_em: '2026-10-09T17:45',
      publicado_por: profNome, publicado_role: 'professora'
    });
  });

  // Personalização rica para Lucas (1º e 2º Bimestres com ciência confirmada; 3º Bimestre publicado aguardando ciência; 4º Bimestre em rascunho)
  mkFech('lucas', '1', {
    status: 'concluido', status_code: 'PUBLISHED', data: '2026-04-17',
    sintese: 'Lucas iniciou o 4º ano B com grande entusiasmo em matemática e ciências. Em língua portuguesa, beneficiou-se de tarefas curtas com prazo definido e apoio visual antes de iniciar a escrita.',
    observacoes: 'Trabalha muito bem em duplas produtivas; elogio ao esforço eleva o engajamento.',
    devolutiva: 'Olá, família do Lucas! No 1º Bimestre vimos o Lucas muito curioso em matemática e ciências. Em leitura e escrita, combinamos etapas curtas e desenhos de apoio antes dos textos, estratégia que já trouxe mais segurança.',
    updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-04-17T16:40',
    publicado_por: 'Prof.ª Helena Duarte', publicado_role: 'professora',
    ciencia_por: [
      { responsavel_id: 'resp_claudia', nome: 'Cláudia Ferreira', parentesco: 'Mãe', quando: '2026-04-18T19:12', bimestre: '1' },
      { responsavel_id: 'resp_ricardo', nome: 'Ricardo Ferreira', parentesco: 'Pai', quando: '2026-04-19T08:40', bimestre: '1' }
    ]
  });
  mkFech('lucas', '2', {
    status: 'concluido', status_code: 'PUBLISHED', data: '2026-06-30',
    sintese: 'No 2º Bimestre, Lucas ganhou fluência na leitura em voz alta em pequenos grupos e avançou na resolução de problemas com multiplicação e frações iniciais.',
    observacoes: 'Seguiu bem a rotina de revisão com lista de checagem; ótimo espírito colaborativo.',
    devolutiva: 'Olá, família! O 2º Bimestre foi de grande conquista para o Lucas: ele passou a ler com mais confiança nos pequenos grupos e brilhou nos desafios de matemática. Continuem valorizando cada avanço em casa!',
    updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-06-30T17:15',
    publicado_por: 'Prof.ª Helena Duarte', publicado_role: 'professora',
    ciencia_por: [
      { responsavel_id: 'resp_claudia', nome: 'Cláudia Ferreira', parentesco: 'Mãe', quando: '2026-07-02T20:05', bimestre: '2' }
    ]
  });
  mkFech('lucas', '3', {
    status: 'concluido', status_code: 'PUBLISHED', data: '2026-10-09',
    sintese: 'No 3º Bimestre, Lucas superou a insegurança ao expor resoluções no quadro e atingiu média 8,1 em Língua Portuguesa e 8,9 em Matemática. Demonstra ótima escuta e cooperação em equipe.',
    observacoes: 'Evolução marcante na autoconfiança em apresentações orais e jogos de frações.',
    devolutiva: 'Olá, família do Lucas! Fechamos o 3º Bimestre celebrando um salto lindo de confiança: o Lucas foi ao quadro explicar frações para a turma e avançou muito na produção de textos. Estamos orgulhosas!',
    updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-10-09T18:05',
    publicado_por: 'Prof.ª Helena Duarte', publicado_role: 'professora',
    ciencia_por: []
  });
  mkFech('lucas', '4', {
    status: 'revisao', status_code: 'DRAFT', data: null,
    sintese: null,
    observacoes: 'Revisar síntese final de leitura e combinados para a transição ao 5º ano.',
    devolutiva: null,
    updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-12-03T11:30',
    publicado_por: null, publicado_role: null,
    ciencia_por: []
  });

  // Davi com 4º Bimestre em rascunho (acompanhamento pedagógico)
  mkFech('davi', '4', {
    status: 'revisao', status_code: 'DRAFT', data: null,
    sintese: null,
    observacoes: 'Reforçar etapas curtas com check em Matemática e Língua Portuguesa antes da publicação.',
    devolutiva: null,
    updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-12-03T10:15',
    publicado_por: null, publicado_role: null,
    ciencia_por: []
  });

  // Alunas/alunos com 4º Bimestre já publicado (mantendo métricas do painel da gestão)
  ['alice', 'bernardo', 'cecilia', 'isabela', 'laura', 'manuela', 'olivia', 'valentina', 'yasmin'].forEach(function (id) {
    mkFech(id, '4', {
      status: 'concluido', status_code: 'PUBLISHED', data: '2026-12-01',
      sintese: null,
      observacoes: 'Metas do 4º bimestre consolidadas com participação ativa em todas as áreas.',
      devolutiva: null,
      updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-12-01T17:00',
      publicado_por: 'Prof.ª Helena Duarte', publicado_role: 'professora',
      ciencia_por: []
    });
  });

  // Valentina também com Fechamento Final publicado como referência
  mkFech('valentina', 'FINAL', {
    status: 'concluido', status_code: 'PUBLISHED', data: '2026-12-02',
    sintese: 'Valentina conclui o 4º ano B com excelente desempenho global em todas as disciplinas, autonomia consolidada e liderança empática nos trabalhos coletivos.',
    observacoes: 'Apta para o 5º ano com destaque em leitura crítica e resolução de problemas.',
    devolutiva: 'Olá, família da Valentina! Encerramos o ano letivo de 2026 com muita alegria pelo percurso brilhante da Valentina. Ela segue para o 5º ano confiante, curiosa e colaborativa!',
    updated_by: 'Prof.ª Helena Duarte', updated_role: 'professora', atualizado_em: '2026-12-02T16:50',
    publicado_por: 'Prof.ª Helena Duarte', publicado_role: 'professora',
    ciencia_por: [
      { responsavel_id: 'resp_debora', nome: 'Débora Pires', parentesco: 'Mãe', quando: '2026-12-02T19:30', bimestre: 'FINAL' }
    ]
  });

  // Mariana (4º A) com 4º Bimestre publicado e ciência confirmada no 1º e 2º Bimestres
  mkFech('mariana', '1', {
    status: 'concluido', status_code: 'PUBLISHED', data: '2026-04-17',
    sintese: 'Mariana demonstrou enorme criatividade em Arte e Ciências. Na escrita, o uso de roteiro visual (começo, meio e fim com desenhos) trouxe maior fluidez.',
    observacoes: 'Manter banco de palavras ilustrado e valorizar suas ilustrações nas atividades.',
    devolutiva: 'Olá, família da Mariana! No 1º Bimestre ela encantou a turma com sua criatividade em Arte e avançou muito na produção de textos usando o roteiro visual.',
    updated_by: 'Prof.ª Patrícia Nunes', updated_role: 'professora', atualizado_em: '2026-04-17T16:10',
    publicado_por: 'Prof.ª Patrícia Nunes', publicado_role: 'professora',
    ciencia_por: [
      { responsavel_id: 'resp_claudia', nome: 'Cláudia Ferreira', parentesco: 'Tia', quando: '2026-04-18T19:18', bimestre: '1' }
    ]
  });
  mkFech('mariana', '4', {
    status: 'concluido', status_code: 'PUBLISHED', data: '2026-12-02',
    sintese: null,
    observacoes: 'Evolução consistente na escrita com apoio visual e ótimo engajamento nas propostas coletivas.',
    devolutiva: null,
    updated_by: 'Prof.ª Patrícia Nunes', updated_role: 'professora', atualizado_em: '2026-12-02T17:20',
    publicado_por: 'Prof.ª Patrícia Nunes', publicado_role: 'professora',
    ciencia_por: []
  });

  /* ---------------- Dossiês de passagem ---------------- */
  // (a) Preparo da Helena (4º B → 2027): status inicial
  var dossiesPrep = {};
  ['alice', 'bernardo', 'cecilia', 'isabela', 'laura', 'olivia', 'yasmin'].forEach(function (id) {
    dossiesPrep[id] = { status: 'pronto', data: '2026-12-02' };
  });

  // (b) Dossiês que a Helena recebe (5º A 2027), preparados pela Prof.ª Patrícia
  var dossies2027 = {
    mariana: {
      resumo: 'Menina criativa, muito ligada a artes. A escrita é o foco de atenção desde o 2º ano; avançou muito em 2026 com apoio visual.',
      funciona: ['Roteiro visual para produção de texto (começo, meio e fim com desenhos).', 'Banco de palavras com figuras na mesa.', 'Convidar para ilustrar trabalhos da turma — aumenta a autoestima.'],
      atencoes: ['Escrita: ainda junta palavras e faz trocas em textos longos.', 'Evitar correção com caneta vermelha na frente dos colegas; ela trava.'],
      pendencias: ['Acompanhamento com fonoaudióloga desde maio/2026: pedir à família o retorno de fevereiro.', 'Continuar o roteiro visual no 1º trimestre.'],
      saude: null
    },
    theo: {
      resumo: 'Ótimo em matemática, monitor da turma. Tem diabetes tipo 1 desde 2025 e convive bem com o tratamento quando há discrição.',
      funciona: ['Dar responsabilidades de monitoria em matemática.', 'Medir a glicemia na secretaria, longe dos colegas.', 'Avisar a família com antecedência sobre festas e passeios.'],
      atencoes: ['Sinais de hipoglicemia: tremor, suor, palidez, irritação. Oferecer o sachê de glicose e avisar a secretaria.', 'Festas na sala alteram a glicemia: combinar o cardápio antes.'],
      pendencias: ['Revisar o plano de cuidado com o pai e a enfermaria na primeira semana de aula.'],
      saude: 'Diabetes tipo 1. Glicemia antes do lanche (secretaria). Lanche extra liberado. Kit com glicosímetro e sachê de glicose na secretaria. Contato: pai (Eduardo).'
    },
    livia: {
      resumo: 'Excelente em matemática (olimpíada de 2026). Perfeccionista: sofre muito com erros e notas abaixo de 10.',
      funciona: ['Valorizar o processo e as estratégias, não só a nota.', 'Desafios de lógica para quem termina antes.', 'Mostrar o erro como parte da aula (ela já aceita corrigir no quadro).'],
      atencoes: ['Ansiedade com notas: pode chorar ou apagar a folha inteira ao errar.'],
      pendencias: ['Combinado com a mãe (2025): não cobrar por nota em casa — retomar na reunião de início de ano.'],
      saude: null
    },
    samuel: {
      resumo: 'Aluno querido pela turma, bom leitor. Em 2026 passou pela separação dos pais; teve queda no 1º semestre e se recuperou no 2º.',
      funciona: ['Agenda única de tarefas que circula entre as duas casas.', 'Enviar todos os comunicados aos dois responsáveis.', 'Clube de leitura e futebol com os amigos.'],
      atencoes: ['Observar sinais de isolamento no recreio, principalmente após fins de semana de troca de casa.'],
      pendencias: ['Manter os dois responsáveis cadastrados para receber devolutivas e convites de reunião.'],
      saude: null
    },
    clara: {
      resumo: 'Líder natural, ótima em projetos e na escrita argumentativa. Tende a controlar o grupo quando os papéis não estão claros.',
      funciona: ['Papéis definidos nos trabalhos em grupo (relatora, cronometrista, etc.).', 'Projetos com autonomia e responsabilidade real.'],
      atencoes: ['Conflitos no grupo quando quer decidir tudo sozinha.'],
      pendencias: ['Indicar para a comissão da feira cultural de 2027.'],
      saude: null
    }
  };
  minimos4A.forEach(function (m) {
    dossies2027[m[0]] = {
      resumo: null,
      funciona: [m[5] + '.'],
      atencoes: m[6].indexOf('Sem pontos') === 0 ? [] : [m[6] + '.'],
      pendencias: m[7] === '—' ? [] : [m[7] + '.'],
      saude: m[8]
    };
  });

  /* ---------------- Registro de acessos (LGPD) ---------------- */
  var acessos = [
    { quando: '2026-12-03T08:12', quem: 'Prof.ª Helena Duarte', perfil: 'Professora', acao: 'Abriu a linha do tempo', alvo: 'Lucas Ferreira', sensivel: false },
    { quando: '2026-12-02T16:40', quem: 'Marta Azevedo', perfil: 'Direção', acao: 'Visualizou dado sensível (saúde)', alvo: 'Theo Barros', sensivel: true },
    { quando: '2026-12-02T10:05', quem: 'Prof.ª Patrícia Nunes', perfil: 'Professora', acao: 'Concluiu o dossiê de passagem', alvo: 'Mariana Alves', sensivel: false },
    { quando: '2026-12-01T14:22', quem: 'Sílvia Rangel', perfil: 'Coordenação', acao: 'Consultou o painel da turma', alvo: '4º ano B', sensivel: false },
    { quando: '2026-11-28T18:00', quem: 'Sistema', perfil: 'Automático', acao: 'Liberou leitura dos dossiês do 5º A (2027) para a Prof.ª Helena Duarte', alvo: '5º ano A · 2027', sensivel: false },
    { quando: '2026-11-27T09:31', quem: 'Prof.ª Juliana Prado', perfil: 'Professora', acao: 'Tentou abrir aluno de outra turma — acesso negado', alvo: 'Lucas Ferreira', sensivel: false, negado: true }
  ];

  /* ---------------- Presenças (chamada do 4º B — janela de 30 dias até 03/12/2026) ----------------
     Chave = data ISO (YYYY-MM-DD). Alunos omitidos ou com s='P' estão presentes.
     Status: 'P' presente · 'F' falta · 'A' atraso · 'J' falta justificada */
  var presencas = {
    '2026-11-12': {
      salva: true, hora: '08:05',
      registros: {
        valentina: { s: 'F', obs: 'Sem aviso prévio' },
        rafael: { s: 'F', obs: 'Falta sem justificativa' }
      }
    },
    '2026-11-13': {
      salva: true, hora: '08:04',
      registros: {
        rafael: { s: 'F', obs: 'Falta sem justificativa' },
        davi: { s: 'A', obs: 'Chegou às 8h12' }
      }
    },
    '2026-11-16': {
      salva: true, hora: '08:02',
      registros: {
        valentina: { s: 'F', obs: 'Sem aviso prévio' },
        beatriz: { s: 'J', obs: 'Consulta pediátrica (atestado)' }
      }
    },
    '2026-11-18': {
      salva: true, hora: '08:06',
      registros: {
        rafael: { s: 'F', obs: 'Falta sem justificativa' },
        davi: { s: 'F', obs: 'Sem aviso prévio' }
      }
    },
    '2026-11-23': {
      salva: true, hora: '08:03',
      registros: {
        rafael: { s: 'F', obs: 'Sem aviso prévio' },
        lucas: { s: 'J', obs: 'Consulta odontológica avisada pela mãe' }
      }
    },
    '2026-11-25': {
      salva: true, hora: '08:05',
      registros: {
        enzo: { s: 'F', obs: 'Sem aviso prévio' },
        davi: { s: 'F', obs: 'Sem aviso prévio' }
      }
    },
    '2026-11-26': {
      salva: true, hora: '08:04',
      registros: {
        rafael: { s: 'F', obs: 'Falta sem justificativa' }
      }
    },
    '2026-11-27': {
      salva: true, hora: '08:02',
      registros: {
        arthur: { s: 'A', obs: 'Chegou atrasado' }
      }
    },
    '2026-11-30': {
      salva: true, hora: '08:04',
      registros: {
        valentina: { s: 'F', obs: 'Sem aviso prévio' },
        enzo: { s: 'F', obs: 'Sem aviso prévio' },
        arthur: { s: 'A', obs: 'Chegou às 8h15' }
      }
    },
    '2026-12-01': {
      salva: true, hora: '08:06',
      registros: {
        valentina: { s: 'F', obs: 'Sem justificativa' },
        arthur: { s: 'F', obs: 'Falta sem aviso' },
        cecilia: { s: 'J', obs: 'Mãe avisou: consulta médica' }
      }
    },
    '2026-12-02': {
      salva: true, hora: '08:03',
      registros: {
        valentina: { s: 'F', obs: 'Falta sem justificativa (3ª seguida)' },
        arthur: { s: 'F', obs: 'Falta sem justificativa' },
        enzo: { s: 'F', obs: 'Falta sem justificativa' },
        mateus: { s: 'A', obs: 'Chegou atrasado (trânsito)' }
      }
    }
  };

  /* ---------------- Responsáveis (Users / Perfis individuais) ----------------
     Cada responsável legal possui identidade única (id, email, pin) independente dos alunos. */
  var responsaveis = [
    { id: 'resp_claudia', nome: 'Cláudia Ferreira',  email: 'claudia.ferreira@familia.horizontes.edu.br', telefone: '(11) 98412-3011', pin: '1234', ativo: true },
    { id: 'resp_ricardo', nome: 'Ricardo Ferreira',  email: 'ricardo.ferreira@familia.horizontes.edu.br', telefone: '(11) 98412-3099', pin: '1234', ativo: true },
    { id: 'resp_sonia',   nome: 'Sônia Ferreira',    email: 'sonia.ferreira@familia.horizontes.edu.br',   telefone: '(11) 99104-1182', pin: '1234', ativo: true },
    { id: 'resp_vanessa', nome: 'Vanessa Pereira',   email: 'vanessa.pereira@familia.horizontes.edu.br',  telefone: '(11) 97230-4410', pin: '1234', ativo: true },
    { id: 'resp_claudio', nome: 'Cláudio Pereira',   email: 'claudio.pereira@familia.horizontes.edu.br',  telefone: '(11) 97230-4498', pin: '1234', ativo: true },
    { id: 'resp_renato',  nome: 'Renato Ramos',      email: 'renato.ramos@familia.horizontes.edu.br',     telefone: '(11) 98821-7704', pin: '1234', ativo: true },
    { id: 'resp_simone',  nome: 'Simone Tavares',    email: 'simone.tavares@familia.horizontes.edu.br',   telefone: '(11) 99310-6520', pin: '1234', ativo: true },
    { id: 'resp_paulo',   nome: 'Paulo Lima',        email: 'paulo.lima@familia.horizontes.edu.br',       telefone: '(11) 98115-2240', pin: '1234', ativo: true },
    { id: 'resp_debora',  nome: 'Débora Pires',      email: 'debora.pires@familia.horizontes.edu.br',     telefone: '(11) 98650-9012', pin: '1234', ativo: true },
    { id: 'resp_leandro', nome: 'Leandro Costa',     email: 'leandro.costa@familia.horizontes.edu.br',    telefone: '(11) 97645-8120', pin: '1234', ativo: true },
    { id: 'resp_rodrigo', nome: 'Rodrigo Gomes',     email: 'rodrigo.gomes@familia.horizontes.edu.br',    telefone: '(11) 98320-1945', pin: '1234', ativo: true },
    { id: 'resp_marcos',  nome: 'Marcos Siqueira',   email: 'marcos.siqueira@familia.horizontes.edu.br',  telefone: '(11) 99218-6304', pin: '1234', ativo: true },
    { id: 'resp_fabio',   nome: 'Fábio Ribeiro',     email: 'fabio.ribeiro@familia.horizontes.edu.br',    telefone: '(11) 98501-4472', pin: '1234', ativo: true }
  ];

  /* ---------------- Vínculo N:N Aluno <-> Responsável ----------------
     Permite múltiplos responsáveis por aluno (ex.: Lucas -> Mãe, Pai, Avó)
     e múltiplos alunos por responsável (ex.: Cláudia -> Lucas no 4º B e Mariana no 4º A). */
  var alunoResponsaveis = [
    { id: 'v1',  aluno_id: 'lucas',     responsavel_id: 'resp_claudia', parentesco: 'Mãe',  permissao: 'total',       principal: true },
    { id: 'v2',  aluno_id: 'lucas',     responsavel_id: 'resp_ricardo', parentesco: 'Pai',  permissao: 'total',       principal: false },
    { id: 'v3',  aluno_id: 'lucas',     responsavel_id: 'resp_sonia',   parentesco: 'Avó',  permissao: 'comunicados', principal: false },
    { id: 'v4',  aluno_id: 'mariana',   responsavel_id: 'resp_claudia', parentesco: 'Tia',  permissao: 'total',       principal: false },
    { id: 'v5',  aluno_id: 'samuel',    responsavel_id: 'resp_vanessa', parentesco: 'Mãe',  permissao: 'total',       principal: true },
    { id: 'v6',  aluno_id: 'samuel',    responsavel_id: 'resp_claudio', parentesco: 'Pai',  permissao: 'total',       principal: true },
    { id: 'v7',  aluno_id: 'anaclara',  responsavel_id: 'resp_renato',  parentesco: 'Pai',  permissao: 'total',       principal: true },
    { id: 'v8',  aluno_id: 'miguel',    responsavel_id: 'resp_simone',  parentesco: 'Mãe',  permissao: 'total',       principal: true },
    { id: 'v9',  aluno_id: 'beatriz',   responsavel_id: 'resp_paulo',   parentesco: 'Pai',  permissao: 'total',       principal: true },
    { id: 'v10', aluno_id: 'valentina', responsavel_id: 'resp_debora',  parentesco: 'Mãe',  permissao: 'total',       principal: true },
    { id: 'v11', aluno_id: 'rafael',    responsavel_id: 'resp_leandro', parentesco: 'Pai',  permissao: 'total',       principal: true },
    { id: 'v12', aluno_id: 'arthur',    responsavel_id: 'resp_rodrigo', parentesco: 'Pai',  permissao: 'total',       principal: true },
    { id: 'v13', aluno_id: 'davi',      responsavel_id: 'resp_marcos',  parentesco: 'Pai',  permissao: 'total',       principal: true },
    { id: 'v14', aluno_id: 'enzo',      responsavel_id: 'resp_fabio',   parentesco: 'Pai',  permissao: 'total',       principal: true }
  ];

  /* ---------------- Parâmetros e Tratativas Iniciais de Risco de Evasão ---------------- */
  var riscoConfig = {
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

  var riscoAcoes = [
    {
      id: 'ra1',
      aluno_id: 'valentina',
      tipo: 'Ligação realizada',
      data: '2026-12-02',
      hora: '14:20',
      atendido_por: 'Débora Pires (Mãe)',
      observacao: 'Mãe informou virose leve na família; comprometeu-se a enviar atestado médico e confirmar retorno até sexta-feira.',
      registrado_por: 'Marta Azevedo',
      registrado_perfil: 'Direção',
      criado_em: '2026-12-02T14:20'
    }
  ];

  var riscoSilenciados = {};

  /* ---------------- Interações (Chat, Comunicados e Justificativas com Auditoria) ----------------
     Todo evento originado pela família armazena explicitamente responsavel_id, nome e parentesco. */
  var interacoes = [
    {
      id: 'int1', aluno_id: 'lucas', tipo: 'comunicado', origem: 'escola',
      autora_id: 'helena', autora_nome: 'Prof.ª Helena Duarte',
      responsavel_id: null, responsavel_nome: null, parentesco: null,
      titulo: 'Combinado de jogos de frações em casa',
      texto: 'Olá, família! O Lucas foi ao quadro resolver 3/4 + 1/4 sem medo hoje. Se puderem manter os 15 minutos de jogos de frações 3x por semana, está fazendo muita diferença.',
      data: '2026-12-02', hora: '17:10',
      lido_por: [
        { responsavel_id: 'resp_claudia', nome: 'Cláudia Ferreira', parentesco: 'Mãe', quando: '2026-12-02T18:22' }
      ]
    },
    {
      id: 'int2', aluno_id: 'lucas', tipo: 'mensagem', origem: 'responsavel',
      autora_id: null, autora_nome: null,
      responsavel_id: 'resp_claudia', responsavel_nome: 'Cláudia Ferreira', parentesco: 'Mãe',
      titulo: null,
      texto: 'Que alegria ler isso, professora! Fizemos o jogo da pizza ontem à noite e ele mesmo explicou as frações para o irmão.',
      data: '2026-12-02', hora: '18:30',
      lido_por: []
    },
    {
      id: 'int3', aluno_id: 'lucas', tipo: 'mensagem', origem: 'responsavel',
      autora_id: null, autora_nome: null,
      responsavel_id: 'resp_ricardo', responsavel_nome: 'Ricardo Ferreira', parentesco: 'Pai',
      titulo: null,
      texto: 'Confirmo também que na sexta-feira eu farei a busca na saída às 12h15. Obrigado pelo acompanhamento!',
      data: '2026-12-03', hora: '07:48',
      lido_por: []
    },
    {
      id: 'int4', aluno_id: 'lucas', tipo: 'comunicado', origem: 'escola',
      autora_id: 'helena', autora_nome: 'Prof.ª Helena Duarte',
      responsavel_id: null, responsavel_nome: null, parentesco: null,
      titulo: 'Feira de leitura — sexta-feira (04/12)',
      texto: 'Lembrando que amanhã teremos a roda de encerramento do clube de leitura às 10h. O Lucas foi convidado para apresentar o livro que leu neste trimestre.',
      data: '2026-12-03', hora: '08:30',
      lido_por: []
    },
    {
      id: 'int5', aluno_id: 'mariana', tipo: 'comunicado', origem: 'escola',
      autora_id: 'patricia', autora_nome: 'Prof.ª Patrícia Nunes',
      responsavel_id: null, responsavel_nome: null, parentesco: null,
      titulo: 'Exposição de ilustrações do 4º ano A',
      texto: 'A Mariana fez a capa do livro da turma e leu o próprio texto em voz alta pela primeira vez! Os desenhos ficam expostos no pátio até sexta.',
      data: '2026-12-02', hora: '15:40',
      lido_por: []
    },
    {
      id: 'int6', aluno_id: 'samuel', tipo: 'comunicado', origem: 'escola',
      autora_id: 'patricia', autora_nome: 'Prof.ª Patrícia Nunes',
      responsavel_id: null, responsavel_nome: null, parentesco: null,
      titulo: 'Agenda compartilhada da semana',
      texto: 'Comunicado enviado aos dois responsáveis conforme combinado: entrega do trabalho de leitura na sexta-feira (04/12).',
      data: '2026-12-01', hora: '16:05',
      lido_por: [
        { responsavel_id: 'resp_vanessa', nome: 'Vanessa Pereira', parentesco: 'Mãe', quando: '2026-12-01T17:12' }
      ]
    },
    {
      id: 'int7', aluno_id: 'valentina', tipo: 'comunicado', origem: 'escola',
      autora_id: 'helena', autora_nome: 'Prof.ª Helena Duarte',
      responsavel_id: null, responsavel_nome: null, parentesco: null,
      titulo: 'Aviso de ausências na semana',
      texto: 'Olá, Débora. Notamos que a Valentina faltou na segunda (30/11) e na quarta (02/12). Está tudo bem com ela? Caso haja atestado ou justificativa, pode enviar por aqui.',
      data: '2026-12-02', hora: '14:20',
      lido_por: []
    }
  ];

  /* ---------------- Mural / Feed de Postagens (Posts + PostAttachments) ----------------
     visibility_scope: 'ALL' (público para turma/escola) | 'STUDENT_SPECIFIC' (privado ao aluno)
     Regras: posts de responsáveis são SEMPRE STUDENT_SPECIFIC e vinculados ao aluno ativo. */
  function svgFoto(titulo, sub, bg1, bg2, detalhe) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="' + bg1 + '"/><stop offset="100%" stop-color="' + bg2 + '"/></linearGradient></defs>' +
      '<rect width="640" height="400" fill="url(#g)"/>' +
      detalhe +
      '<rect x="28" y="294" width="584" height="78" rx="16" fill="rgba(20,33,61,0.78)"/>' +
      '<text x="48" y="328" font-family="Inter,Arial,sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">' + titulo + '</text>' +
      '<text x="48" y="354" font-family="Inter,Arial,sans-serif" font-size="14" fill="#DCE3EE">' + sub + '</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function docDataUri(conteudo) {
    return 'data:text/plain;charset=utf-8,' + encodeURIComponent(conteudo);
  }

  var posts = [
    {
      id: 'post_1',
      author_id: 'helena',
      author_name: 'Prof.ª Helena Duarte',
      author_role: 'professora',
      author_parentesco: null,
      visibility_scope: 'ALL',
      target_student_id: null,
      turma_id: '4B',
      texto: 'Hoje fizemos a oficina de frações com tiras coloridas e a roda de leitura da semana! Toda a turma participou em duplas. Compartilho duas fotos da atividade e o roteiro de revisão do 3º trimestre para quem quiser acompanhar em casa.',
      criado_em: '2026-12-03T10:20'
    },
    {
      id: 'post_2',
      author_id: 'marta',
      author_name: 'Marta Azevedo',
      author_role: 'gestao',
      author_parentesco: null,
      visibility_scope: 'ALL',
      target_student_id: null,
      turma_id: 'escola',
      texto: 'Famílias, confira uma prévia em vídeo da nossa Mostra Cultural e de Matemática de encerramento do ano! A exposição estará aberta nesta sexta-feira (04/12), das 9h às 11h30, no pátio principal do Colégio Horizonte.',
      criado_em: '2026-12-03T09:05'
    },
    {
      id: 'post_3',
      author_id: 'helena',
      author_name: 'Prof.ª Helena Duarte',
      author_role: 'professora',
      author_parentesco: null,
      visibility_scope: 'STUDENT_SPECIFIC',
      target_student_id: 'lucas',
      turma_id: '4B',
      texto: 'Compartilho com os responsáveis do Lucas o registro da resolução que ele fez ontem no quadro (3/4 + 1/4 desenhando as partes) e a ficha de fluência de leitura (112 ppm). Evolução linda neste trimestre!',
      criado_em: '2026-12-02T17:35'
    },
    {
      id: 'post_4',
      author_id: 'resp_ricardo',
      author_name: 'Ricardo Ferreira',
      author_role: 'responsavel',
      author_parentesco: 'Pai',
      visibility_scope: 'STUDENT_SPECIFIC',
      target_student_id: 'lucas',
      turma_id: '4B',
      texto: 'Professora Helena, segue foto do jogo de frações que montamos aqui em casa ontem à noite. O Lucas ficou super empolgado e quis ensinar as metades e quartos para o irmão!',
      criado_em: '2026-12-02T20:15'
    },
    {
      id: 'post_5',
      author_id: 'patricia',
      author_name: 'Prof.ª Patrícia Nunes',
      author_role: 'professora',
      author_parentesco: null,
      visibility_scope: 'STUDENT_SPECIFIC',
      target_student_id: 'mariana',
      turma_id: '4A',
      texto: 'Compartilho a foto da capa ilustrada pela Mariana para o livro do 4º ano A e o roteiro visual de escrita que funcionou muito bem nas últimas semanas.',
      criado_em: '2026-12-02T16:10'
    },
    {
      id: 'post_6',
      author_id: 'resp_debora',
      author_name: 'Débora Pires',
      author_role: 'responsavel',
      author_parentesco: 'Mãe',
      visibility_scope: 'STUDENT_SPECIFIC',
      target_student_id: 'valentina',
      turma_id: '4B',
      texto: 'Olá, professora Helena e gestão. Encaminho em anexo o atestado médico referente às ausências da Valentina nesta semana. Ela já está bem e retorna amanhã.',
      criado_em: '2026-12-02T18:45'
    }
  ];

  var postAttachments = [
    {
      id: 'att_1', post_id: 'post_1', media_type: 'image',
      file_name: 'oficina_fracoes_4B.svg', mime_type: 'image/svg+xml', file_size: 48200,
      caption: 'Tiras de frações em dupla · 4º ano B',
      url: svgFoto('Oficina de Frações · 4º ano B', 'Atividade prática em duplas com tiras concretas', '#0E7C7B', '#14213D',
        '<circle cx="170" cy="145" r="82" fill="#F4A261" opacity="0.9"/><path d="M170 145 L170 63 A82 82 0 0 1 252 145 Z" fill="#FFFFFF" opacity="0.92"/><rect x="300" y="95" width="270" height="32" rx="8" fill="#E2F1F0"/><rect x="300" y="142" width="130" height="32" rx="8" fill="#F4A261"/><rect x="440" y="142" width="130" height="32" rx="8" fill="#F4A261" opacity="0.65"/><rect x="300" y="189" width="84" height="32" rx="8" fill="#7EE0DC"/><rect x="393" y="189" width="84" height="32" rx="8" fill="#7EE0DC"/><rect x="486" y="189" width="84" height="32" rx="8" fill="#7EE0DC" opacity="0.6"/>')
    },
    {
      id: 'att_2', post_id: 'post_1', media_type: 'image',
      file_name: 'roda_leitura_4B.svg', mime_type: 'image/svg+xml', file_size: 42100,
      caption: 'Roda de leitura compartilhada',
      url: svgFoto('Roda de Leitura · 4º ano B', 'Indicações de livros e leitura em voz alta', '#2B3A67', '#0E7C7B',
        '<rect x="110" y="75" width="190" height="170" rx="14" fill="#FFFFFF" opacity="0.92"/><rect x="340" y="75" width="190" height="170" rx="14" fill="#FDEFE2" opacity="0.92"/><line x1="140" y1="120" x2="270" y2="120" stroke="#14213D" stroke-width="8" stroke-linecap="round"/><line x1="140" y1="150" x2="250" y2="150" stroke="#0E7C7B" stroke-width="8" stroke-linecap="round"/><line x1="140" y1="180" x2="265" y2="180" stroke="#8A94A6" stroke-width="8" stroke-linecap="round"/><circle cx="435" cy="145" r="40" fill="#F4A261"/><path d="M415 145 l14 14 l26 -28" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>')
    },
    {
      id: 'att_3', post_id: 'post_1', media_type: 'document',
      file_name: 'Roteiro_Estudos_3Tri_4B.pdf', mime_type: 'application/pdf', file_size: 284000,
      caption: 'Guia de revisão de frações e leitura',
      url: docDataUri('COLEGIO HORIZONTE - 4o ANO B (Prof. Helena Duarte)\nRoteiro de Estudos - 3o Trimestre 2026\n\n1. Matematica: comparacao e soma de fracoes com material concreto.\n2. Leitura: leitura compartilhada 15 min/dia.\n3. Proxima atividade: Feira de Leitura em 04/12/2026.\n')
    },
    {
      id: 'att_4', post_id: 'post_2', media_type: 'video',
      file_name: 'previa_mostra_cultural_2026.mp4', mime_type: 'video/mp4', file_size: 4320,
      caption: 'Prévia da Mostra Cultural e de Matemática (0:04)',
      url: 'media/oficina_fracoes_4b.mp4'
    },
    {
      id: 'att_5', post_id: 'post_3', media_type: 'document',
      file_name: 'Ficha_Leitura_Lucas_112ppm.pdf', mime_type: 'application/pdf', file_size: 162000,
      caption: 'Registro individual de fluência de leitura',
      url: docDataUri('e-DUC - Ficha Individual de Fluencia de Leitura\nAluno: Lucas Ferreira (4o ano B)\nProfessora: Helena Duarte\nResultado (Out/2026): 112 palavras por minuto - Compreensao excelente.\nIndicado para o Clube de Leitura.\n')
    },
    {
      id: 'att_6', post_id: 'post_4', media_type: 'image',
      file_name: 'jogo_fracoes_casa_lucas.svg', mime_type: 'image/svg+xml', file_size: 51400,
      caption: 'Jogo da pizza de frações em casa',
      url: svgFoto('Jogo de Frações em Casa', 'Enviado por Ricardo Ferreira (Pai de Lucas)', '#9A5310', '#F4A261',
        '<circle cx="320" cy="155" r="95" fill="#FFF7EE" stroke="#FFFFFF" stroke-width="6"/><line x1="320" y1="60" x2="320" y2="250" stroke="#9A5310" stroke-width="5"/><line x1="225" y1="155" x2="415" y2="155" stroke="#9A5310" stroke-width="5"/><path d="M320 155 L320 60 A95 95 0 0 1 415 155 Z" fill="#0E7C7B" opacity="0.85"/><text x="355" y="128" font-family="Inter,Arial,sans-serif" font-size="24" font-weight="700" fill="#FFFFFF">1/4</text>')
    },
    {
      id: 'att_7', post_id: 'post_5', media_type: 'document',
      file_name: 'Roteiro_Visual_Escrita_Mariana.docx', mime_type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', file_size: 94500,
      caption: 'Modelo de roteiro visual (começo, meio e fim)',
      url: docDataUri('e-DUC - Roteiro Visual de Producao Textual\nAluna: Mariana Alves (4o ano A)\nProfessora: Patricia Nunes\nEtapas: 1. Desenhar o cenario | 2. Listar 5 palavras-chave | 3. Escrever comeco, meio e fim.\n')
    },
    {
      id: 'att_8', post_id: 'post_6', media_type: 'document',
      file_name: 'Atestado_Medico_Valentina_02dez.pdf', mime_type: 'application/pdf', file_size: 118000,
      caption: 'Documento privado — visível apenas à família da Valentina, Professora e Gestão',
      url: docDataUri('DOCUMENTO FICTICIO DE DEMONSTRACAO (e-DUC)\nAtestado medico - Valentina Pires (4o ano B)\nDatas: 30/11/2026 e 02/12/2026.\nEnviado por: Debora Pires (Mae - resp_debora).\n')
    }
  ];

  /* ---------------- Notas e Avaliações (Ensino Fundamental I · BNCC) ---------------- */
  var gradeConfig = {
    regime: 'bimestre', // 'bimestre' (1..4) ou 'trimestre' (1..3)
    mediaAprovacao: 6.0,
    pesos: { prova: 0.5, trabalho: 0.3, participacao: 0.2 }
  };

  var subjects = [
    { id: 'port',  name: 'Língua Portuguesa', shortName: 'Português',   area: 'Linguagens',           optional: false, active: true, order: 1 },
    { id: 'mat',   name: 'Matemática',        shortName: 'Matemática',  area: 'Matemática',           optional: false, active: true, order: 2 },
    { id: 'cien',  name: 'Ciências',          shortName: 'Ciências',    area: 'Ciências da Natureza', optional: false, active: true, order: 3 },
    { id: 'hist',  name: 'História',          shortName: 'História',    area: 'Ciências Humanas',     optional: false, active: true, order: 4 },
    { id: 'geo',   name: 'Geografia',         shortName: 'Geografia',   area: 'Ciências Humanas',     optional: false, active: true, order: 5 },
    { id: 'art',   name: 'Arte',              shortName: 'Arte',        area: 'Linguagens',           optional: false, active: true, order: 6 },
    { id: 'edfis', name: 'Educação Física',   shortName: 'Ed. Física',  area: 'Linguagens',           optional: false, active: true, order: 7 },
    { id: 'rel',   name: 'Ensino Religioso',  shortName: 'Ens. Relig.', area: 'Ensino Religioso',     optional: true,  active: true, order: 8 },
    { id: 'ing',   name: 'Língua Inglesa',    shortName: 'Inglês',      area: 'Linguagens',           optional: true,  active: true, order: 9 }
  ];

  // Gera notas realistas (1º, 2º e 3º Bimestres lançados; 4º Bimestre pronto para lançamento em lote)
  var grades = [];
  var gSeq = 1;
  function round1(n) { return Math.round(Math.max(0, Math.min(10, n)) * 10) / 10; }
  function hashNum(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return (h >>> 0) % 1000;
  }

  // Perfis pedagógicos específicos para alunos-chave da demonstração (mantendo coerência com os registros)
  var PERFIL_NOTAS = {
    lucas:     { port: [5.8, 7.2, 8.1], mat: [7.6, 8.4, 8.9], cien: [8.0, 8.3, 8.6], hist: [7.4, 7.8, 8.0], geo: [7.2, 7.5, 7.9], art: [8.8, 9.0, 9.2], edfis: [8.5, 8.8, 9.0], rel: [8.2, 8.5, 8.6], ing: [7.0, 7.5, 8.0] },
    pedro:     { port: [5.5, 5.4, 5.8], mat: [4.8, 5.2, 5.5], cien: [6.4, 6.6, 6.8], hist: [6.2, 6.0, 6.5], geo: [6.0, 6.3, 6.4], art: [7.5, 7.8, 8.0], edfis: [8.8, 9.0, 9.2], rel: [7.2, 7.4, 7.5], ing: [5.6, 5.8, 6.0] },
    valentina: { port: [8.8, 9.0, 9.2], mat: [8.2, 8.5, 8.7], cien: [8.6, 8.9, 9.1], hist: [8.4, 8.6, 8.8], geo: [8.2, 8.5, 8.6], art: [9.0, 9.2, 9.4], edfis: [8.5, 8.7, 8.8], rel: [9.0, 9.1, 9.2], ing: [8.4, 8.8, 9.0] },
    mariana:   { port: [5.4, 5.8, 6.6], mat: [6.8, 7.1, 7.4], cien: [7.8, 8.0, 8.3], hist: [7.2, 7.5, 7.7], geo: [7.0, 7.2, 7.5], art: [9.4, 9.6, 9.8], edfis: [8.0, 8.2, 8.4], rel: [8.5, 8.6, 8.8], ing: [6.5, 6.8, 7.2] },
    samuel:    { port: [6.2, 5.8, 5.5], mat: [5.4, 5.0, 5.2], cien: [6.8, 6.5, 6.4], hist: [6.5, 6.2, 6.3], geo: [6.4, 6.1, 6.2], art: [7.2, 7.4, 7.5], edfis: [8.0, 8.2, 8.0], rel: [7.4, 7.5, 7.6], ing: [5.8, 5.6, 5.9] },
    gael:      { port: [5.6, 5.9, 5.7], mat: [6.2, 6.0, 6.4], cien: [6.8, 7.0, 7.2], hist: [6.5, 6.8, 7.0], geo: [6.4, 6.6, 6.8], art: [7.8, 8.0, 8.2], edfis: [8.4, 8.6, 8.8], rel: [7.5, 7.6, 7.8], ing: [6.0, 6.2, 6.4] }
  };

  var DATAS_PERIODO = { 1: '2026-04-17T16:20', 2: '2026-06-26T15:40', 3: '2026-09-25T16:10' };

  alunos.forEach(function (al) {
    var profId = al.turma === '4A' ? 'patricia' : 'helena';
    var profNome = professoras[profId].nome;
    var perf = PERFIL_NOTAS[al.id];
    var baseAl = 6.2 + (hashNum(al.id) % 28) / 10; // 6.2 a 8.9
    if (al.id === 'rafael' || al.id === 'davi') baseAl = 5.5;

    subjects.forEach(function (sub) {
      for (var per = 1; per <= 3; per++) {
        var alvo;
        if (perf && perf[sub.id]) {
          alvo = perf[sub.id][per - 1];
        } else {
          var delta = ((hashNum(al.id + '_' + sub.id + '_' + per) % 19) - 9) / 10; // -0.9 a +0.9
          var bonusArteEd = (sub.id === 'art' || sub.id === 'edfis' || sub.id === 'rel') ? 0.6 : 0;
          alvo = round1(baseAl + delta + bonusArteEd + (per - 1) * 0.15);
        }
        var prova = round1(alvo - 0.3 + ((hashNum(al.id + sub.id + per + 'p') % 7) - 3) / 10);
        var trab  = round1(alvo + 0.2);
        var part  = round1(alvo + 0.4);
        var media = round1(prova * 0.5 + trab * 0.3 + part * 0.2);
        grades.push({
          id: 'g_' + (gSeq++),
          aluno_id: al.id,
          turma_id: al.turma,
          subject_id: sub.id,
          period: per,
          prova: prova,
          trabalho: trab,
          participacao: part,
          nota_consolidada: null,
          media_periodo: media,
          teacher_id: profId,
          teacher_name: profNome,
          teacher_role: 'professora',
          updated_at: DATAS_PERIODO[per]
        });
      }
    });
  });

  // Registro auditado de ciência do boletim por responsáveis
  var gradeViews = [
    {
      id: 'gv_1',
      aluno_id: 'lucas',
      responsavel_id: 'resp_ricardo',
      responsavel_nome: 'Ricardo Ferreira',
      parentesco: 'Pai',
      period_scope: '3º Bimestre · 2026',
      viewed_at: '2026-10-02T19:15'
    }
  ];

  // Contas de demonstração para os perfis Professor e Gestão (dados fictícios)
  var usuarios = [
    { id: 'helena',   role: 'prof',   nome: 'Prof.ª Helena Duarte',  usuario: 'helena',   email: 'helena.duarte@horizontes.edu.br',  cargo: 'Professora · 4º ano B',    turma: '4B', pin: '1234', ativo: true },
    { id: 'patricia', role: 'prof',   nome: 'Prof.ª Patrícia Nunes', usuario: 'patricia', email: 'patricia.nunes@horizontes.edu.br', cargo: 'Professora · 4º ano A',    turma: '4A', pin: '1234', ativo: true },
    { id: 'marta',    role: 'gestao', nome: 'Marta Azevedo',         usuario: 'marta',    email: 'marta.azevedo@horizontes.edu.br',  cargo: 'Diretora',                 turma: null, pin: '1234', ativo: true },
    { id: 'silvia',   role: 'gestao', nome: 'Sílvia Rangel',         usuario: 'silvia',   email: 'silvia.rangel@horizontes.edu.br',  cargo: 'Coordenadora Pedagógica',  turma: null, pin: '1234', ativo: true }
  ];

  return {
    HOJE: HOJE, escola: escola, professoras: professoras, turmas: turmas,
    serieSemanas: serieSemanas, serieDimensoes: serieDimensoes,
    alunos: alunos, registros: registros, fechamentos: fechamentos,
    dossiesPrep: dossiesPrep, dossies2027: dossies2027, acessos: acessos,
    presencas: presencas,
    usuarios: usuarios,
    responsaveis: responsaveis,
    alunoResponsaveis: alunoResponsaveis,
    interacoes: interacoes,
    posts: posts,
    postAttachments: postAttachments,
    gradeConfig: gradeConfig,
    subjects: subjects,
    grades: grades,
    gradeViews: gradeViews,
    riscoConfig: riscoConfig,
    riscoAcoes: riscoAcoes,
    riscoSilenciados: riscoSilenciados
  };
})();
