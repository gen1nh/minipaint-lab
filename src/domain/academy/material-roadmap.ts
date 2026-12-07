import { wimpelManual } from './workshop';

type Product = { name: string; source?: string };
type Material = {
  name: string;
  economical: Product;
  upgrade: Product;
  note?: string;
};

type DidacticStep = {
  title: string;
  how: string;
  mistake: string;
};

type QuickDecisionOption = {
  id: string;
  label: string;
  summary: string;
  recommendation: string;
};

type StageVideo = {
  id: string;
  title: string;
  creator: string;
  language: string;
};

type Stage = {
  id: string;
  title: string;
  summary: string;
  video: StageVideo;
  skills: string[];
  guides: DidacticStep[];
  lab: {
    title: string;
    subtitle: string;
    options: QuickDecisionOption[];
  };
  checkpoint: string;
  materials: Material[];
  lesson: { title: string; path: string };
  optional?: boolean;
};

export const materialRoadmap: Stage[] = [
  {
    id: 'preparo',
    title: 'Preparar a peça',
    summary:
      'Garanta superfície limpa e primer fino antes de abrir as tintas — metade dos problemas de descascamento nasce aqui.',
    video: {
      id: 'OvpjKfada40',
      title: 'Como preparar suas miniaturas plásticas (+Primer Spray)',
      creator: 'Pintando Miniaturas',
      language: 'Português (Brasil)',
    },
    lesson: {
      title: 'Assistir à aula de preparação e primer',
      path: 'cursos/fundamentos/prep',
    },
    skills: [
      'Identificar o material da miniatura',
      'Remover marcas sem apagar detalhes',
      'Aplicar primer compatível em camada fina',
    ],
    guides: [
      {
        title: 'Identificar o material da miniatura',
        how: 'Confira se a peça é resina 3D (rígida e levemente frágil), plástico de kit (PS cinza) ou PVC de boardgame (levemente flexível).',
        mistake:
          'Aplicar spray automotivo ou primer com solvente forte direto em PVC/resina mal curada deixa a peça pegajosa.',
      },
      {
        title: 'Remover marcas sem apagar detalhes',
        how: 'Corte sobras de suporte rente com alicate reto, raspe linhas de molde usando o dorso da lâmina a 90° e finalize com lixa fina úmida (#600–#1000).',
        mistake:
          'Lixar resina a seco gera pó fino irritante e arredonda quinas vivas de armadura e cabelo.',
      },
      {
        title: 'Aplicar primer compatível em camada fina',
        how: 'Faça passadas curtas a ~20 cm de distância deixando secar entre camadas. O objetivo é ancorar a tinta, não cobrir tudo numa borrifada só.',
        mistake:
          'Encharcar a miniatura de primer entope olhos, textura de tecido e sulcos profundos.',
      },
    ],
    lab: {
      title: 'Guia rápido por material da peça',
      subtitle: 'Escolha do que sua miniatura é feita para saber como preparar:',
      options: [
        {
          id: 'resina',
          label: 'Resina 3D',
          summary: 'Lave com álcool isopropílico e garanta pós-cura seca antes de lixar.',
          recommendation:
            'Lixe marcas de suporte sempre com água (#600–#1000). Use primer acrílico (pincel ou aerógrafo) em 2 passadas leves.',
        },
        {
          id: 'pvc',
          label: 'PVC / Boardgame',
          summary: 'Material flexível que costuma vir com desmoldante de fábrica.',
          recommendation:
            'Lave com detergente neutro e escova macia antes do primer. Prefira primer acrílico à base d’água para evitar reação pegajosa.',
        },
        {
          id: 'ps',
          label: 'Plástico rígido (Kit)',
          summary: 'Superfície lisa e estável, fácil de raspar e colar.',
          recommendation:
            'Raspe linhas de molde com lâmina a 90°, passe esponja abrasiva fina (#1000) nas áreas lisas e aplique qualquer primer para modelismo.',
        },
      ],
    },
    checkpoint:
      'A peça está limpa, sem pó, e o primer seco cobre a superfície sem esconder a textura.',
    materials: [
      {
        name: 'Peça para praticar',
        economical: { name: 'Miniatura plástica simples ou peça de teste' },
        upgrade: { name: 'Miniatura já preparada para pintura' },
        note: 'Prefira uma peça com áreas grandes. Uma peça já preparada permite seguir direto para o pincel.',
      },
      {
        name: 'Lixa fina, se houver marcas',
        economical: {
          name: 'Norton Lixa d’Água T223',
          source:
            'https://www.nortonabrasives.com/pt-br/folha-de-lixa-dagua-t223',
        },
        upgrade: {
          name: 'Tamiya Sanding Sponge Sheet 1000',
          source: 'https://www.tamiya.com/english/products/87149/index.html',
        },
        note: 'Escolha a granulação conforme a superfície. Em resina, siga a pós-cura e o controle de pó indicados pelo fabricante.',
      },
      {
        name: 'Primer, se a peça estiver crua',
        economical: {
          name: 'Acrilex Primer para Metais, PET e Vidro',
          source:
            'https://acrilex.com.br/produto/primer-para-metais-pet-e-vidro/',
        },
        upgrade: {
          name: 'Vallejo Surface Primer Grey',
          source:
            'https://acrylicosvallejo.com/wp-content/uploads/2025/10/Catalogo_2026-R02.pdf',
        },
        note: 'O Acrilex é indicado para metais, PET e vidro. Para plástico de outro tipo ou resina, confira a indicação do primer e teste num retalho.',
      },
    ],
  },
  {
    id: 'primeira-pintura',
    title: 'Pintar a pincel',
    summary:
      'Domine diluição e carga do pincel para pintar cores limpas em 2 demãos finas sem esconder o relevo.',
    video: {
      id: 'lwJtzvME6KA',
      title: 'Diluição de Tinta para Pincel: Do Básico ao Avançado',
      creator: 'Pintando Miniaturas',
      language: 'Português (Brasil)',
    },
    lesson: {
      title: 'Assistir à aula de controle do pincel',
      path: 'cursos/fundamentos/brush-control',
    },
    skills: [
      'Controlar a carga do pincel',
      'Ajustar a consistência da tinta',
      'Aplicar cor-base sem cobrir os detalhes',
    ],
    guides: [
      {
        title: 'Controlar a carga do pincel',
        how: 'Molhe apenas até a metade das cerdas. Antes de tocar na miniatura, encoste e gire levemente a ponta num papel absorvente.',
        mistake:
          'Deixar tinta subir até a virola de metal resseca a raiz das cerdas e faz a ponta abrir em leque.',
      },
      {
        title: 'Ajustar a consistência da tinta',
        how: 'Misture água limpa aos poucos na paleta até a tinta correr suave (consistência de leite) e testar liso nas costas da mão sem encolher em gotas.',
        mistake:
          'Usar tinta direto do pote cria marcas de pincelada grossas que não somem nas camadas seguintes.',
      },
      {
        title: 'Aplicar cor-base sem cobrir os detalhes',
        how: 'Pinte 2 a 3 demãos finas esperando a anterior secar por completo (~2 minutos) antes de repassar.',
        mistake:
          'Tentar cobrir primer escuro com tinta clara em uma única camada grossa mancha e cria textura áspera.',
      },
    ],
    lab: {
      title: 'Qual diluição usar agora?',
      subtitle: 'Selecione o tipo de camada para ver o ponto certo na paleta:',
      options: [
        {
          id: 'base',
          label: 'Cor-base (1ª camada)',
          summary: 'Cobertura uniforme mantendo sulcos limpos.',
          recommendation:
            'Consistência de leite integral (cerca de 3:1 tinta:água dependendo da marca). A primeira demão pode ficar levemente falhada — cubra na 2ª.',
        },
        {
          id: 'layer',
          label: 'Camadas / Luzes',
          summary: 'Transições suaves sem degraus visíveis.',
          recommendation:
            'Um pouco mais fina que a base (~2:1 ou 1:1). Descarregue bem no papel para não empoçar fora da área iluminada.',
        },
        {
          id: 'glaze',
          label: 'Glaze (Filtro de cor)',
          summary: 'Tinge levemente a camada de baixo sem apagá-la.',
          recommendation:
            'Bem diluída (~1:3 ou mais), quase translúcida na unha. Retire o excesso no papel antes de encostar na peça.',
        },
      ],
    },
    checkpoint:
      'Você consegue aplicar uma cor uniforme em camadas finas, sem poças nos recessos.',
    materials: [
      {
        name: 'Pincel redondo com boa ponta',
        economical: {
          name: 'Condor Pincel Artístico Redondo 4415',
          source:
            'https://www.condor.ind.br/produto/pintura-artistica/pincel-artistico-redondo-4415',
        },
        upgrade: {
          name: 'The Army Painter Hobby Starter Brush Set',
          source:
            'https://thearmypainter.com/products/brushes-hobby-starter-brush-set-tl5067p',
        },
        note: 'Um bom redondo já cobre a maior parte da primeira pintura.',
      },
      {
        name: 'Tintas acrílicas',
        economical: {
          name: 'Corfix Decorfix Fosca',
          source:
            'https://www.corfix.com.br/wp-content/uploads/2016/11/Tintas-Acrilicas-Decorativas-CORFIX.pdf',
        },
        upgrade: {
          name: 'The Army Painter Warpaints Fanatic Starter Set',
          source:
            'https://thearmypainter.com/products/warpaints-fanatic-warpaints-fanatic-starter-set-wp8066p',
        },
        note: 'Comece com branco, preto, a cor principal da peça e uma de destaque. Teste a tinta artesanal em uma área preparada. O Starter Set já inclui pincel, miniatura e primer para pincel.',
      },
      {
        name: 'Paleta e limpeza',
        economical: { name: 'Pires branco, copo de água e papel absorvente' },
        upgrade: {
          name: 'The Army Painter Wet Palette',
          source:
            'https://thearmypainter.com/products/tools-wet-palette-tl5051p',
        },
        note: 'Use água ou o diluente indicado pela tinta. A paleta úmida é um upgrade para sessões mais longas.',
      },
      {
        name: 'Iluminação da bancada',
        economical: { name: 'Luminária que você já tem ou luz de janela' },
        upgrade: { name: 'Luminária de mesa ajustável com luz neutra' },
      },
    ],
  },
  {
    id: 'acabamento',
    title: 'Luz, sombra e acabamento',
    summary:
      'Construa leitura de volume à distância separando sombra, tom médio e brilho antes de selar com verniz.',
    video: {
      id: 'CgOZihDQZeU',
      title:
        'Guia básico de LUZ e SOMBRA para pintura de miniaturas - Iniciantes e principiantes',
      creator: 'Pintando Miniaturas',
      language: 'Português (Brasil)',
    },
    lesson: {
      title: 'Assistir à aula de luz e sombra',
      path: 'cursos/cel/values',
    },
    skills: [
      'Separar sombra, base e luz',
      'Fazer linhas e retoques com controle',
      'Escolher entre borda chapada e transição suave',
    ],
    guides: [
      {
        title: 'Separar sombra, base e luz',
        how: 'Defina uma única direção de luz (geralmente de cima para baixo) e crie contraste visível mesmo a um braço de distância.',
        mistake:
          'Fazer sombras e brilhos tímidos demais deixa a miniatura chapada sob luz ambiente comum.',
      },
      {
        title: 'Fazer linhas e retoques com controle',
        how: 'Apoie os dois punhos juntos na mesa para travar tremores e puxe traços finos em sua direção usando a lateral ou a ponta seca.',
        mistake:
          'Pintar no ar com os braços soltos multiplica borrões em olhos, fivelas e linhas de cel shading.',
      },
      {
        title: 'Escolher entre borda chapada e transição suave',
        how: 'Mantenha recortes duros em estilo anime/comic ou suavize bordas com camadas finas entre os tons no realismo.',
        mistake:
          'Passar verniz brilhante em peça inteira cria reflexos que competem com a luz pintada manualmente.',
      },
    ],
    lab: {
      title: 'Escolha de estilo e verniz final',
      subtitle: 'Veja como adaptar contraste e proteção ao estilo do projeto:',
      options: [
        {
          id: 'cel',
          label: 'Anime / Cel shading',
          summary: 'Planos chapados bem recortados e linhas nítidas de contorno.',
          recommendation:
            'Use 3 a 4 valores sem degradê no meio e feche com verniz 100% fosco para eliminar brilhos reais indesejados.',
        },
        {
          id: 'realismo',
          label: 'Realismo / Exposição',
          summary: 'Degradê controlado com texturas diferenciadas (tecido × metal).',
          recommendation:
            'Misture glazes nas transições e use verniz fosco em pele/tecido e acetinado apenas em couro ou metal.',
        },
        {
          id: 'wargame',
          label: 'Mesa / Boardgame',
          summary: 'Leitura forte em grupos de peças resistentes ao manuseio.',
          recommendation:
            'Capriche nas luzes de borda (edge highlight) e aplique 2 demãos finas de verniz fosco acrílico para proteger do toque.',
        },
      ],
    },
    checkpoint:
      'Dá para distinguir os volumes à distância, e você consegue repetir a mesma marca em uma peça de teste.',
    materials: [
      {
        name: 'Ponta fina para detalhes',
        economical: {
          name: 'O seu pincel redondo, se a ponta estiver íntegra',
        },
        upgrade: {
          name: 'Winsor & Newton Series 7 Miniature',
          source:
            'https://www.winsornewton.com/products/series-7-kolinsky-sable-brush-series-7-kolinsky-sable-mintature-painting-brush-round',
        },
      },
      {
        name: 'Paleta para misturar tons',
        economical: { name: 'Pires branco e as tintas da primeira pintura' },
        upgrade: {
          name: 'Redgrass Everlasting Wet Palette',
          source: 'https://www.redgrasscreative.com/category/wet-palette/',
        },
      },
    ],
  },
  {
    id: 'aerografo',
    title: 'Aerógrafo',
    summary:
      'Agilize primer, luz zenital e degradês limpos equilibrando diluição, pressão (PSI) e limpeza imediata.',
    video: {
      id: 'JQiF1a0MG4U',
      title: 'Primeiros passos com aerógrafo',
      creator: 'Pintando Miniaturas',
      language: 'Português (Brasil)',
    },
    lesson: { title: 'Ver vídeos de aerógrafo e limpeza', path: 'dicas/aerografo' },
    optional: true,
    skills: [
      'Regular o fluxo e testar a pulverização em cartão',
      'Ajustar diluição conforme a linha de tinta',
      'Limpar entre cores e após a sessão',
    ],
    guides: [
      {
        title: 'Regular o fluxo e testar em papel/cartão',
        how: 'Aperte o ar primeiro, puxe a tinta suave, solte a tinta e só então corte o ar (4 tempos). Teste sempre em papel cartão antes da miniatura.',
        mistake:
          'Soltar o ar antes de fechar a agulha deixa uma gota seca na ponta que cospe na próxima borrifada.',
      },
      {
        title: 'Ajustar diluição e pressão (PSI)',
        how: 'Comece com 15–22 PSI e diluição de leite desnatado; dilua no copinho antes ou colocando o diluente no fundo do copo antes da tinta.',
        mistake:
          'Colocar tinta grossa primeiro entope o bico na hora antes mesmo do diluente misturar.',
      },
      {
        title: 'Limpar entre cores e após a sessão',
        how: 'Faça retrolavagem borbulhando suavemente entre trocas e enxágue com limpador específico ao final sem desmontar tudo à força.',
        mistake:
          'Forçar o bico com chaves de metal ou deixar acrílico secar por horas deforma a agulha/bico.',
      },
    ],
    lab: {
      title: 'Diagnóstico rápido de jato',
      subtitle: 'Aconteceu algo estranho no papel de teste? Veja o ajuste imediato:',
      options: [
        {
          id: 'respingo',
          label: 'Pontos / aspecto áspero',
          summary: 'A tinta está secando no ar ou grossa demais.',
          recommendation:
            'Aproxime um pouco o aerógrafo (~10–12 cm), aumente levemente o diluente/retardador ou suba +2 PSI.',
        },
        {
          id: 'aranha',
          label: 'Escorrendo / "aranha"',
          summary: 'Excesso de ar ou tinta fina demais acumulada num ponto.',
          recommendation:
            'Baixe a pressão para 14–18 PSI, afaste a mão ou puxe menos o gatilho de tinta mantendo movimento contínuo.',
        },
        {
          id: 'entupido',
          label: 'Entupindo na ponta (tip dry)',
          summary: 'Pigmento secando na ponta exposta da agulha.',
          recommendation:
            'Limpe a ponta com cotonete úmido de limpador e adicione 1 gota de flow improver / retardador na mistura.',
        },
      ],
    },
    checkpoint:
      'Você consegue fazer pontos e faixas uniformes no cartão e limpar o equipamento conforme o manual.',
    materials: [
      {
        name: 'Aerógrafo de dupla ação',
        economical: {
          name: 'Wimpel MP-1003',
          source: wimpelManual.url,
        },
        upgrade: {
          name: 'Iwata Eclipse HP-CS',
          source: 'https://www.iwata-airbrush.com/airbrushes.html',
        },
        note: 'Inclua as peças de reposição no orçamento. O NEO for Iwata CN é outra opção de entrada para comparar.',
      },
      {
        name: 'Compressor e mangueira',
        economical: {
          name: 'Compressor de bancada com regulador, filtro de umidade e mangueira compatível',
        },
        upgrade: {
          name: 'Iwata Smart Jet Pro',
          source: 'https://www.iwata-airbrush.com/iwata-smart-jet-pro.html',
        },
        note: 'Confira a tensão, as conexões e o que acompanha o compressor antes de comprar.',
      },
      {
        name: 'Tinta, diluente e limpador',
        economical: {
          name: 'Tinta própria para aerógrafo e diluente e limpador indicados pelo fabricante',
        },
        upgrade: {
          name: 'Vallejo Model Air e Airbrush Thinner 71.161',
          source:
            'https://acrylicosvallejo.com/wp-content/uploads/2025/10/Catalogo_2026-R02.pdf',
        },
        note: 'Inclua o limpador compatível. Não use a proporção de uma marca como regra para outra.',
      },
      {
        name: 'Área de aplicação e proteção',
        economical: {
          name: 'Área de aplicação e proteção conforme a ficha de segurança do produto',
        },
        upgrade: {
          name: 'Cabine com exaustão externa, compatível com a tinta usada',
        },
        note: 'A cabine não substitui os demais cuidados indicados na ficha de segurança.',
      },
    ],
  },
];
