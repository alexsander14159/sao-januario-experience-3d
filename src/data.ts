export type Point = [number, number, number];
// Dados fictícios de inventário e preço; eye representa a posição da câmera 3D.
export const sectors: {
  name: string;
  price: number;
  left: number;
  eye: Point;
}[] = [
  { name: "Arquibancada", price: 60, left: 482, eye: [0, 10.6, -55] },
  { name: "Curva", price: 50, left: 128, eye: [-94, 10, 0] },
  { name: "Social", price: 120, left: 74, eye: [-28, 8, 51] },
  { name: "Camarotes", price: 300, left: 6, eye: [3, 11, 56] },
  { name: "VIP", price: 180, left: 32, eye: [33, 5, 47] },
];
export const source =
  "https://app.globoesporte.globo.com/futebol/times/vasco/sao-januario-90-anos/";
// Cada ponto histórico vincula conteúdo de referência a uma coordenada da maquete.
export const historyPoints: { name: string; eye: Point; body: string }[] = [
  {
    name: "A curva",
    eye: [-95, 13, 0],
    body: "A arquibancada em curva ficou pronta depois da inauguração de 1927. Em 31 de março de 1928, o estádio já podia receber partidas à noite.",
  },
  {
    name: "Fachada histórica",
    eye: [0, 16, 64],
    body: "Os 274 metros da fachada principal trazem elementos do estilo neocolonial, com referências à arquitetura luso-brasileira.",
  },
  {
    name: "O campo",
    eye: [40, 1, 0],
    body: "Em 21 de abril de 1927, Vasco e Santos fizeram a partida inaugural. A mobilização dos torcedores ajudou a financiar a compra do terreno e a construção do estádio.",
  },
];
// Partida e data demonstrativas, não correspondem a uma venda oficial.
export const match = "Vasco x Botafogo";
export const date = "18 JUL 2027 • 16h00";
