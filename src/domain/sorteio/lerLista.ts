import type { AvisoDaLista, LeituraDaLista, Player } from "./tipos";

const MAX_CARACTERES_DO_NOME = 40;
const MAX_JOGADORES = 100;

// emojis, símbolos, marcadores e espaços (parênteses ficam: "João (goleiro)")
const RUIDO = "[\\p{Extended_Pictographic}\\p{S}\\p{Z}\\s\\uFE0F\\u200D•\\-*_~]";
const RUIDO_NO_INICIO = new RegExp(`^${RUIDO}+`, "u");
const RUIDO_NO_FIM = new RegExp(`${RUIDO}+$`, "u");
const NUMERACAO = /^\d+\s*[.)\-:º°]?\s*/u;
const FORMATACAO_DO_WHATSAPP = /[*_~]/g;

function quebrarEmLinhas(texto: string): string[] {
  const linhas = texto.split(/\r?\n/);
  if (linhas.length === 1 && /[,;]/.test(linhas[0])) return linhas[0].split(/[,;]/);
  return linhas;
}

function limparLinha(linha: string): string {
  const semBordas = linha.replace(RUIDO_NO_INICIO, "").replace(RUIDO_NO_FIM, "");
  return semBordas
    .replace(NUMERACAO, "")
    .replace(FORMATACAO_DO_WHATSAPP, "")
    .replace(RUIDO_NO_INICIO, "")
    .replace(RUIDO_NO_FIM, "")
    .replace(/\s+/g, " ")
    .trim();
}

function chaveDeComparacao(nome: string): string {
  return nome
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function lerLista(texto: string): LeituraDaLista {
  const avisos: AvisoDaLista[] = [];
  const vistos = new Set<string>();
  const nomes: string[] = [];
  let descartados = 0;

  for (const linha of quebrarEmLinhas(texto)) {
    let nome = limparLinha(linha);
    if (nome === "") continue;

    const caracteres = Array.from(nome);
    if (caracteres.length > MAX_CARACTERES_DO_NOME) {
      nome = caracteres.slice(0, MAX_CARACTERES_DO_NOME).join("").trimEnd();
      avisos.push({ tipo: "cortado", nome });
    }

    const chave = chaveDeComparacao(nome);
    if (vistos.has(chave)) {
      avisos.push({ tipo: "duplicado", nome });
      continue;
    }
    vistos.add(chave);

    if (nomes.length >= MAX_JOGADORES) {
      descartados++;
      continue;
    }
    nomes.push(nome);
  }

  if (descartados > 0) avisos.push({ tipo: "limite", descartados });

  const jogadores: Player[] = nomes.map((nome, i) => ({ id: `j${i + 1}`, nome }));
  return { jogadores, avisos };
}
