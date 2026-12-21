import { describe, expect, it } from "vitest";
import { criarRngComSemente } from "./rng";

describe("criarRngComSemente", () => {
  it("é determinístico para a mesma semente", () => {
    const a = criarRngComSemente(42);
    const b = criarRngComSemente(42);
    const seqA = Array.from({ length: 20 }, () => a.inteiroAte(1000));
    const seqB = Array.from({ length: 20 }, () => b.inteiroAte(1000));
    expect(seqA).toEqual(seqB);
  });

  it("sementes diferentes dão sequências diferentes", () => {
    const a = criarRngComSemente(1);
    const b = criarRngComSemente(2);
    const seqA = Array.from({ length: 20 }, () => a.inteiroAte(1000));
    const seqB = Array.from({ length: 20 }, () => b.inteiroAte(1000));
    expect(seqA).not.toEqual(seqB);
  });

  it("devolve sempre inteiros em [0, max)", () => {
    const rng = criarRngComSemente(7);
    for (const max of [1, 2, 3, 5, 8, 100, 1000]) {
      for (let i = 0; i < 500; i++) {
        const n = rng.inteiroAte(max);
        expect(Number.isInteger(n)).toBe(true);
        expect(n).toBeGreaterThanOrEqual(0);
        expect(n).toBeLessThan(max);
      }
    }
  });

  it("inteiroAte(1) é sempre 0", () => {
    const rng = criarRngComSemente(3);
    for (let i = 0; i < 50; i++) expect(rng.inteiroAte(1)).toBe(0);
  });

  it("é aproximadamente uniforme", () => {
    const rng = criarRngComSemente(99);
    const contagem = [0, 0, 0];
    for (let i = 0; i < 30000; i++) contagem[rng.inteiroAte(3)]++;
    for (const c of contagem) {
      expect(c / 30000).toBeGreaterThan(0.32);
      expect(c / 30000).toBeLessThan(0.35);
    }
  });
});
