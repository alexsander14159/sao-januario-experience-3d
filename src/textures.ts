import * as T from "three";
// Transforma desenhos Canvas 2D em texturas Three.js, sem baixar imagens.
export function paint(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D) => void,
) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const t = new T.CanvasTexture(canvas);
  t.colorSpace = T.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
// Gera faixas de grama, variações de cor e marcações do campo em escala.
export function grass() {
  return paint(2400, 1600, (c) => {
    c.scale(20, 20);
    c.translate(60, 40);
    for (let i = -10; i < 10; i++) {
      c.fillStyle = i % 2 ? "#559536" : "#48882f";
      c.fillRect(i * 6, -40, 6, 80);
    }
    for (let i = 0; i < 190000; i++) {
      c.fillStyle = i % 2 ? "#12250018" : "#eaffca18";
      c.fillRect(Math.random() * 120 - 60, Math.random() * 80 - 40, 0.14, 0.14);
    }
    c.strokeStyle = "#fff";
    c.lineWidth = 0.17;
    c.strokeRect(-52.5, -34, 105, 68);
    c.strokeRect(0, -34, 0, 68);
    function arc(x: number, y: number, r: number, a = 0, b = 6.29) {
      c.beginPath();
      c.arc(x, y, r, a, b);
      c.stroke();
    }
    arc(0, 0, 9.15);
    arc(0, 0, 0.16);
    for (let j = 0; j < 2; j++) {
      c.scale(-1, 1);
      c.strokeRect(36, -20.16, 16.5, 40.32);
      c.strokeRect(47, -9.16, 5.5, 18.32);
      arc(41.5, 0, 0.15);
      arc(41.5, 0, 9.15, 2.22, 4.065);
      arc(52.5, 34, 1, 3.14, 4.71);
      arc(52.5, -34, 1, 1.57, 3.14);
    }
  });
}
// Produz placas e letreiros reutilizáveis na geometria do estádio.
export function sign(label: string, bg = "#101114", fg = "#ffffff") {
  return paint(1024, 128, (c) => {
    c.fillStyle = bg;
    c.fillRect(0, 0, 1024, 128);
    c.fillStyle = fg;
    c.font = "bold 104px Arial";
    c.textAlign = "center";
    c.fillText(label, 512, 102, 980);
  });
}
