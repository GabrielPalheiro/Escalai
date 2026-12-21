import { describe, expect, it } from "vitest";
import { formatarParaWhatsApp } from "./formatarParaWhatsApp";
import type { Draw, Player } from "./tipos";

const p = (nome: string, i: number): Player => ({ id: `j${i}`, nome });
// 23/12 01:30 UTC = 22/12 22:30 em São Paulo (independe do fuso da máquina)
const sorteadoEm = new Date("2026-12-23T01:30:00.000Z");

const semBanco: Draw = {
  teams: [
    { numero: 1, cor: "azul", jogadores: [p("João", 1), p("Pedro", 2), p("Lucas", 3)] },
    {
      numero: 2,
      cor: "vermelho",
      jogadores: [p("Rafa", 4), p("Bruno", 5), p("Caio", 6)],
    },
  ],
  bench: [],
  settings: { mode: "byTeamSize", value: 3 },
  sorteadoEm,
};

describe("formatarParaWhatsApp — RN-09", () => {
  it("formato exato sem 'De fora'", () => {
    expect(formatarParaWhatsApp(semBanco)).toBe(
      [
        "⚽ *Times sorteados* — 22/12",
        "",
        "🔵 *Time 1*",
        "João",
        "Pedro",
        "Lucas",
        "",
        "🔴 *Time 2*",
        "Rafa",
        "Bruno",
        "Caio",
        "",
        "Times sorteados no escalai.com.br",
      ].join("\n"),
    );
  });

  it("formato exato com 'De fora' numerado", () => {
    const comBanco: Draw = { ...semBanco, bench: [p("Zé", 7), p("Ana", 8)] };
    expect(formatarParaWhatsApp(comBanco)).toBe(
      [
        "⚽ *Times sorteados* — 22/12",
        "",
        "🔵 *Time 1*",
        "João",
        "Pedro",
        "Lucas",
        "",
        "🔴 *Time 2*",
        "Rafa",
        "Bruno",
        "Caio",
        "",
        "⏳ *De fora* (ordem de entrada)",
        "1. Zé",
        "2. Ana",
        "",
        "Times sorteados no escalai.com.br",
      ].join("\n"),
    );
  });

  it("usa o emoji da cor de cada time", () => {
    const draw: Draw = {
      ...semBanco,
      teams: [
        { numero: 3, cor: "verde", jogadores: [p("A", 1)] },
        { numero: 4, cor: "amarelo", jogadores: [p("B", 2)] },
        { numero: 5, cor: "laranja", jogadores: [p("C", 3)] },
        { numero: 6, cor: "roxo", jogadores: [p("D", 4)] },
        { numero: 7, cor: "preto", jogadores: [p("E", 5)] },
        { numero: 8, cor: "branco", jogadores: [p("F", 6)] },
      ],
    };
    const linhas = formatarParaWhatsApp(draw).split("\n");
    expect(linhas).toContain("🟢 *Time 3*");
    expect(linhas).toContain("🟡 *Time 4*");
    expect(linhas).toContain("🟠 *Time 5*");
    expect(linhas).toContain("🟣 *Time 6*");
    expect(linhas).toContain("⚫ *Time 7*");
    expect(linhas).toContain("⚪ *Time 8*");
  });

  it("sem espaço no fim das linhas e última linha fixa", () => {
    const comBanco: Draw = { ...semBanco, bench: [p("Zé", 7)] };
    for (const draw of [semBanco, comBanco]) {
      const linhas = formatarParaWhatsApp(draw).split("\n");
      for (const linha of linhas) expect(linha).toBe(linha.trimEnd());
      expect(linhas[linhas.length - 1]).toBe("Times sorteados no escalai.com.br");
    }
  });

  it("data no fuso de São Paulo mesmo perto da virada do dia", () => {
    const antes = { ...semBanco, sorteadoEm: new Date("2026-12-23T02:59:00.000Z") };
    const depois = { ...semBanco, sorteadoEm: new Date("2026-12-23T03:00:00.000Z") };
    expect(formatarParaWhatsApp(antes).split("\n")[0]).toBe(
      "⚽ *Times sorteados* — 22/12",
    );
    expect(formatarParaWhatsApp(depois).split("\n")[0]).toBe(
      "⚽ *Times sorteados* — 23/12",
    );
  });

  it("não inclui links nem parâmetros além do texto fixo", () => {
    expect(formatarParaWhatsApp(semBanco)).not.toMatch(/https?:|\?|utm_/);
  });
});
