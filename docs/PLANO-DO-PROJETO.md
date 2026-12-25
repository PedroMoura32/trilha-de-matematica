# Plano do Projeto — Trilha de Matemática

Documento de arranque. Leia-o inteiro antes de começar a construir. O `CLAUDE.md` na
raiz tem o resumo operacional e o protocolo de otimização; aqui está o detalhe.

---

## 1. Visão

Um app para a filha do Pedro, 8 anos, 2º ano do Ensino Fundamental, que ainda tem
dificuldade em matemática (soma, e agora gráficos). A ideia é uma **jornada de módulos
no estilo Duolingo**: ela começa no módulo 1 e vai destravando os seguintes, do básico
até problemas mais elaborados e gráficos.

Objetivo de fundo, declarado pelo Pedro: preparar uma **pensadora com raciocínio de
exatas** para o dia a dia. Por isso o app sempre mostra o *porquê* visualmente — não
pune o erro, ensina com ele.

Público e tom: criança de 8 anos. Visual, lúdico, acolhedor, com um personagem/mascote
que acompanha. Botões grandes e tudo pensado para o dedo.

## 2. Decisões já tomadas

- **PWA vanilla (HTML/CSS/JS), sem framework, sem build.** Padrão do "Dedinho Esperto".
- **Mobile-first / touch.** Alvo: tablet e celular Android. Desktop é secundário.
- **Trilha linear com portão de domínio:** a criança só abre o próximo módulo acertando
  **5 de 5**. Começa sempre do módulo 1.
- **Diagnóstico inicial:** NÃO por enquanto — ela começa do 1. (Pode virar opção depois.)
- **Arquitetura orientada a dados:** módulos, lições e questões vêm de estruturas de
  dados; as telas se montam a partir delas.

## 3. Currículo — módulos na ordem de aprendizado (BNCC 2º ano)

A ordem abaixo é de *aprendizado*, não a ordem dos códigos. A soma reaparece de
propósito em vários módulos, em contextos diferentes, para fixar sem parecer repetição.

| # | Módulo | Cor | O que trabalha | BNCC |
|---|--------|-----|----------------|------|
| 1 | Mundo dos números | azul | Contar, comparar "tem mais/tem menos", dezena e unidade, valor posicional | EF02MA01–03 |
| 2 | Juntar e tirar | coral | Soma e subtração: juntar, acrescentar, separar, tirar; fatos básicos | EF02MA05–06 |
| 3 | Partes e vezes | roxo | Dobro, metade; multiplicação como adição de parcelas iguais | EF02MA07–08 |
| 4 | Padrões | verde | Sequências crescentes/decrescentes; elemento que falta | EF02MA09–11 |
| 5 | Medir o mundo | âmbar | Tempo e calendário, dinheiro, comprimento | EF02MA16–20 |
| 6 | Gráficos e dados | teal | Tabelas e gráficos de colunas; pesquisa simples; "quantos a mais?" | EF02MA22–23 |

**Extras (geometria), soltos e sempre disponíveis** — não dependem da soma, entram como
respiro: Formas (figuras planas e sólidos, EF02MA14–15) e Mapas (localização e
deslocamento, EF02MA12–13).

Observação: o currículo exato da escola dela não é conhecido; a BNCC é o mapa nacional e
a ordem pode ser ajustada conforme o que a professora estiver dando.

## 4. Telas já prototipadas (referência visual)

Dois protótipos visuais já foram validados pelo Pedro. Devem ser **reconstruídos dentro
da estrutura real do projeto** (telas de verdade, conectadas, com estado compartilhado).
Eles são a referência de design e de interação.

### 4.1 Tela da Trilha (home)
- Jornada vertical em zigue-zague, nós grandes, estilo mapa do Duolingo.
- Cada módulo é um nó com ícone, nome, anel de progresso e estado:
  **concluído** (preenchido, check, estrelas 0–3), **atual** (pulsando, mascote ao lado,
  etiqueta "Continuar") ou **bloqueado** (cadeado, cinza).
- Tocar num módulo aberto abre uma **folha inferior** com: nome, descrição, chip da BNCC,
  barra de progresso de lições, estrelas e botão Começar/Continuar. Dentro dela aparece a
  regra de domínio ("acerte 5 de 5 pra abrir o próximo").
- Tocar num bloqueado dá um tremor leve e avisa para terminar o anterior.
- Topo com saudação, contador de estrelas e "dias seguidos" (ofensiva leve).
- Seção "Extras" (geometria) como ilhas sempre disponíveis.
- Os módulos vêm de um array `MODULOS`; a linha da trilha e os estados se calculam a
  partir do progresso. Adicionar módulos = estender o array.

### 4.2 Tela de Lição — Soma (módulo 2)
- Uma pergunta por vez. Topo: barra de **5 questões** (o portão de domínio) + estrelas.
- Conta grande ("7 + 5 = ▢") respondida num **teclado numérico** grande.
- Duas ferramentas visuais em abas:
  - **Bolinhas:** dois grupos (ex.: 7 azuis + 5 corais) para contar. Botão "Juntar ✨"
    une tudo e conta de 1 até a soma — ensina que *juntar é contar tudo*. É apoio, não
    entrega a resposta pronta; ela ainda digita.
  - **Pauzinhos:** área onde ela toca para desenhar palitos; a cada 10, viram um feixe
    amarrado (dezena). Prepara o "vai um".
- Erro não pune: pede para contar de novo com as bolinhas e deixa tentar à vontade.
  Estrelas no fim conforme os acertos "de primeira".
- Questões geradas por dados (somas na faixa do 2º ano); fácil trocar a dificuldade por
  módulo.

> Se quiser reutilizar o código exato dos protótipos, Pedro pode colá-lo; caso contrário,
> reconstrua a partir desta especificação, mantendo o sistema de design abaixo.

## 5. Sistema de design

- **Tipografia:** display arredondada e lúdica (ex.: "Baloo 2") + corpo legível (ex.:
  "Nunito"). Fallbacks reais sempre.
- **Cores por módulo** (código visual fixo): azul, coral, roxo, verde, âmbar, teal.
  Acento geral coral. Estrela/recompensa em amarelo.
- **Temas claro e escuro** por tokens em `:root` (claro), `@media (prefers-color-scheme:
  dark)` e `[data-theme]`. Nunca cor literal que só funciona num tema.
- **Neutros quentes** no claro (creme), **índigo/noite** no escuro.
- Nós e botões com cantos arredondados, sombra suave e um "degrau" (deslocamento no
  `:active`) que dá sensação de toque físico.

## 6. Roteiro de construção

1. **Esqueleto do PWA** conectando as telas: `index.html`, roteamento simples entre
   Trilha ↔ Lição, estado de progresso compartilhado e persistido, `manifest.json` e
   service worker (offline), ícones. Instalável no Android.
2. **Reconstruir a Trilha** na estrutura real (dados → tela), abrindo lições de verdade.
3. **Reconstruir a Lição de Soma** ligada ao progresso (acertou 5/5 → destrava o próximo).
4. **Lição de Gráficos** (módulo 6) — a dificuldade atual dela: contar uma cena, montar
   as barras arrastando, responder "quantos no total?/quantos a mais?".
5. Demais módulos e as ilhas de geometria, reaproveitando a estrutura de lição.
6. Polimento: comemorações, som opcional (só após toque), painel do Pedro para ver onde
   ela mais erra.

Entregar em marcos testáveis. Ao fechar um marco no modo Completo, o
`professor-matematica` revisa antes de seguir.

## 7. Modo de trabalho e tokens

Ver `CLAUDE.md` → "Protocolo de otimização". Em resumo: o padrão é o fluxo completo
(dev + professor nos marcos); quando o Pedro pedir otimização, a dev faz só o ponto
pedido, sem professor, sem QA amplo, com respostas curtas, até ele voltar ao modo normal.
