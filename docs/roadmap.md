# Escalaí — Roadmap

> **Regra de ouro:** nunca comece a Fatia N+1 antes da Fatia N estar pronta: mergeada com CI verde
> e publicada.
> **Prazo:** uso real no jogo de **terça-feira, 22/12/2026**. O mínimo para isso é a Fatia 1 no ar.

| Fatia | Entrega | Quando | Sessões |
|---|---|---|---|
| 0 | Fundação | sex 18/12 – sáb 19/12 | ~1 |
| 1 | Sorteio | sáb 19/12 – dom 20/12 | ~2 |
| 2 | Lançamento | seg 21/12 | ~1 |
| — | **Uso real no jogo** | **ter 22/12** | — |
| 3 | Pronto para o AdSense | jan/2027 | ~3 |
| 4 | Anúncios no ar | após aprovação | ~1 |

---

## Fatia 0 — Fundação

**Objetivo:** um "Olá, Escalaí" publicado na Cloudflare, com deploy automático e todo o
ferramental de qualidade funcionando.

- [x] Projeto Next.js (App Router, TypeScript `strict`, `src/`, alias `@/*`) criado em `D:\Escalai`
- [x] `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images: { unoptimized: true }`
- [x] Tailwind CSS iniciado; tokens de cor (claro e escuro), incluindo `--team-*` (shadcn/ui: iniciar na Fatia 1, quando o primeiro componente for necessário)
- [x] ESLint com `no-restricted-imports` protegendo `src/domain/`; Prettier
- [x] `.gitattributes` com LF; `.editorconfig`; `.env.example` com `NEXT_PUBLIC_ADS_ENABLED=false`
- [x] Scripts: `dev`, `build`, `preview`, `test`, `test:e2e`, `lint`, `typecheck`
- [x] Vitest configurado, com um teste de exemplo passando
- [x] Playwright configurado rodando contra `pnpm preview`, com um teste de fumaça (título da home)
- [x] GitHub Actions: lint, typecheck, test, build e E2E em todo PR e na `main`
- [ ] Repositório `escalai` no GitHub; `main` protegida (PR + CI verde)
- [ ] Projeto na Cloudflare conectado ao repositório; deploy de produção na `main`,
      preview por PR (ver `docs/primeiros-passos.md`)
- [x] `layout.tsx` com `lang="pt-BR"`, título e descrição

**Pronto quando:** a URL `*.workers.dev` mostra a página inicial e um PR gera preview automaticamente.

---

## Fatia 1 — Sorteio

**Objetivo:** o produto inteiro do v1, usável de verdade no celular.

### Domínio (TDD, `src/domain/`)
- [ ] `Rng` + `criarRngComSemente` (mulberry32 ou similar)
- [ ] `embaralhar` — Fisher–Yates; teste de imutabilidade + teste estatístico (RN-06)
- [ ] `lerLista` — todos os casos da tabela RN-01, duplicados (RN-02), limites (RN-03)
- [ ] `sortearTimes` — tabelas de RN-04 e RN-05, erros como valor
- [ ] `previaDaDivisao` — tabela RN-08
- [ ] `formatarParaWhatsApp` — snapshot exato do formato RN-09, com e sem "De fora"

### Infra do client (`src/lib/`)
- [ ] `rngCripto` com amostragem por rejeição (teste: nunca retorna fora de `[0, max)`)
- [ ] `armazenamento` (RN-10) — tolerante a erro, testado com `localStorage` simulado
- [ ] `compartilhar` — `navigator.clipboard.writeText` e `navigator.share` com detecção de suporte

### Interface (`src/features/sorteio/`)
- [ ] `useSorteio` com `useReducer` (lista, settings, resultado, erro)
- [ ] **Lista**: caixa de texto + chips com × + contador + avisos
- [ ] **Como dividir**: controle segmentado + passo a passo − / + + prévia
- [ ] **Sortear**: botão principal; desabilitado com a mensagem da prévia quando faltar gente
- [ ] **Resultado**: cartões coloridos por time, cartão "De fora", rolagem até o resultado
- [ ] Ações: Copiar para o WhatsApp (feedback "Copiado!"), Compartilhar, Sortear de novo,
      Editar lista, Limpar
- [ ] Lista e configuração restauradas ao abrir
- [ ] Texto curto abaixo do sorteio explicando como usar
- [ ] Revisão em 360 px, modo escuro e navegação por teclado

### E2E (`tests/e2e/`)
- [ ] Colar lista numerada do WhatsApp com 17 nomes → 5 por time → 3 times + 2 de fora
- [ ] Copiar para o WhatsApp gera o texto no formato RN-09
- [ ] Recarregar a página mantém a lista

**Pronto quando:** o autor sorteia, no próprio celular, a lista real da pelada e cola o resultado
no grupo.

---

## Fatia 2 — Lançamento

**Objetivo:** endereço definitivo e o básico para ser encontrado e confiável.

- [ ] Domínio `escalai.com.br` apontado para a Cloudflare (registrar já na sexta, ver
      `docs/primeiros-passos.md`); `www` redireciona para o domínio sem `www`
- [ ] Cabeçalho (logo/nome) e rodapé (Sobre · Contato · Privacidade · Termos · GP.Tech)
- [ ] Páginas `/sobre/`, `/contato/`, `/privacidade/`, `/termos/`
- [ ] `not-found.tsx`
- [ ] Metadados: título, descrição, Open Graph com imagem `og.png` (aparece bonita no WhatsApp)
- [ ] Favicon e ícones
- [ ] `sitemap.ts` e `robots.ts`
- [ ] Cloudflare Web Analytics ligado
- [ ] Google Search Console verificado e sitemap enviado
- [ ] Lighthouse mobile ≥ 95 em Performance, Acessibilidade e SEO

**Pronto quando:** o link `https://escalai.com.br` é mandado no grupo da pelada.

> Se o tempo apertar, esta fatia vai para depois de terça. O jogo funciona com a URL `*.workers.dev`.

---

## Terça, 22/12 — Uso real

- [ ] Usar no jogo
- [ ] Anotar tudo o que atrapalhou ou faltou (vai para o backlog, não para código na hora)

---

## Fatia 3 — Pronto para o AdSense

**Objetivo:** um site com conteúdo próprio e útil, pronto para a análise do Google.

- [ ] Infra de conteúdo: MDX em `src/content/guias/`, `guias/[slug]` com `generateStaticParams`,
      índice `/guias/`, entrada no sitemap e no menu
- [ ] Guias originais, escritos e revisados pelo autor (pautas em `docs/blueprint.md` §6.2)
- [ ] Página `/como-funciona/`
- [ ] Links internos entre home, guias e como-funciona
- [ ] `features/anuncios`: `AdSenseScript` e `AdSlot` com altura reservada, atrás de
      `NEXT_PUBLIC_ADS_ENABLED`; posições conforme `docs/blueprint.md` §6.3
- [ ] Conta no AdSense criada; site adicionado; código de verificação e `public/ads.txt` publicados
- [ ] Política de privacidade atualizada para anúncios (cookies do Google, como desativar
      anúncios personalizados)
- [ ] Pedido de análise enviado

**Pronto quando:** a análise foi solicitada. Se vier recusa, corrigir o motivo e pedir de novo.

---

## Fatia 4 — Anúncios no ar

- [ ] `NEXT_PUBLIC_ADS_ENABLED=true` em produção na Cloudflare
- [ ] Mensagem de consentimento do AdSense configurada para EEE, Reino Unido e Suíça
- [ ] Conferir que nenhum anúncio fica entre **Sortear** e o resultado, nem colado em botões
- [ ] Lighthouse continua ≥ 90 em Performance com anúncios
- [ ] Acompanhar RPM e páginas vistas por 30 dias antes de mexer em posições

---

## Backlog

**Regra:** ideia nova entra aqui, nunca na fatia em andamento.

### v1.x (sem login)
- Separar goleiros: marcar quem é goleiro e garantir um por time
- Renomear times e escolher cores (ex.: "Colete" × "Sem colete")
- Sortear capitães
- Rodízio "quem perde sai": controlar a fila de quem está de fora
- PWA instalável
- Compartilhar o resultado como imagem
- Página em inglês e espanhol (mais tráfego, RPM melhor fora do Brasil)

### v2 — Modo grupo (com login) — ver `docs/blueprint.md` §10
- Conta, grupo e convite por link
- Jogadores do grupo, notas por votação e média
- Avulso entra sem nota; nota dada depois do jogo
- Posições opcionais por grupo
- Presença do dia
- Sorteio equilibrado por nota, com variedade entre divisões parecidas
- Decidir hospedagem com servidor (adaptador OpenNext na Cloudflare ou outra)
