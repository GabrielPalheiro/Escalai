import { describe, expect, it } from "vitest";
import { previaDaDivisao } from "./previaDaDivisao";

describe("previaDaDivisao — RN-08", () => {
  it.each([
    [14, { mode: "byTeamCount", value: 3 }, "3 times: 5, 5 e 4"],
    [17, { mode: "byTeamSize", value: 5 }, "3 times de 5 · 2 de fora"],
    [10, { mode: "byTeamSize", value: 5 }, "2 times de 5"],
    [9, { mode: "byTeamSize", value: 5 }, "Falta 1 jogador para 2 times de 5"],
    [0, { mode: "byTeamSize", value: 5 }, "Cole a lista para começar"],
  ] as const)("%i jogadores, %j → %s", (quantidade, settings, texto) => {
    expect(previaDaDivisao(quantidade, settings).texto).toBe(texto);
  });

  it("marca como válida só quando dá para sortear", () => {
    expect(previaDaDivisao(14, { mode: "byTeamCount", value: 3 }).valida).toBe(true);
    expect(previaDaDivisao(17, { mode: "byTeamSize", value: 5 }).valida).toBe(true);
    expect(previaDaDivisao(9, { mode: "byTeamSize", value: 5 }).valida).toBe(false);
    expect(previaDaDivisao(0, { mode: "byTeamCount", value: 2 }).valida).toBe(false);
  });

  it("0 jogadores no modo por times também pede a lista", () => {
    expect(previaDaDivisao(0, { mode: "byTeamCount", value: 3 }).texto).toBe(
      "Cole a lista para começar",
    );
  });

  it("modo por times com poucos jogadores (erro, singular e plural)", () => {
    expect(previaDaDivisao(3, { mode: "byTeamCount", value: 4 })).toEqual({
      texto: "Falta 1 jogador para 4 times",
      valida: false,
    });
    expect(previaDaDivisao(2, { mode: "byTeamCount", value: 4 })).toEqual({
      texto: "Faltam 2 jogadores para 4 times",
      valida: false,
    });
  });

  it("tamanhos iguais no modo por times", () => {
    expect(previaDaDivisao(10, { mode: "byTeamCount", value: 2 }).texto).toBe(
      "2 times: 5 e 5",
    );
  });

  it("limita a 8 times no modo por tamanho", () => {
    expect(previaDaDivisao(100, { mode: "byTeamSize", value: 5 }).texto).toBe(
      "8 times de 5 · 60 de fora",
    );
  });

  it("plural de jogadores faltando no modo por tamanho", () => {
    expect(previaDaDivisao(7, { mode: "byTeamSize", value: 5 }).texto).toBe(
      "Faltam 3 jogadores para 2 times de 5",
    );
  });

  it("configuração inválida não é sorteável", () => {
    expect(previaDaDivisao(10, { mode: "byTeamCount", value: 9 }).valida).toBe(false);
    expect(previaDaDivisao(10, { mode: "byTeamSize", value: 1 }).valida).toBe(false);
  });
});
