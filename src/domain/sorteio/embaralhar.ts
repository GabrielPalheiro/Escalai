import type { Rng } from "./tipos";

export function embaralhar<T>(itens: readonly T[], rng: Rng): T[] {
  const copia = [...itens];
  for (let i = copia.length - 1; i >= 1; i--) {
    const j = rng.inteiroAte(i + 1);
    const guardado = copia[i];
    copia[i] = copia[j];
    copia[j] = guardado;
  }
  return copia;
}
