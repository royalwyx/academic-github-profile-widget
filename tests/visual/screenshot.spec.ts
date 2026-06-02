import { expect, test } from "@playwright/test";

test("captures the demo screenshot for the README", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Academic GitHub Profile Widget" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Generate SVG" })).toBeVisible();
  await page.screenshot({ path: "docs/screenshot.png", fullPage: true });
});
