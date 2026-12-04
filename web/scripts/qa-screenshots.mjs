import { chromium } from "playwright-core";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.resolve(__dirname, "../../docs/mockups");
const baseUrl = process.env.BASE_URL ?? "http://localhost:3055";
const chromePath =
  process.env.CHROME_PATH ??
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ executablePath: chromePath, headless: true });

async function openInvitation(page) {
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  const skip = page.getByRole("button", { name: "Xem thiệp ngay" });
  if (await skip.isVisible().catch(() => false)) {
    await skip.click();
  }
  await page.waitForTimeout(600);
  // Cuộn qua toàn trang để IntersectionObserver bật reveal, rồi về đầu.
  await page.evaluate(async () => {
    const previous = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = "auto";
    const step = Math.round(window.innerHeight * 0.7);
    for (let y = 0; y < document.body.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 90));
    }
    window.scrollTo(0, 0);
    document.documentElement.style.scrollBehavior = previous;
    await new Promise((resolve) => setTimeout(resolve, 500));
  });
}

async function shootSections(page, prefix, ids) {
  for (const id of ids) {
    const el = page.locator(`#${id}`);
    if ((await el.count()) > 0) {
      await el.screenshot({ path: path.join(outDir, `${prefix}-${id}.png`) });
    }
  }
}

try {
  const desktop = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  await desktop.goto(baseUrl, { waitUntil: "networkidle" });
  await desktop.screenshot({
    path: path.join(outDir, "desktop-envelope.png"),
    fullPage: false,
  });

  const opening = await browser.newPage({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
  });
  await opening.goto(baseUrl, { waitUntil: "networkidle" });
  await opening.locator(".envelope-stage").click();
  await opening.waitForTimeout(380);
  await opening.screenshot({
    path: path.join(outDir, "desktop-envelope-opening.png"),
    fullPage: false,
  });
  await opening.waitForTimeout(900);
  console.log("envelope overlay after open:", await opening.locator(".envelope-overlay").count());
  await opening.close();

  await openInvitation(desktop);
  await desktop.screenshot({
    path: path.join(outDir, "desktop-full.png"),
    fullPage: true,
  });
  await desktop.screenshot({
    path: path.join(outDir, "desktop-hero.png"),
    fullPage: false,
  });
  await shootSections(desktop, "desktop", ["about", "event", "gallery", "rsvp", "thanks"]);

  await desktop.locator(".ticket").hover({ position: { x: 100, y: 80 } });
  await desktop.waitForTimeout(380);
  const ticketTransform = await desktop
    .locator(".ticket")
    .evaluate((el) => getComputedStyle(el.closest(".tilt")).transform);
  console.log("ticket tilt transform:", ticketTransform);
  await desktop.screenshot({
    path: path.join(outDir, "desktop-event-hover.png"),
    fullPage: false,
  });

  const hover = await browser.newPage({
    viewport: { width: 1440, height: 1400 },
    deviceScaleFactor: 1,
  });
  await openInvitation(hover);
  await hover.locator(".hero__postcard").hover({ position: { x: 120, y: 120 } });
  await hover.waitForTimeout(420);
  const tiltTransform = await hover
    .locator(".hero__postcard")
    .evaluate((el) => getComputedStyle(el.parentElement).transform);
  console.log("hero tilt transform:", tiltTransform);
  await hover.screenshot({
    path: path.join(outDir, "desktop-hero-hover.png"),
    fullPage: false,
  });
  await hover.close();

  const mobile = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  await mobile.goto(baseUrl, { waitUntil: "networkidle" });
  await mobile.screenshot({
    path: path.join(outDir, "mobile-envelope.png"),
    fullPage: false,
  });
  await mobile.locator(".envelope-stage").click();
  await mobile.waitForTimeout(380);
  await mobile.screenshot({
    path: path.join(outDir, "mobile-envelope-opening.png"),
    fullPage: false,
  });
  await mobile.waitForTimeout(900);
  await openInvitation(mobile);
  await mobile.screenshot({
    path: path.join(outDir, "mobile-full.png"),
    fullPage: true,
  });
  await mobile.screenshot({
    path: path.join(outDir, "mobile-hero.png"),
    fullPage: false,
  });
  await shootSections(mobile, "mobile", ["event", "rsvp"]);

  await mobile.locator(".nav-toggle").click();
  await mobile.waitForTimeout(250);
  await mobile.screenshot({
    path: path.join(outDir, "mobile-menu.png"),
    fullPage: false,
  });
  await mobile.locator(".nav-toggle").click();

  const admin = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
  });
  await admin.goto(`${baseUrl}/admin/login`, { waitUntil: "networkidle" });
  await admin.screenshot({ path: path.join(outDir, "admin-login.png") });

  console.log("Screenshots written to", outDir);
} finally {
  await browser.close();
}
