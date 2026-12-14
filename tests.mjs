import { chromium } from "playwright";
import { createServer } from "vite";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
await mkdir("docs", { recursive: true });
const server = await createServer({ server: { port: 5193 } });
await server.listen();
const browser = await chromium.launch({
  args: ["--enable-unsafe-swiftshader"],
});
const url = server.resolvedUrls.local[0];
const video = process.env.DEMO;
const viewport = { width: 1366, height: 850 };
const page = await browser.newPage({
  viewport,
  ...(video
    ? { recordVideo: { dir: "node_modules/video", size: viewport } }
    : {}),
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const wait = (ms) => page.waitForTimeout(video ? ms : Math.min(ms, 1800));
const shot = async (name) => {
  await wait(2600);
  await page.screenshot({ path: "docs/" + name + ".jpg", quality: 92 });
};
const click = async (name) => {
  console.log(name);
  await page
    .getByRole("button", { name, exact: true })
    .click({ timeout: 8000 });
};
try {
  await page.goto(url);
  await page.locator(".pin").first().waitFor();
  assert.equal(await page.locator(".pin").count(), 5);
  await shot("estadio");
  await click("Exploração livre");
  await page.mouse.move(650, 400);
  await page.mouse.down();
  await page.mouse.move(880, 430, { steps: 14 });
  await page.mouse.up();
  await wait(1000);
  await click("Exploração livre");
  await wait(1700);
  await click("Noite");
  await shot("noite");
  await click("Arquibancada");
  await page.getByLabel("Fileira", { exact: true }).selectOption("4");
  await page.getByLabel("Lugar", { exact: true }).selectOption("3");
  await page.getByText("Fileira 4 · Lugar 3", { exact: true }).first().waitFor();
  await shot("visao");
  await click("Comparar");
  await shot("comparar");
  await page.getByLabel("Setor 2").selectOption("1");
  await wait(2200);
  await click("Dia");
  await wait(1600);
  await click("História");
  await wait(1700);
  await click("Fachada histórica");
  await page.getByText(/274 metros/).waitFor();
  await wait(2200);
  await click("Fechar");
  await click("Estádio");
  await click("Ingressos");
  await wait(1300);
  await page.getByRole("button", { name: /VIP.*disponíveis/ }).click();
  await wait(2400);
  await click("Escolher ingresso");
  assert.ok(await page.getByLabel("Diminuir quantidade").isDisabled());
  await wait(900);
  await click("Aumentar quantidade");
  await wait(1000);
  await click("Simular compra • R$ 360");
  await page.getByText(/Sem validade/).waitFor();
  await shot("ingresso");
  await click("Fechar");
  await click("Voltar");
  await wait(2400);
  if (video) {
    await page.close();
    await page.video().saveAs("node_modules/demo.webm");
  } else {
    await page.setViewportSize({ width: 390, height: 844 });
    await shot("mobile");
    await click("Social");
    await click("Voltar");
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.reload();
    await page.getByText(/3D indisponível/).waitFor();
    await click("Curva →");
    await page.getByLabel("Fileira", { exact: true }).selectOption("2");
    await page.getByLabel("Lugar", { exact: true }).selectOption("2");
    await click("Escolher ingresso");
    await page.getByText("Fileira 2 · Lugar 2 • posição visual").waitFor();
    await click("Simular compra • R$ 50");
    await page.getByText(/Sem validade/).waitFor();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  await server.close();
}
