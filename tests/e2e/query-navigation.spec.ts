import { expect, test } from "./support/coverage";

const first = "11111111-1111-4111-8111-111111111111";
const second = "22222222-2222-4222-8222-222222222222";
const names: Record<string, string> = { [first]: "Advisor Alpha", [second]: "Advisor Bravo" };

test("a navigation that only changes the query shows the new advisor without reloading", async ({ page }) => {
  await page.route("http://localhost:3200/api/v1/**", async (route) => {
    const { pathname } = new URL(route.request().url());
    const id = pathname.replace("/api/v1/advisors/", "");
    if (!(id in names)) {
      await route.fulfill({ status: 404, contentType: "application/json", body: JSON.stringify({ statusCode: 404, message: "Not found" }) });
      return;
    }
    const data = { id, displayName: names[id], headline: "", bio: null, image: null, avatarKey: null, skills: [], publishedServiceCount: 0 };
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ statusCode: 200, message: "OK", data }) });
  });

  await page.goto(`/advisors/sarah-jenskins?advisorId=${first}`);
  await expect(page.getByText(names[first]!).first()).toBeVisible();
  await page.evaluate(() => Object.assign(window, { notReloaded: true }));

  // `router.push` is what a <Link> calls; no screen links one advisor to another.
  await page.evaluate((href) => {
    (window as unknown as { next: { router: { push: (to: string) => void } } }).next.router.push(href);
  }, `/advisors/sarah-jenskins?advisorId=${second}`);

  await expect(page.getByText(names[second]!).first()).toBeVisible();
  expect(await page.evaluate(() => (window as unknown as { notReloaded?: boolean }).notReloaded)).toBe(true);
});
