export type Player = { id: string; nome: string };

export type SplitMode = "byTeamCount" | "byTeamSize";

export type DrawSettings = { mode: SplitMode; value: number };

export type TeamColor =
  | "azul"
  | "vermelho"
  | "verde"
  | "amarelo"
  | "laranja"
  | "roxo"
  | "preto"
  | "branco";

export type Team = { numero: number; cor: TeamColor; jogadores: Player[] };

export type Draw = {
  teams: Team[];
  bench: Player[];
  settings: DrawSettings;
  sorteadoEm: Date;
};

export type Rng = { inteiroAte(max: number): number };

export type AvisoDaLista =
  | { tipo: "duplicado"; nome: string }
  | { tipo: "cortado"; nome: string }
  | { tipo: "limite"; descartados: number };

export type LeituraDaLista = { jogadores: Player[]; avisos: AvisoDaLista[] };

export type ErroDoSorteio =
  | { tipo: "jogadoresInsuficientes"; minimo: number; atual: number }
  | { tipo: "configuracaoInvalida"; campo: "value"; min: number; max: number };

export type ResultadoDoSorteio = { ok: true; draw: Draw } | { ok: false; erro: ErroDoSorteio };

export type Previa = { texto: string; valida: boolean };
