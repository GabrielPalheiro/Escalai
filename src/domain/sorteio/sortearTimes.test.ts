import { describe, expect, it } from "vitest";
import { criarRngComSemente } from "./rng";
import { sortearTimes } from "./sortearTimes";
import type { DrawSettings, Player } from "./tipos";

const agora = new Date("2026-12-22T22:00:00.000Z");
const jogadoresDe = (n: number): Player[] =>
  Array.from({ length: n }, (_, i) => ({ id: `j${i + 1}`, nome: `Jogador ${i + 1}` }));

function sortear(n: number, settings: DrawSettings) {
  return sortearTimes(jogadoresDe(n), settings, criarRngComSemente(1), agora);
}

function tamanhos(n: number, settings: DrawSettings) {
  const r = sortear(n, settings);
  if (!r.ok) throw new Error("esperava sucesso");
  return {
    times: r.draw.teams.map((t) => t.jogadores.length),
    fora: r.draw.bench.length,
  };
}

describe("sortearTimes — RN-04 (byTeamCount)", () => {
  it.each([
    [10, 2, [5, 5]],
    [11, 2, [6, 5]],
    [14, 3, [5, 5, 4]],
  ])("%i jogadores em %i times → %j", (n, value, esperado) => {
    const t = tamanhos(n, { mode: "byTeamCount", value });
    expect(t.times).toEqual(esperado);
    expect(t.fora).toBe(0);
  });

  it("3 jogadores em 4 times → jogadoresInsuficientes (mínimo 4)", () => {
    expect(sortear(3, { mode: "byTeamCount", value: 4 })).toEqual({
      ok: false,
      erro: { tipo: "jogadoresInsuficientes", minimo: 4, atual: 3 },
    });
  });

  it("aceita exatamente 1 jogador por time", () => {
    expect(tamanhos(8, { mode: "byTeamCount", value: 8 }).times).toEqual([
      1, 1, 1, 1, 1, 1, 1, 1,
    ]);
  });

  it.each([0, 1, 9, -2, 2.5, Number.NaN])(
    "value %s é configuracaoInvalida (2 a 8)",
    (value) => {
      expect(sortear(20, { mode: "byTeamCount", value })).toEqual({
        ok: false,
        erro: { tipo: "configuracaoInvalida", campo: "value", min: 2, max: 8 },
      });
    },
  );

  it("distribui em rodízio na ordem sorteada, com numero e cor fixos", () => {
    const jogadores = jogadoresDe(5);
    const r = sortearTimes(
      jogadores,
      { mode: "byTeamCount", value: 2 },
      { inteiroAte: () => 0 },
      agora,
    );
    if (!r.ok) throw new Error("esperava sucesso");
    // com inteiroAte sempre 0 a ordem sorteada é j2 j3 j4 j5 j1
    expect(r.draw.teams.map((t) => t.jogadores.map((j) => j.id))).toEqual([
      ["j2", "j4", "j1"],
      ["j3", "j5"],
    ]);
    expect(r.draw.teams.map((t) => [t.numero, t.cor])).toEqual([
      [1, "azul"],
      [2, "vermelho"],
    ]);
    expect(r.draw.bench).toEqual([]);
    expect(r.draw.settings).toEqual({ mode: "byTeamCount", value: 2 });
    expect(r.draw.sorteadoEm).toBe(agora);
  });

  it("usa todos os jogadores uma única vez e não altera a entrada", () => {
    const jogadores = jogadoresDe(13);
    const copia = [...jogadores];
    const r = sortearTimes(
      jogadores,
      { mode: "byTeamCount", value: 4 },
      criarRngComSemente(9),
      agora,
    );
    if (!r.ok) throw new Error("esperava sucesso");
    const ids = r.draw.teams.flatMap((t) => t.jogadores.map((j) => j.id)).sort();
    expect(ids).toEqual(copia.map((j) => j.id).sort());
    expect(jogadores).toEqual(copia);
  });
});

describe("sortearTimes — RN-05 (byTeamSize)", () => {
  it.each([
    [10, 5, [5, 5], 0],
    [17, 5, [5, 5, 5], 2],
    [12, 6, [6, 6], 0],
    [100, 5, [5, 5, 5, 5, 5, 5, 5, 5], 60],
  ])("%i jogadores, %i por time → %j, %i de fora", (n, value, times, fora) => {
    expect(tamanhos(n, { mode: "byTeamSize", value })).toEqual({ times, fora });
  });

  it("9 jogadores, 5 por time → jogadoresInsuficientes (mínimo 10)", () => {
    expect(sortear(9, { mode: "byTeamSize", value: 5 })).toEqual({
      ok: false,
      erro: { tipo: "jogadoresInsuficientes", minimo: 10, atual: 9 },
    });
  });

  it.each([0, 1, 21, -5, 5.5, Number.NaN])(
    "value %s é configuracaoInvalida (2 a 20)",
    (value) => {
      expect(sortear(50, { mode: "byTeamSize", value })).toEqual({
        ok: false,
        erro: { tipo: "configuracaoInvalida", campo: "value", min: 2, max: 20 },
      });
    },
  );

  it("blocos na ordem sorteada; o resto vai para o banco na mesma ordem", () => {
    const r = sortearTimes(
      jogadoresDe(7),
      { mode: "byTeamSize", value: 3 },
      { inteiroAte: () => 0 },
      agora,
    );
    if (!r.ok) throw new Error("esperava sucesso");
    // ordem sorteada: j2 j3 j4 j5 j6 j7 j1
    expect(r.draw.teams.map((t) => t.jogadores.map((j) => j.id))).toEqual([
      ["j2", "j3", "j4"],
      ["j5", "j6", "j7"],
    ]);
    expect(r.draw.bench.map((j) => j.id)).toEqual(["j1"]);
  });
});
