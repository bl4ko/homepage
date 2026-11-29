import { test, expect } from "@playwright/test";

test("Footer is on the index page", async ({ page }) => {
  await page.goto("/");

  const currentYear = new Date().getFullYear();

  const footer = await page.textContent("footer");
  await expect(footer).toContain(
    `${currentYear} bl4ko, Gašper Oblak. All rights reserved.`,
  );
});
