import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

test("the public Mail pages work without signing in or running scripts", async ({
  page,
}) => {
  const response = await page.goto("/olympus-mail");
  expect(response?.headers()["content-security-policy"]).toContain(
    "default-src 'none'",
  );
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Ask your agent about your mail.",
  );
  await expect(page.locator("nav a[aria-current=page]")).toHaveText("Overview");
  await page.getByRole("link", { name: "Privacy policy" }).click();
  await expect(page).toHaveURL(/\/olympus-mail\/privacy$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "How your mail is used",
  );
  await page
    .getByRole("navigation")
    .getByText("Terms", { exact: true })
    .click();
  await expect(page).toHaveURL(/\/olympus-mail\/terms$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Using Olympus Mail",
  );
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Overview" })
    .click();
  await expect(page).toHaveURL(/\/olympus-mail$/);
});
