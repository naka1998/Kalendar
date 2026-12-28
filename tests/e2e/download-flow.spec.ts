import { test, expect } from "./fixtures/global-setup";

test.describe("Download Flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("export button opens dropdown menu", async ({ page }) => {
    await page.getByRole("button", { name: "保存", exact: true }).click();
    const menu = page.locator(".glass-panel");
    await expect(menu.getByRole("button")).toHaveText(["印刷用（PDF）", "途中保存（HTML）"]);
  });

  test("HTML export triggers download", async ({ page }) => {
    await page.getByRole("button", { name: "保存", exact: true }).click();

    const downloadPromise = page.waitForEvent("download");
    // Click the button containing "HTML" label but not the sidebar "HTMLから読込"
    const dropdown = page.locator(".glass-panel");
    await dropdown.locator("text=HTML").first().click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toBe("calendar.html");
  });

  test("auto-save indicator appears after setting change", async ({ page }) => {
    // Wait for basic settings to be visible
    await page.getByRole("button", { name: "基本設定", exact: true }).click();
    // Change orientation to trigger auto-save
    const landscapeButton = page.getByRole("button", { name: "横", exact: true });
    await landscapeButton.click();
    // Wait for debounce (1.5s) + margin
    await page.waitForTimeout(3000);
    await expect(page.getByText(/自動保存済み/)).toBeVisible({ timeout: 5000 });
  });
});
