import { test, expect } from "@playwright/test";
import { projects, contributions } from "../src/constants";

test("Test index page", async ({ page }) => {
  await page.goto("/");
  await page.waitForURL("/");
  await page.goto("/projects");
  await page.getByRole("link", { name: "Home" }).first().click();
  await page.waitForSelector("canvas");
  const canvasElement = await page.$("canvas");
  expect(canvasElement).toBeTruthy();
  await expect(
    page.getByRole("heading", { name: "Gašper Oblak" }),
  ).toContainText("Gašper Oblak");
  await expect(page.getByRole("heading", { name: "About" })).toContainText(
    "About",
  );
});

test("Test projects page displays all projects, has canvas and has footer", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Projects" }).click();
  await page.getByRole("heading", { name: "Projects" });
  await page.waitForSelector(".playwright-card");
  const projectCards = await page.$$(".playwright-card");
  await expect(projectCards.length).toBe(
    projects.length + contributions.length,
  );
  await expect(page.getByText("All rights reserved.")).toBeVisible();
});

test("Code link redirects to github", async ({ page }) => {
  await page.goto("/");
  const githubLinkLocator = await page.getByRole("link", { name: "Code" });
  const popupPromise = page.waitForEvent("popup");
  await githubLinkLocator.click();
  const newPage = await popupPromise;
  await expect(newPage).toHaveURL("https://github.com/bl4ko/homepage");
});

test("Test experience page", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Experience" }).click();
  const linkLocator = await page.getByRole("link", { name: "@SRC D.O.O" }).first();
  const popupPromise = page.waitForEvent("popup");
  await linkLocator.click();
  const newPage = await popupPromise;
  await expect(newPage).toHaveURL("https://www.src.si/");
});

test("Test theme toggle button", async ({ page }) => {
  await page.goto("/");

  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByLabel("Toggle theme").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});
