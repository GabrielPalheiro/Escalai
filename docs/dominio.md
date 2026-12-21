# Escalaí — Domínio e regras

> Linguagem ubíqua do projeto. **O nome no código é o desta página.**
> Tipos em inglês, funções de regra em português, textos da interface em pt-BR.

---

## 1. Glossário do v1

| Termo (interface) | No código | Definição |
|---|---|---|
| Jogador | `Player` | Um nome da lista. `{ id: string; nome: string }`. O `id` é gerado na leitura (índice estável), nunca vem do usuário |
| Lista | `texto` (string) → `Player[]` | O texto colado pelo usuário e os jogadores reconhecidos nele |
| Como dividir | `SplitMode` | `'byTeamCount'` (Nº de times) ou `'byTeamSize'` (Jogadores por time) |
| Configuração | `DrawSettings` | `{ mode: SplitMode; value: number }` |
| Time | `Team` | `{ numero: number; cor: TeamColor; jogadores: Player[] }`. Nome exibido: "Time {numero}" |
| Cor do time | `TeamColor` | Uma das 8 cores fixas da §4 |
| De fora | `bench` | Jogadores que sobraram no modo por tamanho, **na ordem sorteada** (ordem de entrada) |
| Sorteio | `Draw` | `{ teams: Team[]; bench: Player[]; settings: DrawSettings; sorteadoEm: Date }` |
| Sortear de novo | — | Um novo `Draw` completo a partir da mesma lista e configuração |
| Gerador aleatório | `Rng` | `{ inteiroAte(max: number): number }`, inteiro uniforme em `[0, max)` |

Não usar: `Shuffle` como tipo, `Raffle`, `Lottery`, `Squad`, `Group` (reservado para o v2),
`Manager`, `Helper`, `Utils`.

---

## 2. Funções do domínio (`src/domain/`)

| Função | Assinatura | Responsabilidade |
|---|---|---|
| `lerLista` | `(texto: string) => LeituraDaLista` | Texto colado → jogadores limpos + avisos |
| `embaralhar` | `<T>(itens: readonly T[], rng: Rng) => T[]` | Fisher–Yates; não altera a entrada |
| `sortearTimes` | `(jogadores: readonly Player[], settings: DrawSettings, rng: Rng, agora: Date) => ResultadoDoSorteio` | Embaralha e divide |
| `previaDaDivisao` | `(quantidade: number, settings: DrawSettings) => Previa` | Texto "3 times de 5 · 2 de fora" sem sortear |
| `formatarParaWhatsApp` | `(draw: Draw) => string` | Texto pronto para colar no grupo |
| `criarRngComSemente` | `(semente: number) => Rng` | Gerador determinístico para testes (ex.: mulberry32) |

```ts
type LeituraDaLista = {
  jogadores: Player[];
  avisos: AvisoDaLista[];   // { tipo: 'duplicado', nome } | { tipo: 'cortado', nome } | { tipo: 'limite', descartados: number }
};

type ResultadoDoSorteio =
  | { ok: true; draw: Draw }
  | { ok: false; erro: ErroDoSorteio };

type ErroDoSorteio =
  | { tipo: 'jogadoresInsuficientes'; minimo: number; atual: number }
  | { tipo: 'configuracaoInvalida'; campo: 'value'; min: number; max: number };
```

Erros de regra são **valores de retorno**, não exceções. Exceção só para bug.

O `Rng` de produção (`lib/rngCripto.ts`) usa `crypto.getRandomValues` com amostragem por rejeição:
sorteia um `Uint32`, descarta valores acima do maior múltiplo de `max` e devolve `valor % max`.

---

## 3. Regras

### RN-01 — Leitura da lista (`lerLista`)

1. Quebra por linha (`\r\n` ou `\n`). Se houver **uma única linha** com vírgula ou ponto e vírgula,
   quebra por eles.
2. Em cada linha, nesta ordem:
   - remove emojis, símbolos e espaços **do início e do fim** (✅, ⚽, ❌, •, -, *, setas)
   - remove numeração no início: `1.`, `1 -`, `1)`, `01`, `1º`, `1°`, `1:` (com ou sem espaço)
   - remove os caracteres de formatação do WhatsApp `*`, `_`, `~` em qualquer posição
   - junta espaços repetidos e faz `trim`
3. Linha que fica vazia é ignorada (inclui vagas não preenchidas como `10.` ou `11 - `).
4. Parênteses e o resto do nome ficam como estão: `João (goleiro)` → `João (goleiro)`.

| Entrada (linha) | Saída |
|---|---|
| `1. João` | `João` |
| `2 - Pedro ✅` | `Pedro` |
| `3) *Lucas*` | `Lucas` |
| `04 Rafa` | `Rafa` |
| `5º Zé` | `Zé` |
| `⚽ Bruno` | `Bruno` |
| `• Caio` | `Caio` |
| `10.` | *(ignorada)* |
| `   ` | *(ignorada)* |
| `João (goleiro)` | `João (goleiro)` |
| `Ana, Bia, Carla` *(única linha)* | `Ana`, `Bia`, `Carla` |

### RN-02 — Duplicados
Dois nomes são o mesmo se forem iguais depois de: minúsculas, sem acento (NFD sem marcas) e espaços
normalizados. Fica o **primeiro**; os seguintes são descartados com aviso `duplicado`.
`João` e `joao` são duplicados. `João` e `João P.` não são.

### RN-03 — Limites
- Nome: até **40 caracteres**; o excedente é cortado, com aviso `cortado`
- Lista: até **100 jogadores**; os excedentes são descartados, com aviso `limite`

### RN-04 — Modo "Nº de times" (`byTeamCount`)
- `value` de **2 a 8**
- Exige `jogadores ≥ value`; senão `jogadoresInsuficientes` com `minimo = value`
- Embaralha e distribui em rodízio: o jogador `i` da ordem sorteada vai para o time `i % value`
- Consequência: os tamanhos diferem em **no máximo 1**, e os primeiros times recebem o excedente
- `bench` sempre vazio

| Jogadores | Times | Tamanhos |
|---|---|---|
| 10 | 2 | 5, 5 |
| 11 | 2 | 6, 5 |
| 14 | 3 | 5, 5, 4 |
| 3 | 4 | erro `jogadoresInsuficientes` (mínimo 4) |

### RN-05 — Modo "Jogadores por time" (`byTeamSize`)
- `value` de **2 a 20**
- `timesCompletos = floor(jogadores / value)`, limitado a 8
- Exige `timesCompletos ≥ 2`; senão `jogadoresInsuficientes` com `minimo = 2 × value`
- Embaralha; os primeiros `timesCompletos × value` formam os times em blocos de `value`,
  na ordem sorteada; **todo o restante vai para `bench`**, na ordem sorteada

| Jogadores | Por time | Resultado |
|---|---|---|
| 10 | 5 | 2 times de 5, ninguém de fora |
| 17 | 5 | 3 times de 5, 2 de fora |
| 12 | 6 | 2 times de 6 |
| 9 | 5 | erro `jogadoresInsuficientes` (mínimo 10) |
| 100 | 5 | 8 times de 5, 60 de fora |

### RN-06 — Embaralhamento (`embaralhar`)
- Fisher–Yates: para `i` de `n−1` até `1`, troca o item `i` com o item `rng.inteiroAte(i + 1)`
- Não altera o array recebido; devolve um novo
- Proibido `Math.random` e `sort` com comparador aleatório

**Teste estatístico obrigatório:** com `criarRngComSemente`, 60.000 embaralhamentos de
`[A, B, C, D]`; cada item deve cair em cada posição entre 24% e 26% das vezes.

### RN-07 — Sortear de novo
Gera um sorteio novo e independente, com a mesma lista e configuração. O v1 **não** tenta evitar
repetir times anteriores (isso é do v2).

### RN-08 — Prévia da divisão (`previaDaDivisao`)

| Situação | Texto |
|---|---|
| 14 jogadores, 3 times | `3 times: 5, 5 e 4` |
| 17 jogadores, 5 por time | `3 times de 5 · 2 de fora` |
| 10 jogadores, 5 por time | `2 times de 5` |
| 9 jogadores, 5 por time | `Falta 1 jogador para 2 times de 5` |
| 0 jogadores | `Cole a lista para começar` |

### RN-09 — Texto para o WhatsApp (`formatarParaWhatsApp`)
Formato exato (data em `dd/MM`, fuso `America/Sao_Paulo`, a partir de `draw.sorteadoEm`):

```
⚽ *Times sorteados* — 22/12

🔵 *Time 1*
João
Pedro
Lucas

🔴 *Time 2*
Rafa
Bruno
Caio

⏳ *De fora* (ordem de entrada)
1. Zé
2. Ana

Times sorteados no escalai.com.br
```

- Bloco **De fora** só aparece se `bench` não estiver vazio
- Uma linha em branco entre blocos; sem espaço no fim das linhas
- A última linha é sempre `Times sorteados no escalai.com.br`
- Nunca inclui anúncio, link rastreado ou parâmetro de URL

### RN-10 — Lista salva no navegador
- Chave `escalai:v1:ultimo` com `{ versao: 1, texto: string, settings: DrawSettings }`
- Grava ao sortear; lê ao abrir a página
- JSON inválido, versão diferente ou `localStorage` indisponível → ignora em silêncio e começa vazio
- **Limpar** remove a chave
- O resultado do sorteio **não** é salvo

### RN-11 — Configuração inicial
Sem nada salvo: modo `byTeamCount`, `value = 2`.

### Decisões de implementação (v1)

Pontos que as regras acima não definiam e que o código fixou (cobertos por teste):

- **`Previa`** é `{ texto: string; valida: boolean }`. `valida` é `false` quando falta gente ou a
  configuração é inválida (a interface usa isso para desabilitar **Sortear**).
- **Textos extras da prévia (RN-08):** modo por times com poucos jogadores → `Falta 1 jogador para 4 times` /
  `Faltam 2 jogadores para 4 times`; tamanhos iguais → `2 times: 5 e 5`; valor fora da faixa →
  `Escolha de 2 a 8 times` / `Escolha de 2 a 20 jogadores por time`. Com 0 jogadores, em qualquer modo:
  `Cole a lista para começar`.
- **Configuração inválida (RN-04/05):** `value` não inteiro ou fora da faixa (2–8 ou 2–20) retorna
  `configuracaoInvalida`, checado **antes** de `jogadoresInsuficientes`.
- **Ordem em `lerLista`:** limpar → cortar em 40 → remover duplicados → limitar a 100. O aviso `cortado`
  carrega o nome já cortado; o aviso `duplicado` carrega o nome descartado. Duplicados não consomem vaga
  das 100. Os `id` (`j1`, `j2`…) são gerados só para os jogadores mantidos.
- **Cabeçalho sem número** (ex.: `Lista do jogo:`) é lido como nome de jogador; o usuário remove o chip
  com **×** antes de sortear.
- **Data do WhatsApp (RN-09):** `dd/MM` calculada com `Intl.DateTimeFormat` em `America/Sao_Paulo`,
  independente do fuso da máquina.
- **Aleatoriedade:** `criarRngComSemente` usa mulberry32 com rejeição (sem viés de módulo). O `Rng` de
  produção (`rngCripto`) fica para `lib/`.
---

## 4. Cores dos times

Ordem fixa. O `Team.numero` 1 é sempre azul.

| # | `TeamColor` | Emoji (WhatsApp) | Rótulo |
|---|---|---|---|
| 1 | `azul` | 🔵 | Azul |
| 2 | `vermelho` | 🔴 | Vermelho |
| 3 | `verde` | 🟢 | Verde |
| 4 | `amarelo` | 🟡 | Amarelo |
| 5 | `laranja` | 🟠 | Laranja |
| 6 | `roxo` | 🟣 | Roxo |
| 7 | `preto` | ⚫ | Preto |
| 8 | `branco` | ⚪ | Branco |

Na interface, a cor vem de tokens (`--team-azul` etc.), com contraste AA em claro e escuro, e o
rótulo em texto aparece junto (nunca só a cor).

---

## 5. Termos reservados para o v2 (não usar no v1)

`Group` (grupo da pelada) · `Member` (membro com conta) · `Rating` (nota de um votante) ·
`AverageRating` (média) · `Position` (goleiro, linha…) · `Attendance` (presença no dia) ·
`GuestPlayer` (avulso, entra sem nota) · `BalancedSplit` (divisão equilibrada por nota)
