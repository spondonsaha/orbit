import { expect, test } from "@playwright/test";

test("books an appointment and shows a reference code", async ({ page }) => {
  await page.goto("/appointment?project=rupkotha&interest=flats");

  await page.getByLabel("Your name").fill("Test Visitor");
  await page.getByLabel("Phone number").fill("01712345678");
  await page.getByLabel("Select a project").selectOption({ label: "Rupkotha" });
  await page.getByLabel("Flats", { exact: true }).check();

  const date = await page.locator("#preferredDate").inputValue();
  await page.locator("#preferredTime").selectOption({ index: 1 });

  await page.getByRole("button", { name: /Request appointment/i }).click();

  await expect(page.getByText(/Thank you, Test Visitor/i)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText(/OC-\d{4}-\d{6}/)).toBeVisible();
  await expect(page.getByText(`Flats`)).toBeVisible();
  expect(date).toBeTruthy();
});
