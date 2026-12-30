# Guia de Condução — Trilha de Matemática

Documento vivo do projeto. Serve para retomar o contexto a qualquer momento,
sem depender do histórico das conversas. Manter atualizado conforme o projeto
evolui. Lugar recomendado no repositório: `docs/GUIA-DE-CONDUCAO.md`.

---

## 1. O que é e para quem

PWA educativo de matemática para a filha do Pedro (8 anos, 2º ano do Ensino
Fundamental, ainda com dificuldade). Jornada de módulos no estilo Duolingo, do
básico até gráficos, alinhada à BNCC. Objetivo de fundo: formar uma pensadora
com raciocínio de exatas — o app ensina o *porquê* visualmente, não pune o erro.

- Repositório: `PedroMoura32/trilha-de-matematica` (público, GitHub Pages).
- Pasta local: `app_matematica` (OneDrive).
- Stack: PWA em HTML/CSS/JS puro (vanilla), sem framework, sem build. Mobile-first.
- **A filha já está usando o app** — o progresso é real e não pode ser perdido.

## 2. Estado atual (dez/2026)

"Visão de Mundos": 6 mundos + 2 extras, cada um com lições reais.

- Mundos: Números, Soma, Partes, Padrões, Medir, Gráficos. Extras: Formas, Mapas.
- `js/motor-questoes.js` — motor genérico de questões (N questões, acertos, estrelas).
- `js/geradores/*` — geradores de questão por mundo; helpers em `util-questao.js`.
- `js/dados/modulos.js` — dados dos mundos e lições (fonte da escala).
- `js/telas/*` — mundos (home), trilha, licao, painel (acompanhamento do pai).
- `js/lua-revisao.js` — revisão espaçada de reforço.
- Sons, confete, painel de erros, publicado no GitHub Pages.
- Portão de domínio: acertar 5/5 destrava a próxima lição.

## 3. Como atualizar o app (IMPORTANTE)

O service worker (`sw.js`) usa "cache primeiro". O gatilho de atualização é o
número `VERSION` no topo do `sw.js`.

**Checklist de release:**
1. Subir as mudanças pro GitHub (deploy do Pages roda sozinho).
2. **Aumentar a `VERSION` no `sw.js`** (ex.: v19 → v20). Sem isso, o navegador
   não percebe a nova versão e continua servindo a antiga.
3. Se criou arquivo NOVO que o app carrega, adicioná-lo também ao `PRECACHE`.
4. No aparelho: **fechar o app por completo e abrir de novo** (às vezes 2×). A
   primeira abertura baixa a nova versão em segundo plano; a segunda já mostra.

**Não desinstalar/reinstalar para atualizar.** Não é necessário e, dependendo do
aparelho, desinstalar pode apagar os dados do app (o progresso da filha).

## 4. Como o progresso é salvo e protegido

- Fica no `localStorage`, amarrado ao endereço do site (GitHub Pages).
- É uma "gaveta" **separada** do cache do service worker: trocar a `VERSION`
  apaga o cache antigo, mas **não** mexe no localStorage. O progresso sobrevive.
- `js/storage.js` guarda uma cópia de backup se o formato dos dados mudar, antes
  de recomeçar — não apaga seco.
- Fragilidade a lembrar: localStorage é por navegador/aparelho; some se limpar os
  dados do navegador, usar aba anônima ou trocar de aparelho. Por isso o export
  (ver backlog) também serve de backup da história dela.

## 5. Agentes e modo de trabalho

- `.claude/agents/dev-senior.md` — engenheira front-end sênior: arquiteta, codifica, revisa.
- `.claude/agents/professor-matematica.md` — professor infantil (BNCC): valida a
  pedagogia e redige conteúdo (ex.: os textos das dicas). Não codifica.
- Modo de otimização (no `CLAUDE.md`): quando o Pedro pede "modo otimizado", a dev
  faz só o ponto pedido, sem professor e sem QA amplo, até ele voltar ao normal.

## 6. Backlog de ideias (insights das conversas)

### No Claude Code (dentro do app)
- **Botão de dica "?" por questão** — ajuda conceitual, não a resposta. Novo campo
  `ajuda` na LIÇÃO (em `modulos.js`), não na questão: `{ explicacao, exemplo, video }`.
  Uma ajuda por lição (as 5 questões são do mesmo conceito) — mais escalável e barato.
  O botão abre a folha inferior já existente (`folha-inferior.js`). Manter o campo
  `dica` atual (a resposta, mostrada no feedback do erro) separado do novo `ajuda`.
  → O `professor-matematica` redige os textos; a `dev-senior` faz botão e folha.
  → Implementar com calma, investigar antes (a filha já usa o app).
- **Vídeos de reforço** — guardar só a URL (link YouTube) em `ajuda.video`; a
  criança clica e é redirecionada. Só em algumas lições. Mais simples que embutir player.
- **Botão de exportar JSON** — exportar as dificuldades da filha (dados do
  `painel.js`) num JSON, no formato que o dashboard abaixo vai consumir. Serve
  também de backup do progresso.

### Neste chat (não no Claude Code)
- **Dashboard de acompanhamento** — artefato aqui no chat onde o Pedro sobe o JSON
  exportado do app e recebe um painel visual das dificuldades da filha, para
  conduzir ela em casa (onde ela trava, o que reforçar). Reabrir e atualizar quando
  puxar dados novos.

## 7. Funcionalidades já implementadas (histórico)

Registro cronológico do que foi construído, para não reimplementar nem perder
contexto sobre decisões passadas.

1. **Esqueleto PWA** — estrutura pwa-base (manifest, SW, offline), tela inicial.
2. **Visão de Mundos** — 6 planetas 3D com CSS, trilha visual, hierarquia
   mundo→lições. Cores fixas por mundo (Números=azul, Soma=coral, etc.).
3. **Motor de questões genérico** — `motor-questoes.js` recebe N questões,
   gerencia acertos, mostra resultado com estrelas. Reutilizado por todos os mundos.
4. **Geradores de questões** — um arquivo por mundo em `js/geradores/`. Cada
   gerador produz questões aleatórias respeitando a faixa da lição. Helper
   `util-questao.js` compartilha lógica de embaralhar, formatar, emojis.
5. **Validação pedagógica** — agente `professor-matematica` revisou cada mundo.
   Correções: linguagem infantil, opções de distração plausíveis, contexto
   concreto (objetos do dia a dia), progressão dentro de cada mundo.
6. **Polimento (Rodada 6)** — confetti no acerto, sons de acerto/erro (Web Audio),
   painel de acompanhamento, deploy GitHub Pages, botão instalar PWA.
7. **Controle parental (4 etapas):**
   - Etapa 1: log por questão (enunciado, alternativas, resposta, acerto, BNCC).
   - Etapa 2: dashboard drill-down 3 níveis (geral → mundo → lição com erros).
   - Etapa 3: exportar relatório JSON para análise externa.
   - Etapa 4: lua de revisão — satélite no planeta com questões erradas.
8. **Player de música de fundo** — mini-player dropdown no header com ⏮▶⏭,
   slider de volume, 3 faixas placeholder, HTML5 Audio API, tolerante a MP3
   ausente, volume e faixa persistidos em localStorage.

## 8. Lições aprendidas (armadilhas e decisões)

Insights técnicos e de UX acumulados durante o desenvolvimento. Consultar
antes de mexer nas áreas afetadas — evita repetir erros e revalida escolhas.

### Armadilhas técnicas

- **Web Audio API no mobile** — o `AudioContext` começa no estado `suspended`
  e só pode ser resumido dentro de um handler de gesto do usuário (`pointerdown`,
  `click`). Se tentar `play()` fora de um gesto, falha silenciosamente. Solução:
  `desbloquear()` em `sons.js` no primeiro toque. Além disso, `setValueAtTime()`
  é obrigatório antes de `exponentialRampToValueAtTime()` — sem isso, Chrome
  joga exceção.

- **`theme_color` tem dois lugares** — precisa atualizar `manifest.webmanifest`
  E a `<meta name="theme-color">` no `index.html`. No Android, a barra inferior
  às vezes cacheia a cor antiga mesmo depois de atualizar. Solução: usar a mesma
  cor do fundo do app (`#1A1A2E`) em ambos para evitar flash de cor diferente.

- **Animações CSS em elementos clicáveis** — a lua de revisão começou com órbita
  360° ao redor do planeta. Resultado: o alvo visual não coincide com o hitbox
  real no mobile, tornando impossível tocar. Solução: posição fixa com flutuação
  suave (2px), sem deslocamento significativo do toque.

- **`beforeinstallprompt` em modo standalone** — o evento dispara mesmo quando
  o app já está instalado em alguns devices Android. Solução dupla: detecção JS
  com `window.matchMedia('(display-mode: standalone)')` + regra CSS
  `@media (display-mode: standalone) { .install-btn { display: none } }`.

- **Service worker e atualização no aparelho** — o SW usa estratégia "cache
  primeiro". Mudar arquivos sem incrementar `VERSION` = o usuário nunca vê a
  mudança. Mesmo com VERSION nova, o app precisa ser fechado e reaberto (às
  vezes 2×) para o novo SW assumir. Nunca pedir para desinstalar — pode apagar
  localStorage.

- **Arquivos grandes e PRECACHE** — MP3s de música de fundo (4MB+) não devem
  entrar no PRECACHE. O download travaria a instalação do SW e gastaria storage
  do aparelho. O player trata arquivos ausentes pulando silenciosamente.

### Decisões de arquitetura que funcionaram

- **Dados primeiro (data-first)** — salvar dados granulares por questão desde
  cedo (enunciado, alternativas, resposta do usuário, índice correto) habilitou
  3 features derivadas sem refatorar: dashboard drill-down, export JSON e lua
  de revisão. Sempre que possível, salvar mais dados do que o necessário hoje.

- **Lua de revisão não-bloqueante** — a revisão é voluntária, não um portão.
  A criança pratica erros quando quer, sem ser impedida de avançar. Botão "Já
  aprendi" respeita a autonomia. Pedagogicamente mais saudável que forçar.

- **Geração de ícones sem dependências** — `tools/make-icons.mjs` gera PNGs
  programaticamente usando buffers de PNG/zlib puros em Node.js, sem canvas nem
  sharp. Útil para PWAs vanilla onde não se quer adicionar dependências de build.

- **Um gerador por mundo** — cada mundo tem seu arquivo em `js/geradores/`.
  Adicionar um mundo novo = adicionar um arquivo + registrar em `registro.js`.
  Nunca precisa mexer no motor nem nas telas.

- **Efeitos sonoros vs. música** — separados em módulos diferentes (`sons.js`
  usa Web Audio API para efeitos curtos; `musica.js` usa HTML5 Audio para faixas
  longas). Controles independentes no header. A criança pode ter música sem
  efeitos ou vice-versa.

- **Persistência mínima em localStorage** — chaves com prefixo `trilha:` para
  evitar colisão. Formato simples (JSON). Backup automático em `storage.js` antes
  de migração de formato. Suficiente para o volume atual (< 500KB). Firebase fica
  como opção futura se precisar de sync entre dispositivos.

## 9. Como manter este guia

Atualizar quando: fechar uma funcionalidade do backlog, mudar a arquitetura, ou
surgir um novo insight. Commitar junto com a mudança que ele descreve, para o
guia e o código andarem juntos.

teste
