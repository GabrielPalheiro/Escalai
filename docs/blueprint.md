# Escalaí — Blueprint do Produto

> **Projeto:** Escalaí
> **Organização:** GP.Tech
> **Autor:** Gabriel Palheiro
> **Documento:** Blueprint v1 — escopo, arquitetura, monetização e roadmap
> **Data:** 18/12/2026
> **Status:** Definido — pronto para execução
> **Prazo do v1:** terça-feira, 22/12/2026 (uso real no futebol do autor)

---

## 1. Propósito do projeto

Escalaí é um site para tirar times da pelada (futebol, society, futsal, vôlei, basquete, qualquer
esporte em time). A pessoa cola a lista de nomes, escolhe como dividir, sorteia e manda o
resultado no grupo do WhatsApp. Abre por um link, sem conta e sem instalar nada.

**Objetivos, nesta ordem:**

1. **Uso real, rápido.** No ar a tempo do jogo de terça, 22/12/2026.
2. **Simplicidade.** Site 100% estático: sem servidor, sem banco, custo só do domínio.
3. **Receita.** Anúncios do Google AdSense, depois da aprovação, sem prejudicar o uso.
4. **Crescer para o Modo grupo** (login, notas, times equilibrados) sem reescrita — ver §10.

### Nome

**Escalaí** — de "escala aí", o pedido de quem chega na quadra.

| Uso | Forma |
|---|---|
| Produto, interface | Escalaí |
| Domínio | `escalai.com.br` |
| Repositório | `escalai` (público) |
| Pasta local | `D:\Escalai` |

### Não-objetivos do v1

- Não tem login nem conta. Não guarda nada em servidor.
- Não equilibra por nota. O sorteio do v1 é **aleatório**.
- Não tem posições, presença nem histórico de jogos.
- Não é app nativo nem PWA instalável.

---

## 2. O problema

| Dor de hoje | Como o Escalaí resolve |
|---|---|
| Alguém precisa "tirar time" na hora, no par ou ímpar ou escolhendo, e sempre sai panelinha | Sorteio aleatório, igual para todos, feito na frente de todo mundo |
| A lista de confirmados está no WhatsApp, numerada e com emojis | Cola a lista do jeito que veio; o site limpa numeração, ✅, ⚽ e espaços |
| Sites de sorteio genéricos pedem um nome por campo | Uma caixa de texto, um nome por linha |
| Sobra gente quando o número não fecha | Modo "jogadores por time": times completos e quem sobra fica **de fora**, na ordem sorteada |
| Mandar o resultado no grupo exige digitar tudo | **Copiar para o WhatsApp**, já formatado com negrito |
| Toda semana é a mesma turma | A última lista fica salva no navegador |

---

## 3. Produto

### 3.1 Fluxo principal (tela única, `/`)

1. **Lista** — caixa de texto "Cole aqui a lista (um nome por linha)". Abaixo, os nomes
   reconhecidos aparecem como chips com contador ("14 jogadores"), cada um com **×** para remover.
   Avisos discretos: duplicados removidos, nomes longos cortados.
2. **Como dividir** — controle segmentado:
   - **Nº de times** — de 2 a 8
   - **Jogadores por time** — de 2 a 20
   Um passo a passo com − e + grandes. Prévia em texto: "3 times de 5 · 2 de fora".
3. **Sortear** — botão principal, largo, na parte de baixo da tela.
4. **Resultado** — cartões por time, cada um com cor, nome ("Time 1") e jogadores. Se houver,
   um cartão **De fora** com a ordem de entrada. Ações:
   - **Copiar para o WhatsApp** (confirmação "Copiado!")
   - **Compartilhar** (Web Share API no celular; some se o navegador não suportar)
   - **Sortear de novo**
   - **Editar lista**
5. Ao abrir o site de novo, a lista e a configuração da última vez já estão preenchidas.
   Botão **Limpar** apaga tudo.

As regras exatas (limpeza da lista, divisão, formato do texto) estão em `docs/dominio.md`.

### 3.2 Mapa do site

| Rota | Conteúdo | Fatia |
|---|---|---|
| `/` | Sorteio + texto curto explicando o uso (SEO) | 1 |
| `/sobre/` | Quem faz, por que existe, GP.Tech | 2 |
| `/contato/` | E-mail de contato | 2 |
| `/privacidade/` | Política de privacidade (dados ficam no navegador; cookies do Google quando houver anúncios) | 2 |
| `/termos/` | Termos de uso | 2 |
| `/como-funciona/` | Como o sorteio garante justiça (Fisher–Yates, aleatoriedade do navegador) | 3 |
| `/guias/[slug]/` | Guias originais sobre organizar pelada e tirar times | 3 |
| `/404` | Página de não encontrado com link para o sorteio | 2 |
| `/sitemap.xml`, `/robots.txt` | Gerados no build | 2 |
| `/ads.txt` | Linha do AdSense, em `public/` | 3 |

---

## 4. Arquitetura e stack

### Visão geral

```
┌─────────────────────────────────────────────┐
│ Navegador do usuário                        │
│  Next.js (export estático) · React · TS     │
│  Sorteio 100% no client                     │
│  localStorage: última lista e configuração  │
└───────────────┬─────────────────────────────┘
                │ HTML/JS/CSS estáticos
┌───────────────▼─────────────────────────────┐
│ Cloudflare (Workers & Pages, plano gratuito)│
│  CDN global · HTTPS · domínio escalai.com.br│
│  Web Analytics (sem cookie)                 │
└─────────────────────────────────────────────┘
   + Google AdSense (script carregado só com a flag ligada, Fatia 3/4)
```

Não existe backend. O `pnpm build` gera a pasta `out/`, que a Cloudflare publica. Os nomes dos
jogadores nunca saem do aparelho.

### Stack

| Item | Escolha | Por quê |
|---|---|---|
| Framework | Next.js (App Router) com `output: 'export'` | HTML pré-renderizado (bom para SEO e para a análise do AdSense); mesma base dos outros projetos da GP.Tech; caminho natural para o v2 |
| Linguagem | TypeScript `strict` | Não negociável |
| Estilo | Tailwind CSS + shadcn/ui | Velocidade; tokens claro/escuro |
| Estado | `useReducer` em `features/sorteio` | Uma tela, um estado; sem biblioteca |
| Persistência | `localStorage` via adaptador em `lib/` | Lembrar a turma sem login |
| Aleatoriedade | `crypto.getRandomValues` + Fisher–Yates | Sem viés, padrão da indústria |
| Conteúdo | MDX no repositório | Guias versionados, sem CMS, sem custo |
| Testes | Vitest · Playwright | Domínio por tabela de casos; E2E do fluxo de sorteio |
| CI | GitHub Actions | lint, typecheck, test, build e E2E a cada PR |
| Hospedagem | Cloudflare (plano gratuito) | Sem a restrição de uso comercial do plano Hobby da Vercel; assets estáticos sem custo |
| Domínio | `escalai.com.br` no registro.br, DNS na Cloudflare | Domínio próprio ajuda na confiança, no SEO e na aprovação do AdSense |
| Métricas | Cloudflare Web Analytics | Gratuito e sem cookie: não exige banner de consentimento |
| Anúncios | Google AdSense | Ver §6 |

### Organização do código

```
src/
  app/
    layout.tsx                  metadados globais, fonte, tema, script de analytics
    page.tsx                    sorteio (renderiza features/sorteio)
    sobre/ contato/ privacidade/ termos/ como-funciona/
    guias/[slug]/page.tsx       generateStaticParams a partir de content/guias (Fatia 3)
    not-found.tsx
    sitemap.ts  robots.ts
  domain/                       puro: sem React, Next, window, localStorage
    aleatorio/                  Rng (tipo), criarRngComSemente (testes)
    sorteio/                    lerLista, embaralhar, sortearTimes, formatarParaWhatsApp, tipos
  features/
    sorteio/                    ListaDeNomes, ComoDividir, BotaoSortear, ResultadoDoSorteio, useSorteio
    anuncios/                   AdSenseScript, AdSlot (Fatia 3)
  lib/
    rngCripto.ts                Rng de produção com crypto.getRandomValues
    armazenamento.ts            leitura/gravação no localStorage, com try/catch e versão
    compartilhar.ts             clipboard e Web Share
  content/guias/*.mdx           (Fatia 3)
tests/e2e/                      Playwright
public/                         favicon, og.png, ads.txt (Fatia 3)
```

**Regra de dependência:** `domain/` não importa nada de fora dele. Verificado por
`no-restricted-imports` no ESLint.

### Ambientes

| Ambiente | Como |
|---|---|
| Local | `pnpm dev` · `pnpm build` + `pnpm preview` para ver igual à produção |
| Preview | Cada PR gera um deploy de preview na Cloudflare |
| Produção | Merge na `main` → build e deploy automáticos em `escalai.com.br` |

---

## 5. Experiência de uso

- **Uma tela só** para o sorteio. Nada de assistente em etapas.
- Projetado em 360 px; alvos ≥ 48 px; botão **Sortear** fixo embaixo quando a lista é longa.
- Teclado: a caixa de texto não autocorrige nem capitaliza (`autoCapitalize="words"`,
  `autoCorrect="off"`, `spellCheck={false}`).
- Resultado visível sem rolar logo após sortear (rolagem automática até o primeiro time).
- Cores dos times com contraste AA e também identificadas por texto (não só pela cor).
- Modo escuro automático pelo sistema.
- Um texto curto abaixo do sorteio explica o uso — útil para quem chega pelo Google e para o SEO.

---

## 6. Monetização: Google AdSense

### 6.1 Como entra o dinheiro

O site exibe blocos de anúncio do Google. Anunciantes pagam ao Google por exibição ou clique, e o
Google repassa parte ao site. A medida que importa é o **RPM** (receita por mil páginas vistas). Ele
depende do país do visitante, do tema do site e da época do ano. Tráfego brasileiro paga bem menos
que o americano, então **a receita vem de volume**: muitos grupos usando toda semana e gente
chegando pelo Google.

### 6.2 Plano para aprovação

O Google analisa o site antes de liberar anúncios. Uma ferramenta sozinha, com uma tela e pouco
texto, tem risco alto de ser recusada por "conteúdo de baixo valor". Por isso o v1 já nasce com:

- Domínio próprio com HTTPS
- Páginas **Sobre**, **Contato**, **Privacidade** e **Termos**
- Navegação clara (cabeçalho e rodapé com as páginas)
- **Conteúdo original** na Fatia 3: guias escritos de verdade, úteis para quem organiza pelada.
  Pautas iniciais:
  - Como tirar time de forma justa (e por que o sorteio acaba com a panelinha)
  - Quantos jogadores por time no futebol de campo, society, futsal, vôlei e basquete
  - Rodízio na pelada: "quem perde sai", "2 gols ou 10 minutos" e como organizar quem está de fora
  - Como organizar a lista de confirmados no WhatsApp
  - Como dividir a quadra e os custos da pelada
  - Times equilibrados: dar nota aos jogadores funciona? (prepara o terreno para o v2)
- Search Console configurado e sitemap enviado

Só depois disso a conta é enviada para análise (Fatia 3).

### 6.3 Regras de colocação

- Nenhum anúncio entre o botão **Sortear** e o resultado; nenhum colado em botões
- No máximo: um bloco abaixo do resultado, um no rodapé e blocos dentro dos guias
- Espaço com altura reservada (sem pulo de layout)
- Anúncios só com `NEXT_PUBLIC_ADS_ENABLED=true`, ligado depois da aprovação
- **Nunca clicar nos próprios anúncios nem pedir que alguém clique.** Isso é tráfego inválido e
  é a causa mais comum de bloqueio de conta.

### 6.4 Crescimento (de onde vem o tráfego)

- **O próprio resultado é a divulgação:** o texto copiado para o WhatsApp termina com
  "Times sorteados no escalai.com.br". Cada pelada que usa mostra o site para 10 a 20 pessoas.
- **SEO:** a home e os guias miram buscas como "sortear times", "tirar time pelada",
  "dividir times aleatório".
- **Recorrência:** lista salva no navegador faz o organizador voltar toda semana.

### 6.5 Privacidade e consentimento

- Sem anúncios, o site não usa cookies próprios (Web Analytics da Cloudflare não usa cookie).
- Com anúncios, a política de privacidade passa a explicar o uso de cookies do Google e como
  desativar anúncios personalizados, como as políticas do AdSense pedem.
- Para visitantes do Espaço Econômico Europeu, Reino Unido e Suíça o Google exige uma plataforma
  de consentimento certificada. A mensagem de consentimento do próprio AdSense resolve isso.
  Configurar na Fatia 4.

---

## 7. Roadmap

Detalhado em `docs/roadmap.md`.

| Fatia | Entrega | Quando |
|---|---|---|
| 0 | Fundação: projeto, qualidade, CI, deploy na Cloudflare | sex 18/12 – sáb 19/12 |
| 1 | Sorteio: lista, dois modos, resultado, copiar/compartilhar, lista salva | sáb 19/12 – dom 20/12 |
| 2 | Lançamento: domínio, SEO, páginas institucionais, analytics | seg 21/12 |
| — | **Uso real no jogo** | **ter 22/12** |
| 3 | Pronto para o AdSense: guias, `/como-funciona`, AdSlot, ads.txt, pedido de análise | jan/2027 |
| 4 | Anúncios no ar: ligar a flag, mensagem de consentimento, medir RPM | após aprovação |

**Meta mínima para terça:** Fatia 1 publicada. A Fatia 2 pode ser cortada para depois sem
prejudicar o jogo: o endereço `*.workers.dev` da Cloudflare já funciona.

---

## 8. Decisões arquiteturais registradas

| # | Decisão | Alternativa descartada | Justificativa |
|---|---|---|---|
| 001 | Site 100% estático, sem backend no v1 | Next.js com servidor + Supabase | Não há nada para guardar no servidor; custo zero; mais rápido |
| 002 | Cloudflare como hospedagem | Vercel Hobby; Vercel Pro | Hobby proíbe uso comercial e o site terá anúncios; Pro é pago antes de existir receita |
| 003 | Next.js mesmo sendo estático | Vite + React SPA | HTML pré-renderizado para SEO e AdSense; mesma base da GP.Tech; prepara o v2 |
| 004 | Fisher–Yates com `crypto.getRandomValues` | `Math.random`; `sort` aleatório | Sem viés; o `sort` aleatório é comprovadamente enviesado |
| 005 | Nomes só no navegador (`localStorage`) | Salvar listas no servidor | Privacidade por construção; LGPD simples; zero infraestrutura |
| 006 | Leitura tolerante da lista do WhatsApp | Um campo por nome | É assim que a lista chega na vida real |
| 007 | Anúncios atrás de flag, ligados só após aprovação | Colocar o código desde o início | Evita espaço vazio e problemas de política antes da aprovação |
| 008 | Guias em MDX no repositório | CMS externo | Sem custo, versionado, gerado no build |
| 009 | Cloudflare Web Analytics | Google Analytics | Sem cookie, sem banner, gratuito |
| 010 | Domínio próprio `.com.br` | Subdomínio gratuito | Confiança, SEO e chance maior de aprovação no AdSense |
| 011 | Worker de assets estáticos (`wrangler.jsonc` apontando para `out/`) | Cloudflare Pages; OpenNext (modo servidor) | O wrangler 4 sem configuração detecta Next.js e roda o OpenNext, que não serve a um export estático; o Worker só de assets publica `out/` direto |

---

## 9. Riscos

| Risco | Probabilidade | Mitigação |
|---|---|---|
| Não ficar pronto até terça | Média | Fatias pequenas; o essencial é a Fatia 1; Fatia 2 pode ir para depois |
| AdSense recusar por "conteúdo de baixo valor" | Alta | Fatia 3 inteira dedicada a conteúdo original e páginas institucionais; corrigir e pedir nova análise |
| Receita baixa (RPM brasileiro baixo, pouco tráfego) | Alta | Expectativa realista (§6.1); rodapé no texto do WhatsApp; SEO com guias; v2 aumenta a recorrência |
| Conta do AdSense bloqueada por clique inválido | Baixa/Crítica | Nunca clicar nem pedir clique; anúncios longe dos botões |
| Lista com nomes estranhos (título do grupo, horário) | Alta | Chips com **×** para remover qualquer linha antes de sortear |
| Já existem outros sites de sorteio de times | Alta | Diferencial: colar do WhatsApp, rapidez no celular, sem login; depois o Modo grupo com notas |
| `localStorage` indisponível (aba anônima, bloqueio) | Baixa | Adaptador com `try/catch`; o sorteio funciona igual, só não lembra a lista |
| Next.js com servidor na Cloudflare quando chegar o v2 | Média | Reavaliar no início do v2 (adaptador OpenNext ou outra hospedagem); o v1 não depende disso |

---

## 10. Visão do v2 — Modo grupo (não implementar no v1)

Registrado aqui para que o v1 não feche portas. Tudo abaixo exige login e banco.

- **Conta e grupo:** o organizador cria um grupo (ex.: "Futebol de terça") e convida a turma por link
- **Jogadores do grupo** com nota
- **Notas por votação:** todos do grupo votam e o app usa a **média**
- **Jogador novo/avulso:** entra na divisão do dia sem nota; o grupo dá a nota depois do jogo
- **Posições opcionais por grupo:** só goleiro × linha (society) ou posições completas
- **Presença:** marcar quem confirmou no dia e dividir só entre esses, em 2, 3 ou mais times
- **Sorteio equilibrado:** times com soma de notas próxima, respeitando posições
- **Variedade:** quando houver várias divisões quase igualmente equilibradas, evitar repetir sempre
  os mesmos times

**Portas que o v1 deixa abertas:** o domínio já separa `Player`, `Team`, `Draw` e o `Rng` injetado;
o equilíbrio por nota será outra estratégia de divisão ao lado do sorteio aleatório, sem mexer no resto.
