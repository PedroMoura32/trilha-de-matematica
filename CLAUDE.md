# Trilha de Matemática

PWA educativo para uma criança de 8 anos (2º ano do Ensino Fundamental) praticar
matemática numa jornada de módulos no estilo Duolingo — do básico das 4 operações
até problemas e gráficos, alinhado à BNCC.

> **Leia `docs/PLANO-DO-PROJETO.md` no início de cada trabalho novo.** Ele tem a visão
> completa, o currículo por módulo, a descrição das telas já prototipadas e o roteiro.
>
> **Leia também `docs/GUIA-DE-CONDUCAO.md`** — documento vivo com estado atual, regras
> de release, proteção do progresso e backlog de ideias. Mantenha-o atualizado a cada
> funcionalidade fechada ou mudança de arquitetura.

---

## ⚠️ Antes de agir, confira o MODO atual

Este projeto trabalha em dois modos. O padrão é **Completo**. Pedro liga/desliga o
modo de Otimização com uma frase. Enquanto estiver em Otimização, **não** acione o
agente professor, **não** faça QA extenso nem refatorações por iniciativa própria.
Detalhes na seção "Protocolo de otimização" abaixo.

---

## Stack e princípios

- **PWA em HTML/CSS/JS puro (vanilla). Sem framework, sem build.** Mesmo padrão do
  projeto "Dedinho Esperto".
- **Mobile-first e feito para toque.** O alvo é tablet/celular Android; o desktop é
  secundário (serve para o Pedro acompanhar). Nada deve depender de mouse/hover.
- **Escalável por dados.** Módulos, lições e questões saem de estruturas de dados —
  adicionar conteúdo novo nunca deve exigir reescrever telas.
- **Acessível e robusto.** Botões grandes, foco visível, `prefers-reduced-motion`,
  funciona offline (service worker), tema claro e escuro.
- **Pedagogia primeiro.** Cada acerto/erro ensina visualmente o *porquê*, não só
  "certo/errado". Objetivo de longo prazo: formar uma pensadora com raciocínio de exatas.

## Regra de release (seguir SEMPRE a cada deploy)

1. **Aumentar a `VERSION`** no `sw.js` sempre que modificar qualquer arquivo servido.
2. **Adicionar ao `PRECACHE`** todo arquivo novo que o app carregue (JS, CSS, imagens).
3. Arquivos grandes ou opcionais (MP3s de música, por exemplo) **não** entram no PRECACHE.

Sem isso o app instalado não atualiza. Detalhes completos em `docs/GUIA-DE-CONDUCAO.md` §3.

## Convenções de código

- Português nos textos de interface e nos nomes de domínio (módulo, lição, estrelas).
- Um módulo/arquivo por responsabilidade de tela; estado de progresso compartilhado e
  persistido (localStorage por enquanto).
- Cores por módulo são um código visual fixo (ex.: soma = coral, gráficos = teal) e
  acompanham a criança de dentro das lições.
- Portão de domínio ("mastery gate"): a criança só destrava o próximo módulo acertando
  5 de 5. Trilha é **linear** — um módulo destrava o seguinte.

## Agentes deste projeto

- **`dev-senior`** — engenheira front-end sênior. Arquiteta, codifica e revisa o app.
- **`professor-matematica`** — professor de matemática infantil (anos iniciais, BNCC).
  Valida cada ponto implementado pelo lado pedagógico e traz ideias. Não codifica.

Fluxo padrão: a `dev-senior` implementa; nos marcos, o `professor-matematica` revisa a
experiência de aprendizagem antes de seguir.

---

## Protocolo de otimização (economia de tokens)

**Ligar:** quando Pedro disser algo como *"modo otimizado"*, *"vamos otimizar"*,
*"modo enxuto"* ou *"economizar tokens"*.

Enquanto ligado:
- Faça **só o que foi pedido**, de forma pontual. Pare exatamente no ponto/função indicado.
- **Não** acione o `professor-matematica` e **não** rode validação pedagógica.
- **Não** faça QA extenso, testes amplos nem refatorações proativas.
- Respostas curtas e diretas, sem recapitular o que já foi feito.
- Não abra escopo novo sem Pedro pedir.

**Desligar:** quando Pedro disser *"modo normal"* ou *"pode voltar ao fluxo completo"*.

**Padrão (nada dito):** modo Completo — dev implementa e o professor valida nos marcos.
