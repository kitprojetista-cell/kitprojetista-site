// Páginas "como fazer" (uma por tarefa que o projetista pesquisa no Google).
// Cada item vira /<slug>/, entra no menu Tutoriais, no sitemap e ganha título e descrição próprios.
// Para criar uma página nova, é só acrescentar um item aqui.

export type Tutorial = {
  slug: string;
  /** Título da aba e do Google (até ~60 caracteres). */
  titulo: string;
  /** Descrição do Google (até ~155 caracteres). */
  descricao: string;
  /** Rótulo curto no menu e nos cartões. */
  curto: string;
  selo: string;
  h1: string;
  destaque: string;
  chamada: string;
  video?: { mp4: string; poster: string; legenda: string };
  /** Vídeo do YouTube (o ID, o que vem depois de watch?v= ou /shorts/). Vazio = sem vídeo. */
  youtube?: string;
  /** Data de publicação do vídeo (AAAA-MM-DD), para o Google mostrar o vídeo na busca. */
  youtubeData?: string;
  /** Guia simples, passo a passo (ex.: instalação). Usado no lugar da comparação manual × Kit. */
  guia?: { titulo: string; passos: { titulo: string; texto: string }[] };
  /** O jeito de sempre, no AutoCAD puro. */
  manual?: { titulo: string; passos: string[]; problema: string };
  /** O jeito com o Kit. */
  kit?: { comando: string; passos: string[]; gratis?: string };
  perguntas: { p: string; r: string }[];
  /** Quadro "veja também" depois da comparação (ex.: a planta de situação grátis). */
  dica?: { texto: string; href: string; rotulo: string };
  /** Página em outro idioma: fica fora das listas em português e usa o cabeçalho em inglês. */
  idioma?: 'es';
  /** A mesma página no outro idioma (slug), para o Google ligar as duas (hreflang). */
  alterno?: string;
};

export const TUTORIAIS: Tutorial[] = [
  {
    slug: 'como-instalar-kit-projetista',
    titulo: 'Como instalar o Kit Projetista e testar grátis por 7 dias',
    descricao: 'Passo a passo em vídeo para baixar, instalar e abrir o Kit Projetista no AutoCAD: cadastro no site, avisos do navegador e do Windows e a aba do Kit.',
    curto: 'Instalar o Kit',
    selo: 'TUTORIAL · INSTALAÇÃO',
    h1: 'Como instalar o Kit Projetista e',
    destaque: 'testar grátis por 7 dias.',
    chamada: 'Do site até as ferramentas abertas no AutoCAD em menos de 2 minutos. Veja o vídeo ou siga os passos escritos.',
    youtube: 'cKN9DC7g25I',
    youtubeData: '2026-10-28',
    guia: {
      titulo: 'Passo a passo',
      passos: [
        { titulo: 'Peça o teste no site', texto: 'Em kitprojetista.com.br, clique em "Teste Gratuito por 7 dias", preencha o nome e o e-mail (o WhatsApp é opcional) e clique em "Liberar download".' },
        { titulo: 'Baixe o instalador', texto: 'Clique em "Baixar o Kit". Se o Chrome mostrar um aviso sobre o arquivo, clique no aviso e depois em "Baixar arquivo suspeito". O aviso aparece porque o instalador ainda é novo; o arquivo é seguro.' },
        { titulo: 'Rode o instalador', texto: 'Abra a pasta Downloads e dê um duplo clique no instalador do Kit Projetista. Se o Windows mostrar "Editor desconhecido", clique em "Mais informações" e depois em "Executar assim mesmo".' },
        { titulo: 'Instale', texto: 'No instalador, clique no botão para instalar e confirme em "OK". Não precisa ser administrador do computador.' },
        { titulo: 'Abra o AutoCAD', texto: 'Abra o AutoCAD e aguarde carregar. No aviso de segurança, clique em "Always Load" (Sempre carregar): é o AutoCAD pedindo permissão para abrir o plugin.' },
        { titulo: 'Use o Kit', texto: 'Clique na aba "Kit Projetista", no topo da tela: ali ficam todas as ferramentas. Em "Central" você vê tudo o que o seu plano oferece. O teste de 7 dias começa no primeiro uso.' },
      ],
    },
    perguntas: [
      { p: 'Precisa de cartão de crédito para testar?', r: 'Não. O teste de 7 dias é liberado só com nome e e-mail, sem cartão e sem compromisso.' },
      { p: 'Por que o navegador e o Windows mostram aviso?', r: 'Porque o instalador é novo e ainda não tem assinatura digital, então o navegador e o Windows ainda não o conhecem. É um aviso padrão para programas novos; o arquivo vem do nosso próprio site e é seguro.' },
      { p: 'Funciona em qual AutoCAD?', r: 'No AutoCAD completo e no Civil 3D, do 2015 ao 2027, no Windows. O AutoCAD LT não aceita plugins.' },
      { p: 'O que acontece depois dos 7 dias?', r: 'As ferramentas pagas pedem a assinatura, e o Medidor de Linhas, a Planta de Situação e a importação de KML continuam grátis para sempre.' },
    ],
  },
  {
    slug: 'area-dos-comodos-autocad',
    titulo: 'Como calcular a área dos cômodos no AutoCAD | Kit Projetista',
    descricao: 'Calcule a área e o perímetro de cada cômodo no AutoCAD com um clique dentro do ambiente, com rótulo e descontando pilares. Veja o jeito manual e o automático.',
    curto: 'Área dos cômodos',
    selo: 'TUTORIAL · ÁREA NO AUTOCAD',
    h1: 'Como calcular a área dos cômodos no AutoCAD',
    destaque: 'com um clique.',
    chamada: 'O jeito tradicional exige contornar cada ambiente e digitar o texto à mão. Veja o passo a passo e como fazer o mesmo clicando dentro do cômodo.',
    video: { mp4: 'videos/area-comodos-pt.mp4', poster: 'videos/area-comodos-pt.jpg', legenda: 'Área e perímetro de cada cômodo com um clique dentro do ambiente.' },
    manual: {
      titulo: 'No AutoCAD, sem plugin',
      passos: [
        'Digite _BOUNDARY (Contorno), clique dentro do cômodo e confirme: o AutoCAD cria uma polilinha fechada seguindo as paredes.',
        'Selecione a polilinha e abra as Propriedades (Ctrl+1): a área e o comprimento (perímetro) aparecem ali. Outra opção é o comando _AREA, clicando canto por canto.',
        'Converta a unidade: se o desenho está em centímetros, a área vem em cm² e precisa ser dividida por 10.000 para dar m².',
        'Escreva um texto com o nome do ambiente, a área e o perímetro e posicione no meio do cômodo.',
        'Repita para cada ambiente. Se uma parede mudar, refaça o contorno e corrija o texto.',
      ],
      problema: 'Numa planta com 10 ou 15 ambientes, isso leva de 30 minutos a uma hora, e é fácil esquecer de atualizar um texto depois de mexer numa parede.',
    },
    kit: {
      comando: 'KPAREA',
      passos: [
        'Digite KPAREA (ou clique em Área no Ribbon do Kit).',
        'Clique dentro do cômodo e digite o nome (Sala, Quarto 1, Banheiro...).',
        'O Kit encontra o contorno, calcula a área e o perímetro já em m² e m, desconta pilares e vazios internos e escreve o rótulo no meio do ambiente.',
        'Continue clicando nos outros cômodos. No fim, KPAREATABELA monta o quadro de áreas com todos eles.',
      ],
    },
    dica: { texto: 'O cliente mandou o terreno marcado no Google Earth? Importe o KML ou KMZ no AutoCAD de graça, já em UTM e com a área.', href: 'importar-kml-autocad/', rotulo: 'Importar KML no AutoCAD' },
    perguntas: [
      { p: 'Funciona com o desenho em centímetros ou milímetros?', r: 'Sim. O Kit lê a unidade do desenho e escreve a área sempre em m² e o perímetro em m, sem você precisar converter.' },
      { p: 'E se o cômodo tiver um pilar no meio?', r: 'O Kit desconta os pilares e vazios que estiverem dentro do contorno, como manda a conta de área útil.' },
      { p: 'E se eu mudar uma parede depois?', r: 'Meça de novo o ambiente que mudou com KPAREA e rode KPATUALIZAR: o quadro de áreas se atualiza de uma vez, sem redigitar nada.' },
      { p: 'Funciona no AutoCAD LT?', r: 'Não. O Kit funciona no AutoCAD completo e no Civil 3D, do 2015 ao 2027, no Windows. O AutoCAD LT não aceita plugins.' },
    ],
  },
  {
    slug: 'quadro-de-areas-autocad',
    titulo: 'Quadro de áreas automático no AutoCAD | Kit Projetista',
    descricao: 'Monte o quadro de áreas no AutoCAD com todos os ambientes, áreas e o total somado sozinho, e atualize depois de mudar a planta. Passo a passo manual e automático.',
    curto: 'Quadro de áreas',
    selo: 'TUTORIAL · QUADRO DE ÁREAS',
    h1: 'Quadro de áreas no AutoCAD',
    destaque: 'montado sozinho.',
    chamada: 'O quadro de áreas é obrigatório na maioria das aprovações e costuma ser montado à mão, número por número. Veja como fazer e como automatizar.',
    manual: {
      titulo: 'No AutoCAD, sem plugin',
      passos: [
        'Meça a área de cada ambiente (com _BOUNDARY e as Propriedades, ou com _AREA) e anote num papel ou planilha.',
        'Crie uma tabela com o comando _TABLE, com colunas para ambiente, área e perímetro.',
        'Digite cada nome e cada área na tabela, célula por célula.',
        'Na linha do total, use uma fórmula da tabela (=Sum) para somar a coluna de áreas.',
        'Quando a planta mudar, meça de novo e corrija os números na tabela.',
      ],
      problema: 'O risco é o quadro ficar diferente da planta: basta uma parede mudar e um número não ser corrigido. Em análise na prefeitura, isso vira comunique-se.',
    },
    kit: {
      comando: 'KPAREATABELA',
      passos: [
        'Meça os ambientes com KPAREA, clicando dentro de cada um (veja o tutorial de área dos cômodos).',
        'Digite KPAREATABELA e escolha Tudo, ou selecione só os ambientes que entram no quadro.',
        'Clique onde o quadro vai ficar: ele sai com o nome, a área e o perímetro de cada ambiente e o total somado.',
        'Mudou a planta? Meça de novo os ambientes alterados e rode KPATUALIZAR: o quadro se atualiza de uma vez.',
      ],
    },
    dica: { texto: 'O cliente mandou o terreno marcado no Google Earth? Importe o KML ou KMZ no AutoCAD de graça, já em UTM e com a área.', href: 'importar-kml-autocad/', rotulo: 'Importar KML no AutoCAD' },
    perguntas: [
      { p: 'Dá para escolher quais ambientes entram no quadro?', r: 'Sim. Na hora de montar, escolha Tudo ou selecione só os rótulos dos ambientes que você quer no quadro.' },
      { p: 'O quadro soma o total sozinho?', r: 'Sim, a linha de total já sai somada, e o quadro é refeito com os valores novos quando você roda KPATUALIZAR.' },
      { p: 'Posso levar o quadro para o Excel?', r: 'O quadro é uma tabela do próprio AutoCAD, então dá para copiar ou exportar como qualquer tabela. O Kit também gera planilhas nas ferramentas de quantitativo.' },
      { p: 'Preciso desenhar os contornos antes?', r: 'Não. O KPAREA encontra o contorno sozinho a partir das paredes quando você clica dentro do ambiente.' },
    ],
  },
  {
    slug: 'somar-linhas-por-layer-autocad',
    titulo: 'Como somar o comprimento de linhas por layer no AutoCAD',
    descricao: 'Some o comprimento de linhas e polilinhas por layer no AutoCAD (tubulação, fiação, rodapé, cerca) e gere a tabela de metragem. Grátis com o Kit Projetista.',
    curto: 'Somar linhas por layer',
    selo: 'TUTORIAL · METRAGEM NO AUTOCAD',
    h1: 'Como somar o comprimento das linhas por layer no AutoCAD',
    destaque: 'em segundos.',
    chamada: 'Tubulação, fiação, rodapé, guarda-corpo, cerca: o quantitativo depende de somar dezenas de linhas. Veja o caminho manual e a forma rápida, grátis.',
    manual: {
      titulo: 'No AutoCAD, sem plugin',
      passos: [
        'Use _QSELECT (Seleção rápida) para selecionar os objetos de um layer, por exemplo HIDRÁULICA-ÁGUA FRIA.',
        'As Propriedades mostram o comprimento de cada linha, mas não somam a seleção inteira.',
        'Para somar, use _DATAEXTRACTION (Extração de dados): escolha os objetos, marque a propriedade Comprimento, agrupe por layer e exporte para uma planilha.',
        'Some na planilha e repita para cada layer. Se o desenho mudar, refaça a extração.',
      ],
      problema: 'A extração de dados tem muitas telas e opções, e quem faz isso toda semana acaba dependendo de uma rotina LISP baixada da internet.',
    },
    kit: {
      comando: 'KPMEDIR',
      gratis: 'Medir e escrever a medida na linha é grátis para sempre no Kit, mesmo depois do teste.',
      passos: [
        'Digite KPMEDIR e selecione as linhas (ou a planta inteira).',
        'O Kit soma linhas, polilinhas, arcos e splines (e os objetos lineares do Civil 3D) e mostra o total de cada layer, na hora.',
        'KPMEDIDA escreve o comprimento no meio de cada linha, para conferir trecho por trecho.',
        'KPTABELA monta a tabela de metragem por layer, com custo, direto no desenho (recurso do plano).',
      ],
    },
    dica: { texto: 'O cliente mandou o terreno marcado no Google Earth? Importe o KML ou KMZ no AutoCAD de graça, já em UTM e com a área.', href: 'importar-kml-autocad/', rotulo: 'Importar KML no AutoCAD' },
    perguntas: [
      { p: 'É grátis mesmo?', r: 'Sim. O Medidor de Linhas (KPMEDIR e KPMEDIDA) continua grátis depois dos 7 dias de teste. A tabela de metragem com custo faz parte do plano.' },
      { p: 'Soma polilinhas e arcos também?', r: 'Sim. Linhas, polilinhas, arcos e splines entram na soma, cada um no seu layer. No Civil 3D, os objetos lineares também.' },
      { p: 'Serve para quantitativo de instalações?', r: 'É o uso mais comum: tubulação de água e esgoto, eletrodutos e fiação, rodapé, soleiras, cercas e guarda-corpos.' },
      { p: 'E se o desenho não tiver unidade definida?', r: 'O Kit avisa quando a unidade do desenho não está definida e mostra em qual unidade considerou as medidas, para você não errar a metragem.' },
    ],
  },
  {
    slug: 'importar-kml-autocad',
    titulo: 'Importar KML/KMZ no AutoCAD grátis, já em UTM | Kit Projetista',
    descricao: 'Importe para o AutoCAD o KML ou KMZ do Google Earth (polígono do terreno, pontos e linhas) em 1 minuto, já em UTM SIRGAS 2000 e com a área. Grátis para sempre.',
    curto: 'Importar KML no AutoCAD',
    selo: 'TUTORIAL · KML NO AUTOCAD',
    youtube: 'GUCfiTZlXB0',
    youtubeData: '2026-10-30T15:00:00-03:00',
    h1: 'Como importar KML e KMZ do Google Earth no AutoCAD',
    destaque: 'já em UTM.',
    chamada: 'Funciona com o polígono do terreno marcado no Google Earth: o cliente mandou o KMZ pelo WhatsApp e, em 1 minuto, o lote está no desenho, em escala, nas coordenadas certas e com a área. Veja por que o AutoCAD não abre KML e como importar de graça.',
    alterno: 'es/importar-kml-autocad',
    dica: { texto: 'Vai precisar também da planta de situação do lote? Gere grátis pelo CEP, com as ruas reais, e baixe em DXF.', href: 'planta-de-situacao/', rotulo: 'Gerar a planta de situação' },
    manual: {
      titulo: 'No AutoCAD, sem plugin',
      passos: [
        'O AutoCAD comum não abre KML nem KMZ: o arquivo é um mapa em latitude e longitude, e o desenho trabalha em metros.',
        'O caminho mais comum é um site conversor de KML para DXF: você envia o arquivo do cliente para um servidor de terceiros e baixa o DXF.',
        'O DXF convertido costuma vir em graus ou num sistema de coordenadas diferente, fora de escala ou longe da origem, e precisa ser movido e escalado à mão.',
        'Para ter a área certa e casar com o levantamento, ainda é preciso converter para UTM SIRGAS 2000 no fuso da obra.',
      ],
      problema: 'São vários programas e sites para um arquivo só, e um erro de fuso ou de escala muda a área do lote sem você perceber.',
    },
    kit: {
      comando: 'KPIMPORTAR',
      gratis: 'Importar KML, KMZ, GPX, GeoJSON e CSV é grátis para sempre no Kit, mesmo depois do teste.',
      passos: [
        'Digite KPIMPORTAR (ou clique em Importar, no grupo Mapa do Ribbon) e escolha o arquivo: KML, KMZ, GPX, GeoJSON ou CSV de pontos.',
        'O Kit converte para UTM SIRGAS 2000 no fuso certo e desenha tudo em escala real: cada pasta do Google Earth vira uma layer.',
        'Pontos entram com o nome, linhas como polilinhas e cada polígono com a área em m² escrita no meio.',
        'Depois do projeto pronto, KPEXPORTAR devolve o desenho para o Google Earth em KMZ, com área e perímetro, para mandar ao cliente (recurso do plano).',
      ],
    },
    perguntas: [
      { p: 'É grátis mesmo?', r: 'Sim. A importação (KPIMPORTAR) e a localização do desenho (KPGEOREF) continuam grátis depois dos 7 dias de teste. Exportar o desenho para o Google Earth faz parte do plano.' },
      { p: 'O arquivo é enviado para algum site?', r: 'Não. O Kit lê o KML direto no seu computador, sem internet. O arquivo do cliente não sai da sua máquina.' },
      { p: 'Qual a diferença entre KML e KMZ?', r: 'O KMZ é o mesmo KML compactado, como um ZIP. O Google Earth salva em KMZ por padrão. O Kit abre os dois.' },
      { p: 'A área do polígono fica certa?', r: 'Sim. O desenho entra em UTM SIRGAS 2000, em metros, no fuso da obra, então a área calculada é a área real do terreno no plano UTM.' },
      { p: 'Dá para importar pontos do levantamento topográfico?', r: 'Sim. Um CSV ou TXT com nome, E, N e cota (ou latitude e longitude) entra como pontos com o nome. O Kit aceita o CSV do Excel em português, com ponto e vírgula e vírgula decimal.' },
      { p: 'Cai no lugar certo da planta de situação?', r: 'Sim. A planta de situação do Kit (KPSITUACAO) grava a localização no desenho, e o KML importado depois cai em cima das ruas certas.' },
    ],
  },
  {
    slug: 'malha-de-coordenadas-autocad',
    titulo: 'Como fazer malha de coordenadas UTM no AutoCAD',
    descricao: 'Crie a malha de coordenadas (quadrícula UTM) no AutoCAD com moldura, cruzetas ou linhas e os valores de E e N nas bordas, sem desenhar linha por linha. Com o Kit Projetista.',
    curto: 'Malha de coordenadas no AutoCAD',
    selo: 'TUTORIAL · MALHA DE COORDENADAS',
    youtube: 'GUCfiTZlXB0',
    youtubeData: '2026-10-30T15:00:00-03:00',
    h1: 'Como fazer malha de coordenadas UTM no AutoCAD',
    destaque: 'em um comando.',
    chamada: 'A prefeitura, o cartório ou o INCRA pediram a planta com a malha de coordenadas? Veja como ela é feita à mão no AutoCAD e como sair pronta, com moldura e os valores de E e N, em segundos.',
    manual: {
      titulo: 'No AutoCAD, sem plugin',
      passos: [
        'Descubra a primeira coordenada redonda dentro da área (por exemplo, E 312.500 e N 7.456.300) com o comando ID, e desenhe ali uma linha vertical e uma horizontal.',
        'Copie as linhas no espaçamento escolhido (10, 50, 100 m) com ARRAYRECT ou OFFSET, até cobrir a área toda.',
        'Desenhe a moldura e corte o que passou dela com TRIM, ou troque as linhas por cruzetas nos cruzamentos, uma a uma.',
        'Escreva cada valor de E e N nas bordas, com o texto girado nas laterais, conferindo o número de cada linha.',
      ],
      problema: 'É trabalho repetitivo e fácil de errar: um valor digitado errado ou uma linha fora do múltiplo certo passa despercebido. E, se a área ou o espaçamento mudar, é preciso refazer tudo.',
    },
    kit: {
      comando: 'KPMALHA',
      passos: [
        'Digite KPMALHA (ou clique em Malha de coordenadas, no grupo Topografia do Ribbon).',
        'Clique dois cantos da área, ou dê Enter e selecione o lote ou o levantamento: a moldura se ajusta em volta.',
        'Aceite o espaçamento sugerido pelo Kit ou digite outro, e escolha entre cruzetas nos cruzamentos ou linhas inteiras.',
        'O Kit desenha a moldura, as cruzetas ou linhas nos valores redondos e escreve E e N nos quatro lados, nas layers MALHA-COORDENADAS e MALHA-TEXTOS.',
      ],
    },
    dica: { texto: 'O cliente mandou o terreno marcado no Google Earth? Importe o KML ou KMZ no AutoCAD de graça, já em UTM e com a área.', href: 'importar-kml-autocad/', rotulo: 'Importar KML no AutoCAD' },
    perguntas: [
      { p: 'O desenho precisa estar em coordenadas UTM?', r: 'Se o desenho está em UTM, a malha usa as coordenadas dele. Se foi georreferenciado pelo Kit (planta de situação, importação de KML ou KPGEOREF), a malha mostra as coordenadas UTM reais mesmo com o desenho deslocado.' },
      { p: 'Qual espaçamento usar?', r: 'Depende do tamanho da área e da escala da prancha. O Kit sugere um valor redondo que dá de 5 a 8 linhas no maior lado: em um lote urbano costuma ser 10 ou 20 m; em uma gleba, 100 ou 200 m.' },
      { p: 'Cruzetas ou linhas inteiras?', r: 'As cruzetas deixam a planta mais limpa e são o mais comum em plantas de loteamento e georreferenciamento. As linhas inteiras ajudam a ler a posição de qualquer ponto. O Kit faz os dois.' },
      { p: 'Se eu mudar a área, preciso apagar a malha antiga?', r: 'Não. Rode o KPMALHA de novo: ele pergunta se quer substituir a malha anterior.' },
      { p: 'Funciona no Civil 3D?', r: 'Sim. O Kit Projetista funciona no AutoCAD e no Civil 3D, da versão 2015 em diante.' },
    ],
  },
  {
    slug: 'transformar-linhas-em-bloco-autocad',
    titulo: 'Como transformar linhas soltas em bloco no AutoCAD',
    descricao: 'Planta com símbolos desenhados soltos, sem bloco? Transforme um em bloco e troque todas as cópias iguais de uma vez, mesmo giradas ou espelhadas. Com o Kit Projetista.',
    curto: 'Linhas soltas em bloco no AutoCAD',
    selo: 'TUTORIAL · CORRETOR DE PLANTA',
    youtube: 'ziXFoBGyYGc',
    youtubeData: '2026-11-01T22:40:00-03:00',
    h1: 'Como transformar linhas soltas em bloco no AutoCAD',
    destaque: 'todas as cópias de uma vez.',
    chamada: 'Recebeu uma planta com tomadas, janelas ou móveis desenhados com linhas soltas, sem bloco? Veja como isso é corrigido à mão no AutoCAD e como trocar todas as cópias iguais pelo seu bloco em um comando.',
    manual: {
      titulo: 'No AutoCAD, sem plugin',
      passos: [
        'Transforme um dos símbolos em bloco com o comando BLOCK, escolhendo o ponto base.',
        'Procure na planta cada cópia desenhada solta do mesmo símbolo, uma por uma.',
        'Para cada cópia, apague as linhas e insira o bloco no mesmo lugar, acertando o giro e o espelhamento à mão.',
        'Repita para cada tipo de símbolo (tomada, interruptor, janela, móvel) e confira se nenhuma cópia ficou para trás.',
      ],
      problema: 'Em uma planta com dezenas de símbolos, isso leva horas e é fácil esquecer uma cópia ou inserir o bloco girado errado. E, enquanto os símbolos não viram bloco, a contagem de blocos e os levantamentos não enxergam nada.',
    },
    kit: {
      comando: 'KPCORRIGIR',
      passos: [
        'Transforme UM símbolo em bloco com o comando BLOCK (ex.: "Janela" ou "Tomada média").',
        'Digite KPCORRIGIR e selecione a planta com uma janela, deixando a legenda de fora.',
        'Digite B (Blocos-modelo), clique no bloco que você criou e tecle Enter.',
        'O Kit destaca as cópias soltas iguais, mesmo giradas ou espelhadas. Tecle Enter (Sim) e ele troca todas pelo seu bloco, no lugar e no ângulo certos.',
      ],
    },
    dica: { texto: 'O cliente mandou o terreno marcado no Google Earth? Importe o KML ou KMZ no AutoCAD de graça, já em UTM e com a área.', href: 'importar-kml-autocad/', rotulo: 'Importar KML no AutoCAD' },
    perguntas: [
      { p: 'Funciona com símbolos girados ou espelhados?', r: 'Sim. O Kit compara a forma do símbolo, não a posição: acha as cópias em qualquer ângulo e espelhadas e insere o bloco com o mesmo giro e espelhamento.' },
      { p: 'E se o símbolo estiver em mais de uma layer?', r: 'Funciona. Símbolos com o traço numa layer e o texto ou a hachura noutra também são reconhecidos (versão 1.9.6 em diante).' },
      { p: 'Preciso criar o bloco antes?', r: 'No modo Blocos-modelo, sim: você cria um bloco de cada tipo com o BLOCK. Se preferir, também dá para clicar numa figura solta e escrever o nome (Cama, Tomada, Lâmpada...): o Kit cria o bloco e troca todas as iguais.' },
      { p: 'O desenho está marcado em milímetros, mas desenhado em metros. Funciona?', r: 'Sim. O Kit percebe quando a unidade marcada não bate com as medidas do desenho, avisa na linha de comando e usa a unidade certa.' },
      { p: 'Para que serve depois?', r: 'Com os símbolos em bloco, a contagem de blocos, o levantamento de material elétrico (KPLEVELETRICA) e o 3D da elétrica (KPELETRICA3D) passam a contar tudo.' },
      { p: 'Dá para desfazer?', r: 'Sim. Um Ctrl+Z desfaz a troca inteira.' },
    ],
  },
  {
    slug: 'exportar-poligono-google-earth-autocad',
    titulo: 'Como passar um polígono do Google Earth para o AutoCAD',
    descricao: 'Desenhe ou receba o polígono do terreno no Google Earth, salve em KMZ e abra no AutoCAD em escala, em UTM SIRGAS 2000 e com a área. Passo a passo grátis.',
    curto: 'Polígono do Google Earth no AutoCAD',
    selo: 'TUTORIAL · GOOGLE EARTH PARA AUTOCAD',
    h1: 'Como passar um polígono do Google Earth para o AutoCAD',
    destaque: 'em escala e com a área.',
    chamada: 'Marcou o terreno no Google Earth (ou o cliente marcou e mandou) e precisa dele no projeto? O Google Earth não exporta DWG nem DXF, mas salva o polígono em KMZ, e o KMZ entra no AutoCAD em 1 minuto, de graça.',
    guia: {
      titulo: 'Passo a passo',
      passos: [
        { titulo: 'Desenhe o polígono no Google Earth Pro', texto: 'No Google Earth Pro (no computador), clique em "Adicionar polígono", dê um nome, como "Terreno", e clique nos cantos do lote no mapa. Clique em OK para terminar.' },
        { titulo: 'Salve em KMZ', texto: 'No painel Lugares, clique com o botão direito no polígono e escolha "Salvar lugar como...". Deixe o tipo KMZ e salve. Se quiser levar vários itens juntos, coloque todos numa pasta e salve a pasta.' },
        { titulo: 'No Google Earth da web', texto: 'Se usa o Google Earth no navegador: crie um Projeto, desenhe com "Desenhar linha ou forma" e, no menu do projeto (os três pontinhos), escolha "Exportar como arquivo KML". Se o cliente mandou o arquivo pelo WhatsApp, é só salvar no computador.' },
        { titulo: 'Abra o AutoCAD com o Kit', texto: 'Com o Kit Projetista instalado, digite KPIMPORTAR (ou clique em Importar, no grupo Mapa da aba Kit Projetista) e escolha o KMZ ou KML.' },
        { titulo: 'Confira a área', texto: 'O polígono entra em UTM SIRGAS 2000, em metros e no fuso certo, com a área em m² escrita no meio. Cada pasta do Google Earth vira uma layer.' },
        { titulo: 'Devolva para o cliente (opcional)', texto: 'Com o projeto pronto, o KPEXPORTAR gera um KMZ do desenho para o cliente abrir no Google Earth, com área e perímetro. Esse recurso faz parte do plano; a importação é grátis para sempre.' },
      ],
    },
    dica: { texto: 'Precisa também da planta de situação do terreno? Gere grátis pelo CEP, com as ruas reais, e baixe em DXF.', href: 'planta-de-situacao/', rotulo: 'Gerar a planta de situação' },
    perguntas: [
      { p: 'O Google Earth exporta DWG ou DXF?', r: 'Não. O Google Earth só salva em KML ou KMZ. Por isso é preciso converter, e o Kit faz isso dentro do próprio AutoCAD, sem site conversor.' },
      { p: 'A área do polígono fica igual à do Google Earth?', r: 'Fica muito próxima. O Kit calcula a área no plano UTM SIRGAS 2000, que é o que se usa em projeto e levantamento. Diferenças pequenas vêm da projeção e da precisão do clique no mapa.' },
      { p: 'Serve como levantamento topográfico?', r: 'Não. O polígono do Google Earth é bom para estudo, implantação inicial e planta de situação, mas não substitui o levantamento de um topógrafo.' },
      { p: 'É grátis?', r: 'Sim. Importar KML, KMZ, GPX, GeoJSON e CSV é grátis para sempre no Kit, mesmo depois dos 7 dias de teste.' },
      { p: 'Funciona no AutoCAD LT?', r: 'Não. O Kit funciona no AutoCAD 2015 a 2027 e no Civil 3D, no Windows. O AutoCAD LT não aceita plugins.' },
    ],
  },
  {
    slug: 'es/importar-kml-autocad',
    idioma: 'es',
    alterno: 'importar-kml-autocad',
    titulo: 'Importar KML y KMZ a AutoCAD (KMZ a DWG) gratis, en UTM',
    descricao: 'Pasa el KML o KMZ de Google Earth a AutoCAD y guárdalo en DWG: polígono del terreno, puntos y líneas en 1 minuto, ya en coordenadas UTM y con el área. Gratis para siempre.',
    curto: 'Importar KML a AutoCAD',
    selo: 'TUTORIAL · KML A AUTOCAD',
    h1: 'Cómo importar KML y KMZ de Google Earth a AutoCAD',
    destaque: 'ya en UTM.',
    chamada: '¿El cliente marcó el terreno en Google Earth y te envió el archivo? AutoCAD no abre KML, pero con el Kit Projetista el polígono entra al dibujo en 1 minuto, a escala real, en la zona UTM correcta y con el área. La importación es gratis para siempre.',
    manual: {
      titulo: 'En AutoCAD, sin plugin',
      passos: [
        'AutoCAD no abre KML ni KMZ: el archivo está en latitud y longitud, y el dibujo trabaja en metros.',
        'Lo más común es usar un sitio web que convierte KML a DXF: subes el archivo del cliente a un servidor de terceros y descargas el DXF.',
        'El DXF convertido suele venir en grados o en otro sistema de coordenadas, fuera de escala o lejos del origen, y hay que moverlo y escalarlo a mano.',
        'Para tener el área correcta y que coincida con el levantamiento, todavía hay que pasarlo a UTM en la zona de la obra.',
      ],
      problema: 'Son varios programas y sitios para un solo archivo, y un error de zona o de escala cambia el área del terreno sin que lo notes.',
    },
    kit: {
      comando: 'KPIMPORTAR',
      gratis: 'Importar KML, KMZ, GPX, GeoJSON y CSV es gratis para siempre, incluso después de la prueba de 7 días.',
      passos: [
        'Escribe KPIMPORTAR (o haz clic en Import, en el grupo Map de la pestaña Kit Projetista) y elige el archivo: KML, KMZ, GPX, GeoJSON o CSV de puntos.',
        'El Kit calcula la zona UTM a partir de la ubicación (norte o sur) y dibuja todo a escala real: cada carpeta de Google Earth se convierte en una capa.',
        'Los puntos entran con su nombre, las líneas como polilíneas y cada polígono con el área en m² escrita en el centro.',
        'La interfaz del Kit está en inglés y portugués: en Windows en español se abre en inglés automáticamente.',
      ],
    },
    perguntas: [
      { p: '¿Es gratis de verdad?', r: 'Sí. La importación (KPIMPORTAR) sigue gratis después de los 7 días de prueba. Las demás herramientas del Kit forman parte del plan de pago.' },
      { p: '¿El Kit está en español?', r: 'Todavía no. La interfaz está en inglés y portugués; si tu Windows está en español, el Kit se abre en inglés. Los comandos son los mismos en cualquier idioma.' },
      { p: '¿Funciona fuera de Brasil?', r: 'Sí. El Kit calcula la zona UTM y el hemisferio a partir de las coordenadas del archivo, así que el terreno entra en la posición correcta en cualquier país.' },
      { p: '¿El archivo se envía a algún sitio web?', r: 'No. El Kit lee el KML directamente en tu computadora, sin internet. El archivo del cliente no sale de tu máquina.' },
      { p: '¿Cómo convertir KMZ a DWG?', r: 'Importa el KMZ con KPIMPORTAR: el terreno entra al dibujo ya en UTM y a escala. Después usa Guardar como (SAVEAS) › Dibujo de AutoCAD (*.dwg). Sin sitios de conversión y sin subir el archivo del cliente a internet.' },
      { p: '¿Cuál es la diferencia entre KML y KMZ?', r: 'El KMZ es el mismo KML comprimido, como un ZIP. Google Earth guarda en KMZ por defecto. El Kit abre los dos.' },
      { p: '¿Funciona en AutoCAD LT?', r: 'No. El Kit funciona en AutoCAD 2015 a 2027 y en Civil 3D, en Windows. AutoCAD LT no acepta plugins.' },
    ],
  },
];

export const buscarTutorial = (slug: string) => TUTORIAIS.find((t) => t.slug === slug);
