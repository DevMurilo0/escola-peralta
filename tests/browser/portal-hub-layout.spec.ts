import { expect, test } from "@playwright/test";

for (const viewport of [
  { width: 1366, height: 768 },
  { width: 918, height: 691 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
]) {
  test(`portal escolar cabe na tela ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto("/portal-escola");
    await expect(page.getByRole("heading", { name: "Portal Escolar." })).toBeVisible();
    await page.evaluate(async () => { await document.fonts.ready; });

    const teacher = page.getByRole("link", { name: /Entrar como professor/i });
    const student = page.getByRole("link", { name: /Entrar como aluno ou responsável/i });
    await expect(teacher).toHaveAttribute("href", "/portal/login");
    await expect(student).toHaveAttribute("href", "/portal/aluno");
    await expect(page.getByRole("link", { name: "Voltar ao site" })).toHaveAttribute("href", "/");

    for (const card of [teacher, student]) {
      const bounds = await card.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.y).toBeGreaterThanOrEqual(0);
      expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(viewport.height + 1);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(viewport.width + 1);
    }

    const dimensions = await page.evaluate(() => ({
      height: document.documentElement.scrollHeight,
      width: document.documentElement.scrollWidth,
    }));
    expect(dimensions.height).toBeLessThanOrEqual(viewport.height + 1);
    expect(dimensions.width).toBeLessThanOrEqual(viewport.width + 1);
  });
}
