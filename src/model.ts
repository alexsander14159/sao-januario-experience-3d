import * as T from "three";
import { grass, sign, paint } from "./textures";
const white = "#f6f3eb",
  ink = "#191c22",
  red = "#cf102b",
  stone = "#bbb9ad",
  cream = "#f2dfbd",
  glass = "#324757";
export const lights = [
  [-83, -47],
  [-83, 47],
  [57, -62],
  [57, 62],
];
export function stadium() {
  const group = new T.Group(),
    cube = new T.BoxGeometry(),
    mat = new T.MeshLambertMaterial();
  const batches = new Map<number, [T.Matrix4, string][]>();
  const temp = new T.Object3D();
  // Cada lote corresponde a um setor clicável. O restante da arquitetura usa o lote -1.
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    a = 0,
    id = -1,
    roll = 0,
  ) {
    temp.position.set(x, y, z);
    temp.scale.set(w, h, d);
    temp.rotation.set(0, a, roll, "YXZ");
    temp.updateMatrix();
    if (!batches.has(id)) batches.set(id, []);
    batches.get(id)!.push([temp.matrix.clone(), color]);
  }
  function panel(
    map: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    a = 0,
    flat = false,
  ) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshLambertMaterial({ map, side: T.FrontSide }),
    );
    m.position.set(x, y, z);
    m.rotation.set(flat ? -Math.PI / 2 : 0, a, 0);
    group.add(m);
  }
  panel(grass(), 0, 0.04, 0, 120, 80, 0, true);
  box(1, -1.55, 0, 126, 3, 84, "#476736");
  box(0, -2, 0, 127, 2.5, 86, ink);
  for (let i = 0; i < 22; i++) {
    const x = -40 - i * 2;
    box(x, -1.5, 0, 2.1, 3, 2 * Math.sqrt(44 ** 2 - (i * 2) ** 2), "#73776e");
  }
  // Ferradura interrompida na extremidade da capela. Fileiras tangentes à curva.
  const letters = paint(450, 100, (c) => {
    c.fillStyle = "white";
    c.font = "900 103px Arial";
    c.textAlign = "center";
    c.fillText("V A S C O", 225, 87, 440);
  })
    .image.getContext("2d")!
    .getImageData(0, 0, 450, 100).data;
  for (let side = 0; side < 3; side++) {
    const curved = side === 2,
      social = side === 1,
      N = curved ? 48 : 20;
    for (let j = 0; j < N; j++) {
      const a = curved ? (-Math.PI * (j + 0.5)) / N : social ? 0 : Math.PI,
        s = Math.sin(a),
        c = Math.cos(a);
      const X = curved ? -40 : -40 + (j + 0.5) * 5;
      const id = curved ? 1 : social ? (X < -10 ? 2 : X < 17 ? 3 : 4) : 0;
      const rows = social ? 22 : 29;
      for (let r = 0; r < rows; r++) {
        const R = 41 + r * 0.83,
          Y = 1 + r * 0.447,
          W = curved ? (Math.PI * R) / N : 5;
        const x = X + s * R,
          z = c * R;
        box(
          x,
          (Y - 3) / 2,
          z,
          W + 0.06,
          Y + 3,
          0.88,
          r % 2 ? "#999994" : "#aaa99f",
          a,
          id,
        );
        const aisle = j % 3 === 0;
        const tunnel = j % 5 === 2 && r >= 6 && r < 11;
        if (tunnel) {
          box(x, Y + 0.12, z, W - 0.2, 0.3, 0.86, ink, a, id);
          continue;
        }
        for (let k = 0; k < Math.floor(W / 0.55); k++) {
          if (aisle && k < 2) continue;
          const off = (k + 0.5) * 0.55 - W / 2,
            xx = x + c * off;
          const letter =
            side === 0 &&
            Math.abs(xx - 9) < 43 &&
            r >= 4 &&
            r < 25 &&
            letters[
              (Math.floor((24 - r) * 4.7) * 450 +
                Math.floor((xx + 34) * 5.22)) *
                4 +
                3
            ] > 90;
          const color =
            letter ||
            r === 0 ||
            r === rows - 1 ||
            (curved && Math.abs(((j + r * 0.32) % 16) - 8) < 1.7)
              ? white
              : k % 2
                ? ink
                : "#292d33";
          box(xx, Y + 0.24, z - s * off, 0.49, 0.46, 0.52, color, a, id);
        }
        if (aisle)
          box(
            x + c * (0.54 - W / 2),
            Y + 0.03,
            z - s * (0.54 - W / 2),
            0.92,
            0.08,
            0.77,
            "#dfbc65",
            a,
            id,
          );
      }
      const R = 41 + rows * 0.83,
        H = 1 + rows * 0.447;
      box(
        X + s * R,
        (H - 1) / 2,
        c * R,
        curved ? R * 0.066 : 5,
        H + 5,
        0.7,
        white,
        a,
        id,
      );
      box(
        X + s * R,
        H + 1.3,
        c * R,
        curved ? R * 0.066 : 5,
        0.86,
        0.85,
        ink,
        a,
        id,
      );
      if (!social) {
        box(X + s * (R + 0.62), 5, c * (R + 0.62), 0.52, 16, 0.85, stone, a);
        for (const h of [1, 10, 13])
          box(
            X + s * (R + 0.38),
            h,
            c * (R + 0.38),
            curved ? R * 0.067 : 5,
            0.38,
            0.52,
            stone,
            a,
          );
        if (j % 4 === 2)
          box(X + s * (R + 0.7), 1, c * (R + 0.7), 3, 7, 0.56, ink, a);
      }
      if (j % 3 === 0 && !social) {
        const x = X + s * R,
          z = c * R;
        box(x, H + 3, z, 0.1, 6, 0.1, white);
        for (let f = 0; f < 3; f++)
          box(
            x + 1.6,
            H + 5 - f * 0.65,
            z,
            3.2,
            0.65,
            0.1,
            f === 1 ? white : ink,
          );
        box(x + 1.6, H + 4.35, z + 0.07, 0.47, 0.59, 0.06, red);
      }
    }
  }
  const ad = sign("✠   VASCO DA GAMA   ✠"),
    ad2 = sign("SÃO JANUÁRIO", red);
  for (const i of [-1, 1]) {
    for (let j = -5; j <= 5; j++)
      panel(
        j % 3 ? ad : ad2,
        j * 10,
        0.72,
        i * 38,
        9.95,
        1.32,
        i === 1 ? Math.PI : 0,
      );
    for (let j = -3; j <= 3; j++)
      panel(
        j % 3 ? ad : ad2,
        i * 58,
        0.72,
        j * 10,
        9.95,
        1.32,
        (-i * Math.PI) / 2,
      );
    for (const k of [-1, 1]) {
      box(i * 52.5, 1.25, k * 3.66, 0.15, 2.5, 0.15, white);
      box(i * 52.5, 0.8, k * 34, 0.07, 1.6, 0.07, white);
      box(i * 52.5, 1.5, k * 34, 0.5, 0.33, 0.1, red);
    }
    box(i * 52.5, 2.48, 0, 0.15, 0.15, 7.5, white);
    for (let j = -18; j <= 18; j++) {
      box(i * 54, 1.2, j * 0.2, 0.025, 2.45, 0.025, white);
      box(i * 53.25, 2.45, j * 0.2, 1.5, 0.025, 0.025, white);
    }
    for (let j = 0; j <= 12; j++)
      box(i * 54, j * 0.2, 0, 0.025, 0.025, 7.35, white);
    box(i * 12, 1.05, 39, 13, 2, 0.25, glass);
    box(i * 12, 2.1, 38.3, 13, 0.22, 1.8, ink);
    for (let j = -7; j <= 7; j++)
      box(i * 12 + j * 0.8, 0.6, 38.5, 0.68, 1, 0.65, red);
  }
  // As duas faces das placas têm texto próprio para leitura da arquibancada.
  for (const i of [-1, 1]) {
    for (let j = -5; j <= 5; j++)
      panel(
        j % 3 ? ad : ad2,
        j * 10,
        0.72,
        i * 38.02,
        9.95,
        1.32,
        i === 1 ? 0 : Math.PI,
      );
    for (let j = -3; j <= 3; j++)
      panel(
        j % 3 ? ad : ad2,
        i * 58.02,
        0.72,
        j * 10,
        9.95,
        1.32,
        (i * Math.PI) / 2,
      );
  }
  // Fachada com arcadas, cornijas e frontões escalonados
  box(8, 4.8, 61, 108, 15, 5, cream);
  for (let n = -10; n <= 10; n++) {
    const x = 8 + n * 5,
      p = n % 5 === 0;
    box(x - 2.4, 5, 63.8, 0.65, 16, 1, white);
    box(x, 3, 64, 3.35, 6, 0.4, ink);
    for (let j = 0; j < 15; j++) {
      const a = (Math.PI * j) / 14;
      box(
        x + 1.86 * Math.cos(a),
        6 + 1.86 * Math.sin(a),
        64.35,
        0.48,
        0.51,
        0.55,
        white,
        0,
        -1,
        a,
      );
      box(
        x + 1.5 * Math.cos(a),
        6 + 0.78 * Math.sin(a),
        64,
        0.4,
        1.56 * Math.sin(a) + 0.01,
        0.4,
        ink,
      );
    }
    for (let j = -1; j <= 1; j++)
      box(x + j * 1.1, 10.3, 63.6, 0.78, 2.32, 0.4, glass);
    if (p) {
      box(x, 13, 63.5, 7, 3, 2, cream);
      for (let j = 0; j < 6; j++)
        box(
          x,
          14 + j * 0.46,
          63.5,
          8 - j * 1.1,
          0.5,
          2.4,
          j % 2 ? cream : white,
        );
      box(x, 14.7, 64.8, 2, 0.75, 0.2, red);
      box(x, 14.7, 64.8, 0.75, 2, 0.2, red);
    }
  }
  for (const y of [0, 8.4, 12.4]) box(8, y, 64, 109, 0.48, 1.1, white);
  panel(sign("C. R. VASCO DA GAMA", cream, ink), 8, 10.4, 64.5, 20, 2.9);
  box(7, 14, 54, 105, 0.6, 19, white, 0, 2);
  for (let j = -8; j <= 8; j++) {
    box(7 + j * 6, 13.1, 54, 0.25, 1.4, 19, ink);
    box(7 + j * 6, 14.38, 54, 0.19, 0.22, 19, stone);
  }
  box(3, 10.3, 58, 27, 4, 3, glass, 0, 3);
  for (let j = -4; j <= 4; j++) box(3 + j * 3, 10, 56.4, 0.2, 4, 0.22, white);
  box(3, 8.8, 56, 28, 0.38, 4, white, 0, 3);
  box(3, 2, 41, 5, 4, 4, ink);
  panel(sign("SÃO JANUÁRIO"), 6, 13.65, 44.34, 26, 1.88, Math.PI);
  // Capela, torre sineira e placar
  box(65, -0.5, 0, 14, 5, 84, stone);
  for (let i = -6; i <= 6; i++) box(72, 0.2, i * 6, 0.35, 5.2, 5.6, cream);
  box(67, 6, 15, 10, 8, 13, white);
  for (const i of [-1, 1])
    box(
      67,
      10.9,
      15 + i * 3.4,
      8,
      0.5,
      11,
      "#b55837",
      Math.PI / 2,
      -1,
      i * 0.32,
    );
  box(63, 10, 24, 5, 15, 5, cream);
  box(63, 18, 24, 5.6, 1, 5.6, "#ad5335");
  box(63, 20, 24, 0.25, 4, 0.25, white);
  box(63, 20.6, 24, 0.3, 0.22, 2, white);
  box(60.4, 15, 24, 0.3, 3, 2, ink);
  box(61.9, 5, 15, 0.3, 5, 3, ink);
  box(65, 8, -14, 2, 11, 23, ink);
  panel(sign("VASCO   0 × 0   BFR"), 63.9, 9, -14, 22, 5, -Math.PI / 2);
  for (const [x, z] of lights) {
    const a = Math.atan2(-x, -z);
    for (const i of [-1, 1]) {
      box(x + i, 18, z, 0.4, 40, 0.42, stone);
      for (let j = 0; j < 10; j++)
        box(x, 2 + j * 3.6, z, 0.16, 4, 0.18, white, 0, -1, i * 0.5);
    }
    box(x, 38, z, 12, 5.6, 0.7, ink, a);
    for (let u = -5; u <= 5; u++)
      box(
        x + u * Math.cos(a) - 0.4 * Math.sin(a),
        38,
        z - u * Math.sin(a) - 0.4 * Math.cos(a),
        0.15,
        5.6,
        0.16,
        stone,
        a,
      );
    for (let v = -2; v <= 2; v++)
      box(
        x - 0.45 * Math.sin(a),
        38 + v,
        z - 0.45 * Math.cos(a),
        12,
        0.1,
        0.12,
        stone,
        a,
      );
    for (let j = -5; j <= 5; j++)
      for (let k = -2; k <= 2; k++)
        box(
          x + j * Math.cos(a) + 0.5 * Math.sin(a),
          38 + k,
          z - j * Math.sin(a) + 0.5 * Math.cos(a),
          0.85,
          0.84,
          0.44,
          white,
          a,
        );
  }
  for (const [sector, items] of batches) {
    const mesh = new T.InstancedMesh(cube, mat, items.length);
    items.forEach(([matrix, color], i) => {
      mesh.setMatrixAt(i, matrix);
      mesh.setColorAt(i, new T.Color(color));
    });
    mesh.userData.sector = sector;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }
  return group;
}

