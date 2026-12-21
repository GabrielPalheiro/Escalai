# CLAUDE.md — Regras do projeto Escalaí

Lido automaticamente pelo Claude Code em toda sessão neste repositório.
É a **fonte da verdade** sobre como se trabalha aqui. Em conflito com qualquer outra orientação,
este arquivo vence.

---

## 1. O que é este projeto

**Escalaí** — site para tirar times da pelada. A pessoa cola a lista de nomes (do jeito que veio
do grupo do WhatsApp), escolhe quantos times ou quantos jogadores por time, toca em **Sortear** e
manda o resultado de volta para o grupo. Sem login, sem cadastro, sem instalar nada.

Produto da **GP.Tech**. Autor: Gabriel Palheiro.

### Objetivos, nesta ordem

1. **No ar e usado de verdade na terça, 22/12/2026**, no futebol do autor.
2. **Rápido no celular** — do link aberto ao time colado no WhatsApp em menos de 30 segundos.
3. **Pronto para gerar receita com anúncios (Google AdSense)** sem atrapalhar o sorteio.

Quando houver dúvida entre "mais elegante" e "mais simples e no ar até terça", escolha o segundo.

### Escopo do v1 — "Sorteio rápido"

- Colar ou digitar nomes, aceitando a lista copiada do WhatsApp (numeração, emojis, ✅)
- Dois modos: **número de times** ou **jogadores por time** (quem sobra fica "de fora")
- Sorteio aleatório e honesto, com botão **Sortear de novo**
- **Copiar para o WhatsApp** e **Compartilhar** o resultado formatado
- Lembrar a última lista e a configuração no próprio navegador
- Páginas institucionais e de conteúdo (necessárias para SEO e para a aprovação no AdSense)
- Espaços de anúncio prontos no código, **desligados** até o AdSense aprovar o site

### Fora de escopo no v1 — não sugerir, não implementar

- Login, conta, grupos ou jogadores salvos em servidor
- Notas, votação, médias e times equilibrados por nota
- Posições (goleiro/linha), confirmação de presença
- Banco de dados, API, Server Actions, qualquer backend
- App nativo ou PWA instalável
- Enviar os nomes digitados para qualquer servidor, log ou analytics

Tudo isso é o **Modo grupo (v2)**, descrito em `docs/blueprint.md` §10. Ideia nova vai para o
backlog em `docs/roadmap.md`, nunca para a fatia em andamento.

### Nome

| Uso                          | Forma                                 |
| ---------------------------- | ------------------------------------- |
| Produto, textos da interface | **Escalaí** (com acento, E maiúsculo) |
| Domínio                      | `escalai.com.br`                      |
| Repositório, pacote, chaves  | `escalai` (sem acento, minúsculo)     |
| Pasta local                  | `D:\Escalai`                          |

Nunca "Escalai" em texto para o usuário, nunca "EscalaÍ" ou "Escala aí".

---

## 2. Stack

| Camada        | Tecnologia                                         | Observação                                       |
| ------------- | -------------------------------------------------- | ------------------------------------------------ |
| Framework     | Next.js (App Router) + React + TypeScript `strict` | **Export estático**: `output: 'export'`          |
| Estilo        | Tailwind CSS + shadcn/ui                           | Só tokens, claro e escuro                        |
| Estado        | `useReducer` no client                             | Sem biblioteca de estado                         |
| Persistência  | `localStorage`, atrás de um adaptador              | Só no navegador                                  |
| Aleatoriedade | `crypto.getRandomValues` + Fisher–Yates            | Nunca `Math.random`                              |
| Conteúdo      | MDX no repositório (Fatia 3)                       | Guias para SEO e AdSense                         |
| Testes        | Vitest (domínio) · Playwright (fluxo)              |                                                  |
| Qualidade     | ESLint + Prettier + `tsc --noEmit`                 | No CI a cada PR                                  |
| Pacotes       | pnpm                                               |                                                  |
| Hospedagem    | Cloudflare (Workers & Pages, plano gratuito)       | **Não usar Vercel Hobby** — proíbe uso comercial |
| Domínio       | `escalai.com.br` (registro.br), DNS na Cloudflare  |                                                  |
| Métricas      | Cloudflare Web Analytics                           | Sem cookie                                       |
| Anúncios      | Google AdSense                                     | Atrás de `NEXT_PUBLIC_ADS_ENABLED`               |

### Restrições do export estático

`next.config.ts` tem `output: 'export'`, `trailingSlash: true` e `images: { unoptimized: true }`.
Portanto **não existe servidor**. Proibido: Server Actions, Route Handlers dinâmicos, `cookies()`,
`headers()`, middleware, ISR, `revalidate`, `next/image` com otimização. Rotas dinâmicas só com
`generateStaticParams`. Se algo quebrar o `pnpm build`, a solução nunca é tirar o `output: 'export'`.

**Não troque nenhum item da stack sem registrar a decisão em `docs/blueprint.md` (seção 8).**
Biblioteca nova: pergunte antes de instalar.

---

## 3. Princípios

### 3.1 Regra no domínio, testada primeiro

Toda regra (`lerLista`, `embaralhar`, `sortearTimes`, `formatarParaWhatsApp`…) mora em
`src/domain/`, como função pura, e nasce de um teste que falha. **Red → Green → Refactor.**
Componentes só chamam o domínio.

### 3.2 `domain/` não conhece ninguém

Não importa React, Next, `window`, `localStorage`, `crypto` global, `features/`, `app/` nem `lib/`.
O gerador aleatório chega por parâmetro. Garantido por lint (`no-restricted-imports`).

### 3.3 Sorteio honesto e testável

- Embaralhamento **Fisher–Yates** com inteiro uniforme vindo de `crypto.getRandomValues`,
  com rejeição para não ter viés de módulo
- Proibido `Math.random()` e proibido `array.sort(() => Math.random() - 0.5)`
- O gerador é injetado: em produção, criptográfico; nos testes, com semente fixa e determinística

### 3.4 Privacidade por construção

Os nomes **nunca saem do navegador**. Nenhum `fetch` com a lista, nenhum evento de analytics com
nome de jogador, nenhum log. Isso é argumento de produto e é o que mantém o site simples perante a LGPD.

### 3.5 Mobile-first de verdade

Projetar em 360 px primeiro. Alvos de toque ≥ 48 px. Botão **Sortear** grande e ao alcance do
polegar. Funciona com uma mão, na beira da quadra, com sol na tela (contraste AA no mínimo).
Meta: Lighthouse mobile ≥ 95 em Performance, Acessibilidade e SEO.

### 3.6 Anúncio nunca atrapalha o sorteio

- Nenhum anúncio entre o botão **Sortear** e o resultado, nem colado em botões
  (clique acidental viola as políticas do AdSense)
- Espaço de anúncio com altura reservada, para não empurrar a tela (CLS ≈ 0)
- `AdSlot` só renderiza se `NEXT_PUBLIC_ADS_ENABLED === 'true'`
- Anúncio nunca vai no texto copiado para o WhatsApp

### 3.7 Design system

Nenhuma cor, espaçamento, raio, sombra ou fonte literal em componente. Só tokens, claro e escuro.

### 3.8 Linguagem ubíqua

O nome no código é o de `docs/dominio.md`. Tipos em inglês (`Player`, `Team`, `Draw`,
`DrawSettings`), funções de regra em português (`sortearTimes`, `lerLista`). Interface em pt-BR.

---

## 4. Como trabalhar aqui

1. **Entender** — leia `docs/dominio.md` antes de nomear qualquer coisa
2. **Planejar** — para algo não trivial, apresente o plano e aguarde aprovação
3. **Testar** — o teste da regra primeiro
4. **Implementar** — o mínimo para passar
5. **Verificar** — `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`
6. **Documentar** — atualize o documento que ficou obsoleto, no mesmo PR

### Fatias

O trabalho segue `docs/roadmap.md`. **Nunca comece a Fatia N+1 antes da Fatia N estar pronta**:
mergeada com CI verde e publicada.

### Branches, commits e PRs

- Branch curta por atividade: `feat/`, `fix/`, `refactor/`, `test/`, `docs/`, `chore/`
- Conventional Commits em português. Escopos: `sorteio`, `lista`, `resultado`, `conteudo`,
  `anuncios`, `seo`, `ui`, `ci`, `docs`
- Squash merge; nenhum push direto na `main` (exceto o commit inicial da Fatia 0)

```
feat(lista): aceitar lista numerada copiada do whatsapp
feat(sorteio): dividir por jogadores por time com sobra de fora
test(sorteio): cobrir 17 jogadores em times de 5
fix(resultado): manter negrito do whatsapp em nomes com asterisco
```

---

## 5. O que nunca fazer

- ❌ `Math.random` ou `sort` aleatório no sorteio
- ❌ Enviar nomes de jogadores para servidor, analytics ou log
- ❌ Recurso de servidor do Next (quebra o export estático)
- ❌ Anúncio entre **Sortear** e o resultado, ou colado em botão
- ❌ Texto pedindo para clicar em anúncio; clicar nos próprios anúncios
- ❌ Login, banco, notas ou posições no v1
- ❌ Regra de negócio dentro de componente
- ❌ Cor, espaçamento ou fonte literal
- ❌ `any` ou `@ts-ignore`
- ❌ Classe ou arquivo `Manager`, `Helper`, `Utils` ou `Service` genérico
- ❌ Adicionar dependência sem perguntar
- ❌ Commitar `.env.local`
- ❌ Hospedar na Vercel Hobby

---

## 6. Ambiente

| Item                | Valor                            |
| ------------------- | -------------------------------- |
| Sistema             | Windows 11 nativo                |
| Terminal            | PowerShell 7 no Windows Terminal |
| Editor              | VS Code                          |
| Raiz do repositório | `D:\Escalai`                     |
| Docker              | Não é necessário neste projeto   |

- Comandos em **PowerShell**: `$env:NOME`, caminhos com `\`
- Sem `export`, `chmod`, `sudo`, `rm -rf`, `cat`, `ls`
- Fim de linha **LF**, forçado pelo `.gitattributes`

## 7. Comandos

> Funcionam a partir da Fatia 0.

```powershell
pnpm dev                   # http://localhost:3000
pnpm build                 # gera o site estático em out\
pnpm preview               # serve a pasta out\ localmente (igual à produção)
pnpm test                  # Vitest
pnpm test:e2e              # Playwright, contra o build
pnpm lint
pnpm typecheck
```

---

## 8. Mapa dos documentos

| Preciso de…                                             | Leia                       |
| ------------------------------------------------------- | -------------------------- |
| Visão geral, arquitetura, decisões, monetização         | `docs/blueprint.md`        |
| O que fazer agora                                       | `docs/roadmap.md`          |
| Como nomear as coisas e as regras do sorteio            | `docs/dominio.md`          |
| Setup do zero: ferramentas, GitHub, Cloudflare, domínio | `docs/primeiros-passos.md` |

## 9. Estado atual

**Fatia atual: 0 — Fundação.** Nenhum código existe ainda; só a documentação.
**Prazo:** usar no jogo de terça-feira, 22/12/2026.
