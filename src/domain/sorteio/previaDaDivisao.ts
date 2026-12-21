import type { DrawSettings, Previa } from "./tipos";

const MAX_TIMES = 8;

const jogadores = (n: number) => (n === 1 ? "1 jogador" : `${n} jogadores`);
const falta = (n: number) => (n === 1 ? "Falta" : "Faltam");
const valido = (texto: string): Previa => ({ texto, valida: true });
const invalido = (texto: string): Previa => ({ texto, valida: false });

function listarTamanhos(tamanhos: number[]): string {
  if (tamanhos.length === 1) return String(tamanhos[0]);
  const ultimo = tamanhos[tamanhos.length - 1];
  return `${tamanhos.slice(0, -1).join(", ")} e ${ultimo}`;
}

export function previaDaDivisao(quantidade: number, settings: DrawSettings): Previa {
  if (quantidade === 0) return invalido("Cole a lista para começar");

  const { mode, value } = settings;

  if (mode === "byTeamCount") {
    if (!Number.isInteger(value) || value < 2 || value > MAX_TIMES) {
      return invalido("Escolha de 2 a 8 times");
    }
    if (quantidade < value) {
      const faltam = value - quantidade;
      return invalido(`${falta(faltam)} ${jogadores(faltam)} para ${value} times`);
    }
    const base = Math.floor(quantidade / value);
    const comExtra = quantidade % value;
    const tamanhos = Array.from({ length: value }, (_, i) =>
      i < comExtra ? base + 1 : base,
    );
    return valido(`${value} times: ${listarTamanhos(tamanhos)}`);
  }

  if (!Number.isInteger(value) || value < 2 || value > 20) {
    return invalido("Escolha de 2 a 20 jogadores por time");
  }
  const times = Math.min(Math.floor(quantidade / value), MAX_TIMES);
  if (times < 2) {
    const faltam = 2 * value - quantidade;
    return invalido(`${falta(faltam)} ${jogadores(faltam)} para 2 times de ${value}`);
  }
  const fora = quantidade - times * value;
  const base = `${times} times de ${value}`;
  return valido(fora > 0 ? `${base} · ${fora} de fora` : base);
}
