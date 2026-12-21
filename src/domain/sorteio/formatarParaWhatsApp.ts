import { EMOJI_DA_COR } from "./cores";
import type { Draw } from "./tipos";

const RODAPE = "Times sorteados no escalai.com.br";

const formatadorDeData = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
});

function dataEmSaoPaulo(data: Date): string {
  const partes = formatadorDeData.formatToParts(data);
  const dia = partes.find((parte) => parte.type === "day")?.value ?? "";
  const mes = partes.find((parte) => parte.type === "month")?.value ?? "";
  return `${dia}/${mes}`;
}

export function formatarParaWhatsApp(draw: Draw): string {
  const blocos: string[] = [`⚽ *Times sorteados* — ${dataEmSaoPaulo(draw.sorteadoEm)}`];

  for (const time of draw.teams) {
    const nomes = time.jogadores.map((jogador) => jogador.nome);
    blocos.push([`${EMOJI_DA_COR[time.cor]} *Time ${time.numero}*`, ...nomes].join("\n"));
  }

  if (draw.bench.length > 0) {
    const fora = draw.bench.map((jogador, i) => `${i + 1}. ${jogador.nome}`);
    blocos.push(["⏳ *De fora* (ordem de entrada)", ...fora].join("\n"));
  }

  blocos.push(RODAPE);
  return blocos.join("\n\n");
}
