import type { TeamColor } from "./tipos";

export const CORES_DOS_TIMES: readonly TeamColor[] = [
  "azul",
  "vermelho",
  "verde",
  "amarelo",
  "laranja",
  "roxo",
  "preto",
  "branco",
];

export const EMOJI_DA_COR: Record<TeamColor, string> = {
  azul: "🔵",
  vermelho: "🔴",
  verde: "🟢",
  amarelo: "🟡",
  laranja: "🟠",
  roxo: "🟣",
  preto: "⚫",
  branco: "⚪",
};
