import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

for (const width of [320, 390, 820, 1440]) {
  test(`sample review and CSV stay local at ${width}px`, async ({ page }) => {
    const calls: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("8787") || request.method() === "POST") calls.push(request.url());
    });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    await page.getByText("Try an example").click();
    if (width < 800) await page.getByRole("button", { name: "Original invoice" }).click();
    await expect(page.getByText("Office furniture")).toBeVisible();
    expect(await page.evaluate(() => document.body.scrollWidth)).toBe(width);
    if (width < 800) await page.getByRole("button", { name: "Review fields" }).click();
    const vendor = page.getByRole("textbox", { name: "Vendor" });
    await vendor.fill("Example, Inc.");
    await page.getByRole("button", { name: "Approve example" }).click();
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download example CSV" }).click();
    const csv = await readFile(await (await download).path(), "utf8");
    expect(csv).toContain('"Example, Inc."');
    expect(csv).toContain('"APPROVED"');
    await page.getByRole("button", { name: "Reset example" }).click();
    await expect(vendor).toHaveValue("Northstar Supply");
    await page.getByText("What does it cost?").click();
    await expect(page.getByText(/no paid plan/)).toBeVisible();
    expect(calls).toEqual([]);
  });
}

test("a single callback exchange opens the workspace", async ({ page }) => {
  let exchanges = 0;
  await page.addInitScript(() => sessionStorage.setItem("docuflow.auth.pkce", JSON.stringify({state: "abc", verifier: "test"})));
  await page.route("https://login.example.test/oauth2/token", async (route) => {
    exchanges++;
    await route.fulfill({ json: { access_token: "test", expires_in: 3600, id_token: "a.e30.b" } });
  });
  await page.route("http://127.0.0.1:8787/jobs", (route) => route.fulfill({json: {jobs: []}}));
  await page.goto("/auth/callback?code=test&state=abc");
  await expect(page.getByText("No invoices yet")).toBeVisible();
  expect(exchanges).toBe(1);
});
