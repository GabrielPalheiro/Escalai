import { describe, expect, it } from "vitest";
import { embaralhar } from "./embaralhar";
import { criarRngComSemente } from "./rng";

describe("embaralhar", () => {
  it("não altera a entrada e devolve um novo array", () => {
    const entrada = Object.freeze(["A", "B", "C", "D", "E"]);
    const saida = embaralhar(entrada, criarRngComSemente(1));
    expect(entrada).toEqual(["A", "B", "C", "D", "E"]);
    expect(saida).not.toBe(entrada);
  });

  it("mantém os mesmos itens", () => {
    const saida = embaralhar(["A", "B", "C", "D", "E"], criarRngComSemente(5));
    expect([...saida].sort()).toEqual(["A", "B", "C", "D", "E"]);
  });

  it("lida com lista vazia e com um item", () => {
    expect(embaralhar([], criarRngComSemente(1))).toEqual([]);
    expect(embaralhar(["A"], criarRngComSemente(1))).toEqual(["A"]);
  });

  it("é determinístico com a mesma semente", () => {
    const itens = ["A", "B", "C", "D", "E", "F"];
    expect(embaralhar(itens, criarRngComSemente(10))).toEqual(
      embaralhar(itens, criarRngComSemente(10)),
    );
  });

  it("segue Fisher–Yates: troca i com inteiroAte(i + 1), de n-1 até 1", () => {
    const chamadas: number[] = [];
    const rng = {
      inteiroAte(max: number) {
        chamadas.push(max);
        return 0;
      },
    };
    const saida = embaralhar(["A", "B", "C", "D"], rng);
    expect(chamadas).toEqual([4, 3, 2]);
    expect(saida).toEqual(["B", "C", "D", "A"]);
  });

  it("estatístico: 60.000 embaralhamentos, cada item em cada posição entre 24% e 26%", () => {
    const rng = criarRngComSemente(2026);
    const itens = ["A", "B", "C", "D"];
    const total = 60000;
    const contagem: Record<string, number[]> = {
      A: [0, 0, 0, 0],
      B: [0, 0, 0, 0],
      C: [0, 0, 0, 0],
      D: [0, 0, 0, 0],
    };
    for (let i = 0; i < total; i++) {
      embaralhar(itens, rng).forEach((item, posicao) => {
        contagem[item][posicao]++;
      });
    }
    for (const item of itens) {
      for (const c of contagem[item]) {
        expect(c / total).toBeGreaterThanOrEqual(0.24);
        expect(c / total).toBeLessThanOrEqual(0.26);
      }
    }
  });
});
