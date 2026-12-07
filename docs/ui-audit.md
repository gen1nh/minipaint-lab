# Auditoria do Pincel Guia

| Área | Problema encontrado | Correção |
| --- | --- | --- |
| Home | “Buscar por cor” aceitava só cinco valores fixos, e o atalho Encontrar cores repetia o destino. | Seletor livre com HEX visível. A ação envia a cor diretamente à busca existente. O catálogo, a extração de imagem e a correção continuam sob Encontrar cores, acessível pelo Laboratório. |
| Busca de texto | Academia e Projetos compartilhavam estilos próprios, o catálogo usava outro tratamento de foco e o Ateliê tinha uma caixa de 26 rem sem a mesma estrutura. O campo da Academia também era esticado pela grade no desktop (138 px medidos a 1.440 px de largura). | Os quatro campos compartilham altura de 44 px, largura máxima de 32 rem, ícone de 20 px, raio e foco. As buscas continuam com suas regras de domínio. |
| Academia | Seis módulos concorrentes, kit destacado duas vezes e pouca distinção entre aula, referência e prática. | Quatro entradas com capas reais e títulos distintos. Cursos concentra o percurso e o progresso, Projetos inclui Treinos, Materiais concentra o kit e Dicas dá acesso aos PDFs. A busca abrange todas as seções. Links antigos preservam seus destinos. |
| Galeria | Três referências ficavam aquém da variedade das técnicas. | Seis vídeos originais, dois por técnica, com capas, autores, idioma, player sob demanda e link original. |
| Misturador, Encontrar cores, Cel shading e Ateliê | Painéis de trabalho e ações tinham alturas e limites que variavam conforme a tela. | Mantidos os painéis com a escala comum de 24 px no desktop e 16 px no celular. Campos e ações principais usam 44 px. Controles compactos de quantidade e amostras conservam seu formato funcional. |

O Laboratório concentra ferramentas interativas. A Academia concentra aulas, prática, materiais e referências. A galeria da Home é uma seleção que aponta para os autores. A coleção completa e os filtros continuam nos Projetos da Academia.

## Medidas verificadas no Chromium

Cada célula mostra largura × altura em pixels CSS, arredondadas ao inteiro mais próximo. O catálogo estava aberto e o Ateliê tinha uma receita salva.

| Campo | 320 px | 390 px | 768 px | 1.440 px |
| --- | ---: | ---: | ---: | ---: |
| Catálogo de tintas | 238 × 44 | 308 × 44 | 512 × 44 | 512 × 44 |
| Ateliê | 288 × 44 | 358 × 44 | 512 × 44 | 512 × 44 |
| Academia (antes da mudança para o menu) | 254 × 44 | 324 × 44 | 512 × 44 | 512 × 44 |
| Projetos | 257 × 44 | 324 × 44 | 512 × 44 | 512 × 44 |
| Seletor da Home | 44 × 44 | 44 × 44 | 44 × 44 | 44 × 44 |

Também conferi a ação principal de Encontrar cores, o seletor de tinta do Cel shading, as estações de Materiais e as células do Laboratório nas mesmas larguras. Nenhuma das nove rotas auditadas apresentou rolagem horizontal.

## Filtros, navegação e custos

- Projetos começa em Todos os estilos. Texto, idioma, estilo e ordem podem ser combinados sem o filtro de idioma ou texto trocar o estilo escolhido. Limpar filtros volta para Todos, mais vistos e qualquer idioma. A URL preserva os filtros.
- Encontrar cores mantém fabricante, linha e opção avançada agrupados, indica filtros ativos e oferece limpeza conjunta. A linha é recalculada quando o fabricante muda.
- Corrigir mistura reaproveita o seletor de fabricante, exibe o fabricante ativo e permite limpá-lo. Ateliê permite limpar a pesquisa sem perder o foco.
- Dicas mantém a seleção por assunto no mesmo padrão de painel. O roadmap de Materiais usa seletores de etapa e modo para navegar entre conteúdos distintos.
- O link Buscar no menu abre uma página dedicada que usa o índice existente, com foco por teclado e retorno à consulta ao voltar de uma aula.
- Os cartões do Laboratório usam capas para identificar as ferramentas. O Orçamento fica no menu principal e usa os mesmos painéis e alturas de controle.
- Custos usa preços informados, calcula por lote e peça aproveitável e mantém o rascunho neste navegador após recarregar. Custos fixos, como energia e embalagem, podem ser registrados como uma unidade por lote.

## Revisão dos ajustes

- Academia, Home e Laboratório usam o mesmo componente de cartão, com altura de capa, espaçamento interno e borda compartilhados. O Laboratório distribui quatro ferramentas em duas fileiras no desktop.
- A busca de tintas informa quais filtros estão ativos. Limpar filtros em Encontrar cores ou Corrigir mistura devolve o foco ao resumo.
- Custos aceita valores como 1.200,00 e guarda um rascunho local. Remover um insumo devolve o foco à ação de adicionar.
