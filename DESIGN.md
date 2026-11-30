---
name: SIARRE
world: fly-posted-festival-hoarding-built
description: Camadas de cartaz público traduzidas em uma identidade municipal de cuidado em rede.
colors:
  paper-white: "#ffffff"
  poster-violet: "#7f639c"
  signal-teal: "#76bdb9"
  signal-magenta: "#ba519b"
  ink-black: "#000000"
  text-ink: "#18151b"
  muted-paper: "#f5f2f7"
  body-muted: "#514a56"
  line-paper: "#d9d3dc"
typography:
  display:
    fontFamily: '"Archivo Black", sans-serif'
    fontSize: "clamp(3.7rem, 7.35vw, 6rem)"
    fontWeight: 400
    lineHeight: 0.92
    letterSpacing: "-0.055em"
  headline:
    fontFamily: '"Archivo Black", sans-serif'
    fontSize: "2.7rem"
    fontWeight: 400
    lineHeight: 1.06
    letterSpacing: "-0.055em"
  body:
    fontFamily: '"Geist Variable", sans-serif'
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: '"Geist Variable", sans-serif'
    fontSize: "0.72rem"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "0.14em"
rounded:
  micro: "2px"
  circle: "50%"
spacing:
  section-desktop: "6.8rem"
  section-mobile: "4.5rem"
  content-gutter-desktop: "1.5rem"
  content-gutter-mobile: "1rem"
components:
  button-navigation:
    backgroundColor: "{colors.signal-teal}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.micro}"
    padding: "0 1rem"
    height: "42px"
  button-hero:
    backgroundColor: "{colors.signal-teal}"
    textColor: "{colors.ink-black}"
    rounded: "{rounded.micro}"
    padding: "0 1.2rem"
    height: "48px"
  ticket-panel:
    backgroundColor: "{colors.paper-white}"
    textColor: "{colors.ink-black}"
    padding: "1.65rem 1.55rem 1.35rem"
---

# Design System: SIARRE

## Overview

**Creative North Star: “O cartaz público em camadas”**

A identidade traduz a colagem de um cartaz impresso para uma página pública: violeta forma o campo principal, preto funciona como tinta, e branco, turquesa e magenta recortam a mensagem em planos legíveis. Navegação e rodapé brancos enquadram o cartaz violeta. Títulos compactos e pesados dão presença ao nome e às etapas; superfícies retangulares de papel ancoram informação e ação.

A linguagem serve uma apresentação municipal sobre um sistema acadêmico em desenvolvimento. Ela comunica cadastro, vínculo e avaliação FONAR com clareza, preservando a distinção entre o que existe e o que ainda está evoluindo.

**Key Characteristics:**
- Campos de cor planos e sobreposição inspirada em papel impresso.
- Tipografia de cartaz combinada com texto funcional de alta legibilidade.
- Navegação e conteúdo organizados em uma página responsiva de largura contida.

## Colors

A paleta aprovada pelo projeto combina violeta dominante, tinta preta e sinais turquesa e magenta sobre branco e papel lavanda pálido.

### Primary
- **Violeta de cartaz** (#7f639c): campo de destaque do hero e da seção de roadmap; também marca títulos auxiliares e ícones.

### Secondary
- **Turquesa de sinalização** (#76bdb9): contraste de ação no hero e navegação, detalhes do fluxo e acentos de cor.

### Tertiary
- **Magenta de sinalização** (#ba519b): letras destacadas, estados e pequenos marcadores; usar em pontos focais.

### Neutral
- **Papel branco** (#ffffff): cartões e áreas de leitura.
- **Tinta preta** (#000000): faixas de alto contraste, texto e marcações sobre o cartaz.
- **Tinta de texto** (#18151b): texto principal em superfícies claras.
- **Papel lavanda** (#f5f2f7): fundo tonal da seção de etapas.
- **Texto secundário** (#514a56): texto descritivo secundário.
- **Linha de papel** (#d9d3dc): divisores e contornos leves.

## Typography

**Display Font:** Archivo Black (com sans-serif)
**Body Font:** Geist Variable (com sans-serif)
**Label/Mono Font:** Geist Variable para rótulos; Archivo Black em pequenos identificadores de cartaz.

**Character:** Archivo Black dá aos títulos uma voz impressa, densa e direta. Geist Variable mantém navegação, descrições e metadados claros em tamanhos pequenos.

### Hierarchy
- **Display** (400, clamp(3.7rem, 7.35vw, 6rem), 0.92): título principal do cartaz; reduz em telas menores.
- **Headline** (400, 2.7rem, 1.06): títulos das seções, com limite de largura entre 15ch e 18ch.
- **Title** (400–750, 1.08–1.22rem, 1.2–1.3): títulos de etapas e resumo do painel.
- **Body** (400, 0.84–1.06rem, 1.55–1.7): texto explicativo em linhas curtas, normalmente até 62ch.
- **Label** (650–800, 0.61–0.8rem, tracking 0.08–0.14em, uppercase): navegação, eyebrow e status.

## Layout

O conteúdo usa contêineres fluidos com largura máxima de 1320px no cabeçalho e hero e 1190px nas seções; gutters são 1.5rem em desktop e 1rem em telas até 760px. A composição do hero combina texto e painel em duas colunas, empilhadas em mobile. As seções alternam grades e listas de linhas; a faixa de etapas de quatro colunas vira uma trilha vertical em telas estreitas. Aos 980px os espaços e colunas se comprimem; abaixo de 760px a navegação vira menu recolhível, e abaixo de 420px o título ajusta sua escala. O ritmo vertical de seção fica próximo a 6–7rem em desktop e 4.3–4.5rem em mobile.

## Elevation & Depth

A profundidade é gráfica e deliberada: planos de cor, bordas finas e sombras duras deslocadas fazem o painel branco e a folha FONAR parecerem peças sobrepostas ao cartaz. As sombras não são difusas; reserve-as para essas superfícies destacadas. A faixa móvel é decorativa e pausa sob foco ou hover; movimento reduzido desativa animações.

## Shapes

Formas predominantemente retangulares com cantos quase quadrados de 2px em controles e selo de marca. Círculos aparecem em marcadores, ícones numéricos e recortes circulares do bilhete. Use bordas de 1–2px como linha de impressão e recortes simples; evite arredondar cartões e botões como pílulas.

## Components

### Buttons
- **Shape:** retângulos de 2px.
- **Primary:** turquesa com texto preto; CTA da navegação tem altura mínima de 42px e padding horizontal de 1rem. CTA do hero tem 48px, padding horizontal de 1.2rem e borda preta de 2px.
- **Hover / Focus:** hover clareia o turquesa para `#a8d9d6`; foco visível global usa contorno magenta de 3px com offset de 3px.
- **Secondary / Ghost:** ação do bilhete usa fundo preto e texto branco; links de texto mantêm sublinhado destacado.

### Cards / Containers
- **Corner Style:** bilhete do hero e folha FONAR são retangulares, com cantos retos.
- **Background:** branco sobre violeta ou turquesa.
- **Shadow Strategy:** sombra dura de 8px por 8–9px em preto translúcido; no mobile do bilhete, 5px por 6px.
- **Border:** contorno de papel de 1px e divisores internos finos.
- **Internal Padding:** aproximadamente 1.55–1.7rem em desktop; 1.1–1.35rem no bilhete mobile.

### Navigation
Cabeçalho preto com marca à esquerda e links em caixa alta espaçados. O CTA turquesa encerra a navegação desktop. Até 760px, links recolhem sob um controle quadrado de menu; links ocupam linhas separadas.

### Signature Component
O hero em forma de cartaz usa letras de “REDE” em blocos de cor alternada e recortes geométricos sem textura ou fotografia. O bilhete branco sobreposto sintetiza status e percurso, funcionando como âncora para a navegação.

## Do's and Don'ts

### Do:
- **Do** use the approved white, violet, teal, magenta, and black palette for recurring system surfaces.
- **Do** reserve Archivo Black for display and section headings; use Geist Variable for supporting copy and controls.
- **Do** build depth with flat color layers, crisp borders, and the established hard-offset panel shadows.
- **Do** keep section content within the observed 1190px container and preserve the single-column mobile flow.

### Don't:
- **Don't** turn the public landing into a generic grid of rounded cards; use the established poster, rail, and ruled-list compositions.
- **Don't** imply emergency response, official service operation, or validated scoring as currently available.
- **Don't** introduce victim imagery, invented statistics, testimonials, or official contact details.
