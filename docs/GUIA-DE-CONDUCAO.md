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

## 7. Como manter este guia

Atualizar quando: fechar uma funcionalidade do backlog, mudar a arquitetura, ou
surgir um novo insight. Commitar junto com a mudança que ele descreve, para o
guia e o código andarem juntos.
