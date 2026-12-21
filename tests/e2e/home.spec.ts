import { expect, test } from "@playwright/test";

test("home mostra o título do Escalaí", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Escalaí/);
  await expect(page.getByRole("heading", { name: "Olá, Escalaí" })).toBeVisible();
});
