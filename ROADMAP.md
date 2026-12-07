# Roadmap
- [ ] Sprint 00: review documentation, initialize Vite, strict TS, lint, test and CI.
- [ ] Sprint 01: responsive shell, design tokens, accessible components and themes.
- [ ] Sprint 02: course schema, curated free lessons, exercises, local progress.
- [ ] Sprint 03: pigment model review, color laboratory, palette tools, inventory and recipes.
- [ ] Sprint 04: project diary, backup/import, deployment and accessibility review.
- [ ] Future: 3D lighting simulator and optional DragonFruit interoperability.
  - **Arquitetura recomendada para Preview 3D:** usar visualizador WebGL em tempo real no navegador (ex.: Three.js ou `<model-viewer>`, licença MIT/Apache-2.0) para carregar miniaturas em `.glb`/`.stl`/`.3mf`, simular iluminação zenital (ângulo e temperatura quente/fria), projetar cobertura sobre primer/paletas de cel shading direto na malha e estimar área/volume para o Orçamento em peças vindas do DragonFruit. Evitar incluir `wrong-nebula/forma` diretamente no bundle web por ser GPL-3.0 e voltado a modelagem CAD/rasterização CPU; se útil, mantê-lo apenas como ferramenta offline de build para gerar modelos-base de estudo.

## Product scope update
Free public access without accounts or inventory. Select commercial paints directly from the universal catalog; custom paint is an exception inside the mixer. Courses are original curated learning paths with authorized embedded videos, creator attribution, source links, original exercises and optional browser-local progress. No video rehosting, mandatory registration or paywall. This supersedes earlier inventory plans.
