import { CORES_DOS_TIMES } from "./cores";
import { embaralhar } from "./embaralhar";
import type { DrawSettings, Player, ResultadoDoSorteio, Rng, Team } from "./tipos";

const LIMITE_DE_TIMES = CORES_DOS_TIMES.length;
const FAIXA_POR_MODO = {
  byTeamCount: { min: 2, max: 8 },
  byTeamSize: { min: 2, max: 20 },
} as const;

function criarTimes(quantidade: number): Team[] {
  return Array.from({ length: quantidade }, (_, i) => ({
    numero: i + 1,
    cor: CORES_DOS_TIMES[i],
    jogadores: [],
  }));
}

export function sortearTimes(
  jogadores: readonly Player[],
  settings: DrawSettings,
  rng: Rng,
  agora: Date,
): ResultadoDoSorteio {
  const { mode, value } = settings;
  const { min, max } = FAIXA_POR_MODO[mode];

  if (!Number.isInteger(value) || value < min || value > max) {
    return {
      ok: false,
      erro: { tipo: "configuracaoInvalida", campo: "value", min, max },
    };
  }

  const atual = jogadores.length;

  if (mode === "byTeamCount") {
    if (atual < value) {
      return {
        ok: false,
        erro: { tipo: "jogadoresInsuficientes", minimo: value, atual },
      };
    }
    const teams = criarTimes(value);
    embaralhar(jogadores, rng).forEach((jogador, i) => {
      teams[i % value].jogadores.push(jogador);
    });
    return { ok: true, draw: { teams, bench: [], settings, sorteadoEm: agora } };
  }

  const timesCompletos = Math.min(Math.floor(atual / value), LIMITE_DE_TIMES);
  if (timesCompletos < 2) {
    return {
      ok: false,
      erro: { tipo: "jogadoresInsuficientes", minimo: 2 * value, atual },
    };
  }
  const sorteados = embaralhar(jogadores, rng);
  const teams = criarTimes(timesCompletos).map((time, i) => ({
    ...time,
    jogadores: sorteados.slice(i * value, (i + 1) * value),
  }));
  const bench = sorteados.slice(timesCompletos * value);
  return { ok: true, draw: { teams, bench, settings, sorteadoEm: agora } };
}
