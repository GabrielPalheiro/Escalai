import type { Rng } from "./tipos";

const FAIXA_UINT32 = 2 ** 32;

export function criarRngComSemente(semente: number): Rng {
  let estado = semente >>> 0;

  // mulberry32: devolve um inteiro de 32 bits sem sinal
  const proximoUint32 = (): number => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };

  return {
    inteiroAte(max: number): number {
      // amostragem por rejeição: descarta a faixa que causaria viés de módulo
      const limite = FAIXA_UINT32 - (FAIXA_UINT32 % max);
      let valor = proximoUint32();
      while (valor >= limite) valor = proximoUint32();
      return valor % max;
    },
  };
}
