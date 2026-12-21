# Escalaí — Primeiros passos

> Setup do zero, no Windows 11 com PowerShell 7. Siga na ordem.
> O que depende de terceiros (domínio, DNS) vem primeiro, porque pode demorar.

---

## 0. Hoje mesmo (sexta, 18/12): registrar o domínio

1. Acesse **registro.br** e pesquise `escalai.com.br`.
2. Se estiver livre, registre com seu CPF (ou com o CNPJ da sua PJ, se preferir que o domínio
   fique no nome da empresa). Renovação anual.
3. **Não mexa no DNS ainda.** Isso é feito no passo 6, depois que o site existir na Cloudflare.

> Se `escalai.com.br` estiver ocupado: avalie `escalai.app` ou `escalaai.com.br`, registre a decisão
> em `docs/blueprint.md` §8 e troque o domínio nos documentos (inclusive no texto do WhatsApp, RN-09).
> O projeto segue igual com a URL `*.workers.dev` enquanto isso.

---

## 1. Ferramentas

Confira cada uma no PowerShell:

```powershell
git --version
node -v          # use a versão LTS atual do Node.js
pnpm -v
claude --version
```

Instalar o que faltar:

| Ferramenta | Como |
|---|---|
| Git | `winget install Git.Git` |
| Node.js LTS | `winget install OpenJS.NodeJS.LTS` |
| pnpm | `npm install -g pnpm` (versões recentes do Node não trazem mais o Corepack) |
| GitHub CLI (opcional) | `winget install GitHub.cli` e depois `gh auth login` |
| Claude Code | conforme a documentação oficial |

Docker **não** é necessário neste projeto.

---

## 2. Criar o projeto

```powershell
Set-Location D:\
pnpm create next-app@latest escalai
```

Respostas do assistente:

| Pergunta | Resposta |
|---|---|
| TypeScript | Sim |
| ESLint | Sim |
| Tailwind CSS | Sim |
| Diretório `src/` | Sim |
| App Router | Sim |
| Turbopack | Padrão sugerido |
| Alias de import | `@/*` |

Depois, renomeie a pasta para o padrão da GP.Tech e entre nela:

```powershell
Rename-Item D:\escalai Escalai
Set-Location D:\Escalai
```

Copie para dentro dela os arquivos de documentação:

```
D:\Escalai\
  CLAUDE.md
  docs\
    blueprint.md
    dominio.md
    roadmap.md
    primeiros-passos.md
```

Primeiro commit:

```powershell
git add .
git commit -m "chore: criar projeto next.js e documentacao inicial"
```

---

## 3. Repositório no GitHub

```powershell
gh repo create escalai --public --source . --remote origin --push
```

(Ou crie `escalai` pelo site do GitHub, vazio, e faça `git remote add origin …` + `git push -u origin main`.)

Depois que o CI existir (Fatia 0), proteja a `main`: **Settings → Branches → Add rule** →
exigir PR e status checks verdes.

---

## 4. Começar com o Claude Code

```powershell
Set-Location D:\Escalai
claude
```

Primeira mensagem sugerida:

> Leia o `CLAUDE.md` e todos os arquivos em `docs/`. Vamos executar a **Fatia 0 — Fundação** do
> `docs/roadmap.md`. Apresente o plano antes de mudar qualquer arquivo e pergunte antes de instalar
> cada dependência.

Ao terminar cada fatia:

> Confira a checklist da Fatia N no roadmap, marque o que está feito e atualize a seção
> "Estado atual" do `CLAUDE.md`.

---

## 5. Publicar na Cloudflare

O site é estático e sai como um **Worker só de assets** (`wrangler.jsonc` aponta para `out/`).
Não usar OpenNext nem o caminho "Pages".

1. Crie uma conta gratuita em **cloudflare.com** (confira os termos do plano gratuito ao criar).
2. **Workers & Pages → Create → Import a repository** (Worker conectado ao GitHub) → autorize o
   GitHub → escolha `Escalai`.
3. Configuração de build:

   | Campo | Valor |
   |---|---|
   | Production branch | `main` |
   | Root directory | `/` |
   | Build command | `pnpm run build` |
   | Deploy command | `pnpm wrangler deploy` |
   | Variável `NODE_VERSION` | a mesma major do seu `node -v` |
   | Variável `NEXT_PUBLIC_ADS_ENABLED` | `false` |

4. **Save and Deploy.** Em um ou dois minutos o site está em `https://escalai.<sua-conta>.workers.dev`.
5. A partir daí: merge na `main` publica em produção; os PRs geram versões de preview do Worker.

> Se o log mostrar "Detected Project Settings" ou `@opennextjs/cloudflare`, o `wrangler.jsonc` não
> está sendo lido: confira se ele está na raiz e se `next.config.ts` tem `output: 'export'`.

---
## 6. Domínio próprio (Fatia 2)

1. Na Cloudflare: **Add a domain** → `escalai.com.br` → plano **Free**. Ela mostra dois
   *nameservers* (algo como `xxx.ns.cloudflare.com`).
2. No **registro.br**: domínio `escalai.com.br` → **DNS → Alterar servidores DNS** → coloque os
   dois nameservers da Cloudflare → salvar.
3. Espere a Cloudflare marcar o domínio como **Active** (normalmente de minutos a poucas horas).
4. No projeto Pages: **Custom domains → Set up a custom domain** → `escalai.com.br` e depois
   `www.escalai.com.br`.
5. Crie uma regra de redirecionamento de `www.escalai.com.br/*` para `https://escalai.com.br/$1`
   (301).

---

## 7. Métricas e Google (Fatia 2)

- **Cloudflare Web Analytics:** no projeto Pages, aba **Metrics** → ativar Web Analytics. Sem
  cookie e sem banner.
- **Google Search Console:** adicionar propriedade do tipo **Domínio** `escalai.com.br`, verificar
  pelo registro TXT (criar o TXT no DNS da Cloudflare) e enviar `https://escalai.com.br/sitemap.xml`.

---

## 8. Google AdSense (Fatia 3 — não fazer antes)

Só depois que os guias e as páginas institucionais estiverem publicados:

1. Entre em **adsense.google.com** com a conta Google que vai receber os pagamentos.
2. Informe o site `escalai.com.br` e os dados de pagamento (nome e endereço iguais aos do documento).
3. Cole o código de verificação que o AdSense fornecer (vai no `AdSenseScript`, com a flag ainda
   em `false` para não exibir blocos) e publique `public/ads.txt` com a linha que o AdSense mostrar.
4. **Solicitar análise.** Costuma levar alguns dias e pode chegar a algumas semanas.
5. Aprovado → Fatia 4.

---

## Checklist até terça

- [ ] Domínio registrado (sexta)
- [ ] Fatia 0 publicada (sábado)
- [ ] Fatia 1 publicada e testada no celular (domingo)
- [ ] Fatia 2, se der tempo (segunda)
- [ ] Link mandado no grupo antes do jogo (terça)
