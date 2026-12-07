import { condorBrushGuide, iwataCleaning, wimpelManual } from './workshop';

type Lesson = {
  id: string;
  title: string;
  summary: string;
  drill: string;
  tool?: 'primer' | 'mixer' | 'shading';
  colors?: string[];
  video?: CuratedVideo;
  resources?: Resource[];
};
type Resource = {
  title: string;
  creator: string;
  url: string;
  format: 'PDF';
  language: 'Inglês' | 'Português';
  verifiedOn: string;
};
type CuratedVideo = {
  id: string;
  creator: string;
  title: string;
  language: 'pt-BR' | 'en' | 'it';
  level: 'iniciante' | 'intermediário' | 'avançado';
  verifiedOn: string;
};
const verifiedOn = '2026-12-06';
const lexicon: Resource = {
  title: 'Painting Techniques and Results Lexicon',
  creator: 'Warhammer Community',
  url: 'https://assets.warhammer-community.com/eng_hobby-hangout-zc9pb6pzsz-4nwupcj1la.pdf',
  format: 'PDF',
  language: 'Inglês',
  verifiedOn: '2026-11-26',
};
export type Course = {
  id: string;
  title: string;
  description: string;
  level: string;
  coverLesson: string;
  lessons: Lesson[];
};
export const courses: Course[] = [
  {
    id: 'fundamentos',
    coverLesson: 'first-mini',
    title: 'Fundamentos da pintura',
    description: 'Prepare a peça, aplique a cor-base e revise a pintura.',
    level: 'Iniciante',
    lessons: [
      {
        id: 'prep',
        title: 'Preparação e primer',
        summary:
          'Remova linhas de molde e suportes antes do primer. Aplique em passadas curtas (~20 cm) para criar aderência sem tampar os detalhes.',
        drill:
          'Limpe uma peça de teste, aplique duas camadas finas de primer e confira se olhos e sulcos seguem nítidos após secar.',
        tool: 'primer',
        resources: [
          {
            title: 'Warhammer Alliance Leaders’ Guide',
            creator: 'Warhammer Alliance',
            url: 'https://warhammer-alliance.com/wp-content/uploads/sites/16/2024/09/ENG_Warhammer_Alliance_Leaders_Guide_2024.pdf',
            format: 'PDF',
            language: 'Inglês',
            verifiedOn: '2026-11-26',
          },
        ],
        video: {
          id: 'OvpjKfada40',
          creator: 'Pintando Miniaturas',
          title: 'Como preparar suas miniaturas plásticas (+Primer Spray)',
          language: 'pt-BR',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'brush-control',
        title: 'Controle do pincel',
        summary:
          'Controle umidade, espessura da tinta e descarga da ponta em papel antes de tocar a miniatura, evitando que a tinta entre na virola metálica.',
        drill:
          'Trave os dois punhos juntos na mesa e faça dez linhas paralelas finas em papel sem abrir a ponta das cerdas.',
        video: {
          id: 'Gcqhhwq6nHc',
          creator: 'Dana Howl',
          title:
            'Better Brush Control is Easy with these 3 Principles: Wetness, Thickness & Texture',
          language: 'en',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'base',
        title: 'Camadas de base',
        summary:
          'Dilua a tinta com água aos poucos até atingir consistência de leite e construa cor uniforme em 2 a 3 demãos finas sem arrastar camada úmida.',
        drill:
          'Pinte uma área larga da peça com duas demãos bem diluídas, aguardando ~2 minutos de secagem entre cada passagem.',
        tool: 'mixer',
        video: {
          id: 'lwJtzvME6KA',
          creator: 'Pintando Miniaturas',
          title: 'Diluição de Tinta para Pincel: Do Básico ao Avançado',
          language: 'pt-BR',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'wash',
        title: 'Sombras nos recessos',
        summary:
          'Use washes para escurecer dobras e fendas por capilaridade. Se acumular excesso em superfícies planas, sugue rapidamente com pincel limpo e seco.',
        drill:
          'Aplique wash apenas nas dobras e contornos de uma capa ou armadura e remova eventuais poças planas antes de secar.',
        video: {
          id: 'mADYQQOH9a8',
          creator: 'Brushstroke Painting Guides',
          title: 'How To Use Washes & Shades: A Step-By-Step Guide',
          language: 'en',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'drybrush',
        title: 'Luzes com pincel seco',
        summary:
          'Retire quase toda a tinta em superfície texturizada (sem secar em papel demais) e varra de leve apenas os relevos altos sem criar aspecto empoeirado.',
        drill:
          'Realce as quinas de uma base com pedras ou cota de malha usando pincel macio levemente umedecido e tinta bem descarregada.',
        video: {
          id: 'kxuY2NXeI2M',
          creator: 'Artis Opus',
          title: 'DRYBRUSHING: A COMPLETE GUIDE',
          language: 'en',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'first-mini',
        title: 'Pinte sua primeira miniatura',
        summary:
          'Junte base limpa, wash nos recessos e luzes pontuais nas bordas do rosto, armas e capa para concluir a peça inteira com leitura nítida.',
        drill:
          'Separe no máximo 4 cores principais na paleta e complete todas as áreas-base da sua primeira figura antes de detalhar.',
        video: {
          id: 'UQfAyfMc6xs',
          creator: 'Squidmar Miniatures',
          title: 'Painting your first ever miniature? Start here!',
          language: 'en',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'basing',
        title: 'Acabamento da base',
        summary:
          'Finalize a base com textura e cores simples que contrastem com a miniatura, moldando o cenário com materiais nacionais acessíveis.',
        drill:
          'Cubra a base plástica com textura, pinte com um tom mais escuro ou frio que o personagem e sele a borda de preto limpo.',
        video: {
          id: 'wMtw_bykGMU',
          creator: 'Pintando Miniaturas',
          title: 'Como fazer a base da miniatura com MATERIAIS NACIONAIS',
          language: 'pt-BR',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'finish',
        title: 'Revisão e retoques',
        summary:
          'Identifique os cinco erros mais comuns (tinta grossa, borrões em fivelas, falta de contraste, excesso de wash e brilho desigual) e limpe cada contorno.',
        drill:
          'Olhe a peça à distância de um braço sob luz neutra, limpe invazões com a cor-base e finalize com verniz fosco ou acetinado.',
        resources: [lexicon],
        video: {
          id: 'DKIPS5N5f0E',
          creator: 'Lyla Mev - The Mini Witch',
          title:
            '5 Beginner Mistakes RUINING Your Miniature Painting (and how to fix them)',
          language: 'en',
          level: 'iniciante',
          verifiedOn,
        },
      },
    ],
  },
  {
    id: 'cel',
    coverLesson: 'lines',
    title: 'Cel shading anime 2D',
    description: 'Construa luzes chapadas e defina os contornos.',
    level: 'Depois dos fundamentos',
    lessons: [
      {
        id: 'values',
        title: 'Luz e sombra chapadas',
        summary:
          'Defina uma única fonte de luz direcional e separe claramente sombra, tom médio e luz sem tentar suavizar as bordas entre os planos.',
        drill:
          'Teste a regra de três tons no simulador de Cel shading e pinte primeiro os blocos maiores da peça.',
        colors: ['#8c3816', '#d46b26', '#f3a45e'],
        tool: 'shading',
        video: {
          id: 'CgOZihDQZeU',
          creator: 'Pintando Miniaturas',
          title:
            'Guia básico de LUZ e SOMBRA para pintura de miniaturas - Iniciantes e principiantes',
          language: 'pt-BR',
          level: 'iniciante',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'shadow-map',
        title: 'Mapa de sombras em quadrinhos',
        summary:
          'Mapeie onde as sombras projetadas caem antes de detalhar: use luz branca ou preta fotográfica sobre o primer para marcar o mapa exato dos recortes.',
        drill:
          'Fotografe sua peça no primer sob uma única luminária de cima para gravar exatamente onde encerrar cada sombra dura.',
        video: {
          id: 'E9olBV0kP3g',
          creator: 'Green Stuff World',
          title: 'Cel-Shading Miniatures: Achieve a comic look!',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'lines',
        title: 'Contornos e line art',
        summary:
          'Trace linhas escuras finas apenas onde duas superfícies mudam de plano ou cor (dobra de roupa, queixo, músculos) evitando excesso que polua o rosto.',
        drill:
          'Use tinta preta diluída com boa fluidez (ou nanquim acrílico) e pinte os contornos apoiando os punhos na bancada.',
        video: {
          id: 'D0RQLzNgKrc',
          creator: 'Pintando Miniaturas',
          title: 'Como pintar estilo Anime (Cell Shading)',
          language: 'pt-BR',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'color-blocking',
        title: 'Blocos de cor no estilo Borderlands',
        summary:
          'Combine cores saturadas em blocos limpos com hachuras curtas e traços gráficos para dar estética de HQ/cel shading que funciona de qualquer ângulo.',
        drill:
          'Adicione de 2 a 4 hachuras paralelas nos cantos sombreados de um escudo ou ombreira para reforçar o visual de quadrinho.',
        video: {
          id: 'G3rfgSaheGA',
          creator: 'Epic Duck Studios',
          title: 'Comic Style Miniature Painting - Borderlands Style Minis',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'edge-lights',
        title: 'Luzes de recorte',
        summary:
          'Substitua luzes metálicas ou foscas suaves por faixas claras finas e contornos brilhantes nas arestas mais expostas à luz principal.',
        drill:
          'Desenhe filetes claros bem estreitos no topo dos cabelos, gola e dobras voltadas para a luminária.',
        video: {
          id: 'Ixhes5ujQNI',
          creator: "Kiki's Miniatures Mania",
          title:
            'Dipingere miniature in stile CEL-SHADING - Cel-Shaded Miniatures',
          language: 'it',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'toon-study',
        title: 'Estudo rápido de valores',
        summary:
          'Aprenda em 5 minutos como a leitura de valores (claro × escuro) carrega 90% do efeito anime mesmo antes das linhas pretas entrarem na peça.',
        drill:
          'Converta uma foto da sua pintura para preto e branco no celular para conferir se luz e sombra separam claramente sem depender da linha.',
        video: {
          id: 'RaZej_Ra5AY',
          creator: 'MiniQuest 64',
          title: 'CEL SHADING explained In 5 Minutes!',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'anime-project',
        title: 'Projeto: miniatura com acabamento 2D',
        summary:
          'Acompanhe um projeto completo do primer ao verniz 100% fosco — etapa essencial para matar reflexos reais da luz que quebram a ilusão 2D.',
        drill:
          'Feche o estudo completo com duas passadas finas de verniz acrílico fosco para travar todos os tons sob controle.',
        video: {
          id: 'oavnRpQ1ods',
          creator: 'Musha Miniatures',
          title:
            'Creating the Perfect Cell Shaded Miniature: A Step by Step Guide - Painting Kroot Hounds',
          language: 'it',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
    ],
  },
  {
    id: 'realismo',
    coverLesson: 'realism-project',
    title: 'Realismo',
    description: 'Pratique transições suaves para dar volume.',
    level: 'Intermediário',
    lessons: [
      {
        id: 'layers',
        title: 'Transições e volume',
        summary:
          'Entenda como construir profundidade progressiva entre sombra e brilho respeitando a direção da luz e selando cada acabamento.',
        drill:
          'Pinte uma transição em três tons (sombra, médio e luz) num tecido ou capa antes de iniciar misturas finas.',
        resources: [lexicon],
        video: {
          id: 'rVDOMVnJdd0',
          creator: 'Tenda Arcana RPG',
          title: 'Como pintar miniaturas de RPG - Luz, sombra e verniz',
          language: 'pt-BR',
          level: 'intermediário',
          verifiedOn,
        },
      },
      {
        id: 'wet-blending',
        title: 'Mistura úmida na peça',
        summary:
          'Coloque duas tintas ainda molhadas lado a lado na miniatura e mescle a fronteira direto com o pincel limpo úmido para degradês rápidos em minutos.',
        drill:
          'Escolha uma lâmina ou manto liso e aplique sombra e luz frescas juntas, trabalhando apenas a faixa central de encontro.',
        video: {
          id: 'uqFnsbE1Mr4',
          creator: 'Zumikito Miniatures',
          title: 'FASTEST Way to Blend! | Wet Blending explained in 5 minutes',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'glaze',
        title: 'Veladuras e transições suaves',
        summary:
          'Dilua a tinta quase transparente (glaze), retire o excesso em papel toalha e faça passadas finas do ponto claro em direção ao pigmento que deseja intensificar.',
        drill:
          'Suavize os degraus de uma transição feita em camadas aplicando 4 passadas bem secas de glaze do tom intermediário.',
        video: {
          id: 'rEcDL8mLZzo',
          creator: 'Vince Venturella',
          title: 'Ultimate Guide to Glazing - HC 391',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'skin-study',
        title: 'Preparação de uma paleta de pele',
        summary:
          'Observe como tons frios/avermelhados nas sombras enriquecem a pele realista tanto no pincel quanto no aerógrafo, evitando aquele aspecto pálido plástico.',
        drill:
          'Misture sombra quente/avermelhada com tom de pele médio e branco quente na paleta e teste os degraus num busto ou braço.',
        video: {
          id: 'y5zHgw95KyE',
          creator: 'William Lins Colecionáveis',
          title:
            'Tutorial Completo | Pintura de Pele Realista em Impressão 3D | Pincel e Aerógrafo Passo a Passo',
          language: 'pt-BR',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'skin',
        title: 'Pele e expressão',
        summary:
          'Mapeie luzes em testa, maçãs do rosto, ponta do nariz e queixo, reservando um toque sutil de cor fria ou rosada ao redor de olhos, bochechas e barba.',
        drill:
          'Ilumine o topo das bochechas e do nariz em pequenos toques pontilhados (stippling) antes de unir tudo com glaze fino de pele.',
        video: {
          id: 'WNUpeuEM0h4',
          creator: 'Kit Chronicles',
          title: 'How to Paint Realistic Miniature Faces - Step by Step',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'leather',
        title: 'Textura de couro',
        summary:
          'Construa couro crível sem pintura lisa: faça micro-arranhões finos e pontinhos claros nas dobras gastas antes de aplicar uma veladura marrom por cima.',
        drill:
          'Pinte uma bolsa ou bota com marrom escuro e desenhe dezenas de risquinhos ocre nas quinas dobradas.',
        video: {
          id: 'x7SNEi1cOYQ',
          creator: 'Kujo Painting',
          title: 'Paint Leather - Fast and Easy',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
      },
      {
        id: 'realism-project',
        title: 'Projeto: volume e acabamento',
        summary:
          'Use filtros transparentes de cor (color glazing) sobre bases iluminadas em alto contraste para criar sombras vibrantes e tecidos com profundidade real.',
        drill:
          'Aplique sombras azuladas/violetas sob um tecido quente vermelho ou verde usando glaze bem controlado.',
        video: {
          id: 'A13JfFJxtIg',
          creator: 'Dana Howl',
          title: 'How to Glaze Miniatures: A Beginner’s Guide to Color Glazing',
          language: 'en',
          level: 'intermediário',
          verifiedOn: '2026-11-26',
        },
        resources: [lexicon],
      },
    ],
  },
  {
    id: 'efeitos',
    coverLesson: 'nmm-gold',
    title: 'Iluminação, NMM e efeitos',
    description:
      'Domine luz zenital, pintura rápida (Slapchop), NMM e brilho OSL.',
    level: 'Avançado',
    lessons: [
      {
        id: 'zenithal',
        title: 'Luz zenital (Zenithal Highlight)',
        summary:
          'Entenda por que aplicar primer preto seguido de spray ou aerógrafo branco de cima para baixo revela todo o mapa natural de sombras antes da cor.',
        drill:
          'Faça um priming zenital em peça preta borrifando cinza a 45° e branco puro somente de cima a 90°.',
        video: {
          id: '6PgGh6MxPSg',
          creator: 'FORJA PINTADA',
          title: 'DICA DA FORJA - POR QUE USAR O ZENITAL',
          language: 'pt-BR',
          level: 'intermediário',
          verifiedOn,
        },
      },
      {
        id: 'slapchop',
        title: 'Pintura rápida (Slapchop e Contrast)',
        summary:
          'Combine pré-sombreamento escuro, drybrush pesado em cinza/branco e tintas translúcidas (Contrast / Speedpaint / glazes) para pintar rápido sem perder volume.',
        drill:
          'Prepare uma miniatura com fundo preto + drybrush cinza e branco e aplique uma camada uniforme de tinta translúcida.',
        video: {
          id: 'BgipUZi2VdI',
          creator: 'Pintando Miniaturas',
          title: 'SLAPCHOP Explicado: Por Que É a Técnica Mais Rápida',
          language: 'pt-BR',
          level: 'iniciante',
          verifiedOn,
        },
      },
      {
        id: 'tmm',
        title: 'Metais verdadeiros com profundidade',
        summary:
          'Eleve tintas metálicas comuns (True Metallic Metal) combinando sombreados escuros foscos, controle de reflexo e arestas bem marcadas como no NMM.',
        drill:
          'Sombreie uma espada ou placa metálica com wash/tinta fosca escura nas fendas e puxe o brilho final com prata clara só no gume.',
        video: {
          id: 'GdPeJ367b6g',
          creator: 'Vince Venturella',
          title: 'How to Paint Better Looking Steel - Hobby Cheating 293',
          language: 'en',
          level: 'intermediário',
          verifiedOn,
        },
      },
      {
        id: 'nmm-steel',
        title: 'Metal Não Metálico (NMM) — Aço',
        summary:
          'Simule reflexos espelhados de aço usando apenas tintas foscas (preto/azul-aço/cinza/branco): o segredo é o contraste máximo perto das áreas claras.',
        drill:
          'Observe uma lâmina cilindrada ou plana, marque onde bate o reflexo secundário (bounce light) e deixe faixas bem escuras ao lado dos brancos puros.',
        colors: ['#2b313a', '#7c8b9e', '#eef3f8'],
        tool: 'mixer',
        video: {
          id: 'fCKkKrWafZM',
          creator: 'Vince Venturella',
          title: 'Ultimate Guide to Non Metallic Metal - HC 493',
          language: 'en',
          level: 'avançado',
          verifiedOn,
        },
      },
      {
        id: 'nmm-gold',
        title: 'Metal Não Metálico (NMM) — Ouro',
        summary:
          'Construa o efeito dourado fosco transitando de marrom escuro e ocre quente para amarelo claro e pontos pontuais de branco puro nos cantos mais brilhantes.',
        drill:
          'Pinte uma fivela ou ombreira partindo de marrom chocolate escuro até chegar a pontinhos brancos nas quinas superiores.',
        colors: ['#6b4214', '#d49b38', '#f9e39b'],
        video: {
          id: 'f9InRPE2gFk',
          creator: 'Pintando Miniaturas',
          title:
            'Tutorial Básico: Efeito de Metal Dourado (Metal não metálico ou NMM)',
          language: 'pt-BR',
          level: 'intermediário',
          verifiedOn,
        },
      },
      {
        id: 'osl',
        title: 'Iluminação de fonte (OSL)',
        summary:
          'Crie efeito de luz brilhante saindo de lanternas, espadas mágicas ou olhos: a fonte sempre precisa ser o ponto mais claro da peça ao redor de sombras fortes.',
        drill:
          'Deixe o ambiente próximo da luz mais escuro, faça um núcleo quase branco na fonte e aplique halo colorido diminuindo a saturação ao afastar.',
        colors: ['#0f4f5c', '#23b5c4', '#b8f7ff'],
        tool: 'shading',
        video: {
          id: 'OxVBsBpFOjw',
          creator: 'Pintando Miniaturas',
          title: 'Como pintar efeitos de luz - OSL',
          language: 'pt-BR',
          level: 'avançado',
          verifiedOn,
        },
      },
    ],
  },
];

export const academyLibrary: Resource[] = [
  condorBrushGuide,
  wimpelManual,
  ...new Map(
    courses
      .flatMap((course) =>
        course.lessons.flatMap((lesson) => lesson.resources ?? []),
      )
      .map((resource) => [resource.url, resource]),
  ).values(),
  iwataCleaning,
];
