import { describe, expect, it } from "vitest";
import { lerLista } from "./lerLista";

const nomes = (texto: string) => lerLista(texto).jogadores.map((j) => j.nome);

describe("lerLista — RN-01", () => {
  it.each([
    ["1. João", "João"],
    ["2 - Pedro ✅", "Pedro"],
    ["3) *Lucas*", "Lucas"],
    ["04 Rafa", "Rafa"],
    ["5º Zé", "Zé"],
    ["⚽ Bruno", "Bruno"],
    ["• Caio", "Caio"],
    ["João (goleiro)", "João (goleiro)"],
    ["1° Ana", "Ana"],
    ["1: Bia", "Bia"],
    ["_Davi_", "Davi"],
    ["~Edu~", "Edu"],
    ["Fe*li_pe~", "Felipe"],
    ["  Gui    Souza  ", "Gui Souza"],
  ])("linha %j vira %j", (linha, esperado) => {
    expect(nomes(linha)).toEqual([esperado]);
  });

  it.each(["10.", "   ", "11 - ", ""])("linha %j é ignorada", (linha) => {
    expect(nomes(linha)).toEqual([]);
  });

  it("aceita quebra \\r\\n", () => {
    expect(nomes("1. João\r\n2. Pedro\r\n3. Lucas")).toEqual(["João", "Pedro", "Lucas"]);
  });

  it("única linha com vírgulas é quebrada por elas", () => {
    expect(nomes("Ana, Bia, Carla")).toEqual(["Ana", "Bia", "Carla"]);
  });

  it("única linha com ponto e vírgula é quebrada por ele", () => {
    expect(nomes("Ana; Bia; Carla")).toEqual(["Ana", "Bia", "Carla"]);
  });

  it("com várias linhas, vírgula não quebra o nome", () => {
    expect(nomes("Ana, a boa\nBia")).toEqual(["Ana, a boa", "Bia"]);
  });

  it("gera ids por índice", () => {
    expect(lerLista("Ana\nBia\nCarla").jogadores).toEqual([
      { id: "j1", nome: "Ana" },
      { id: "j2", nome: "Bia" },
      { id: "j3", nome: "Carla" },
    ]);
  });

  it("lista de WhatsApp completa", () => {
    const texto = "Lista do jogo:\r\n1. João ✅\r\n2. *Pedro*\r\n3 - Lucas\r\n4.\r\n";
    expect(nomes(texto)).toEqual(["Lista do jogo:", "João", "Pedro", "Lucas"]);
  });
});

describe("lerLista — RN-02 duplicados", () => {
  it("mantém o primeiro e avisa dos seguintes", () => {
    const r = lerLista("João\njoao\nJOÃO  ");
    expect(r.jogadores.map((j) => j.nome)).toEqual(["João"]);
    expect(r.avisos).toEqual([
      { tipo: "duplicado", nome: "joao" },
      { tipo: "duplicado", nome: "JOÃO" },
    ]);
  });

  it("João e João P. não são duplicados", () => {
    expect(nomes("João\nJoão P.")).toEqual(["João", "João P."]);
  });

  it("espaços internos são normalizados na comparação", () => {
    expect(nomes("Ana  Maria\nana maria")).toEqual(["Ana Maria"]);
  });

  it("ids seguem a ordem dos jogadores mantidos", () => {
    const r = lerLista("Ana\nana\nBia");
    expect(r.jogadores.map((j) => j.id)).toEqual(["j1", "j2"]);
  });
});

describe("lerLista — RN-03 limites", () => {
  it("nome de 40 caracteres passa sem aviso", () => {
    const nome = "a".repeat(40);
    const r = lerLista(nome);
    expect(r.jogadores[0].nome).toBe(nome);
    expect(r.avisos).toEqual([]);
  });

  it("nome de 41 caracteres é cortado em 40 com aviso", () => {
    const r = lerLista("a".repeat(41));
    expect(r.jogadores[0].nome).toBe("a".repeat(40));
    expect(r.avisos).toEqual([{ tipo: "cortado", nome: "a".repeat(40) }]);
  });

  it("100 jogadores passam sem aviso", () => {
    const texto = Array.from({ length: 100 }, (_, i) => `Jogador ${i + 1}`).join("\n");
    const r = lerLista(texto);
    expect(r.jogadores).toHaveLength(100);
    expect(r.avisos).toEqual([]);
  });

  it("101 jogadores: o excedente é descartado com aviso", () => {
    const texto = Array.from({ length: 101 }, (_, i) => `Jogador ${i + 1}`).join("\n");
    const r = lerLista(texto);
    expect(r.jogadores).toHaveLength(100);
    expect(r.jogadores[99].nome).toBe("Jogador 100");
    expect(r.avisos).toEqual([{ tipo: "limite", descartados: 1 }]);
  });
});
