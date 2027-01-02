import { test, expect } from "@playwright/test";

test("Test index page theme toggle button", async ({ page }) => {
  await page.goto("/");
  const toggleThemeLocator = await page.getByLabel("Toggle theme");
  await toggleThemeLocator.click();

  const htmlLocator = await page.locator("html");
  await expect(htmlLocator).toHaveAttribute("data-theme");
  await expect(htmlLocator).toHaveAttribute("data-theme", "light");
});

test("Test index footer", async ({ page }) => {
  await page.goto("/");
  const copyrightLocator = await page.getByText(
    `bl4ko, Gašper Oblak. All rights reserved.`,
  );
  await expect(copyrightLocator).toBeVisible();
});

test("Ensure there is profile picture displayed", async ({ page }) => {
  await page.goto("/");
  await expect(
    await page.getByRole("img", { name: "Gašper Oblak" }),
  ).toBeVisible();
});

test("Ensure that the index page contains all headings", async ({ page }) => {
  await page.goto("/");
  await expect(
    await page.getByRole("heading", { name: "About" }),
  ).toBeVisible();
  await expect(await page.getByRole("heading", { name: "Bio" })).toBeVisible();
  await expect(
    await page.getByRole("heading", { name: "Services" }),
  ).toBeVisible();
  await expect(
    await page.getByRole("heading", { name: "Contact" }),
  ).toBeVisible();
});

test("Loads earth model and switches routes without runtime errors", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));

  await page.goto("/");
  await expect(page.locator("canvas")).toHaveCount(2);
  await expect(page.locator("canvas").nth(1)).toHaveCSS("opacity", "1");

  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.getByRole("link", { name: "Projects" }).click();
  await expect(page).toHaveURL("/projects");
  await expect(page.locator(".playwright-card").first()).toBeVisible();

  await page.getByRole("link", { name: "Experience" }).click();
  await expect(page).toHaveURL("/experience");
  await expect(page.getByRole("link", { name: "@SRC D.O.O" }).first()).toBeVisible();

  await page.getByRole("link", { name: "Home" }).first().click();
  await expect(page).toHaveURL("/");
  await expect(page.locator("canvas").nth(1)).toHaveCSS("opacity", "1");

  expect(pageErrors).toEqual([]);
});
