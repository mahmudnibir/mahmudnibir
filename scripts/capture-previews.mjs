import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";

const projects = [
  { name: "spoonbot-ai", url: "https://spoonai.netlify.app" },
  { name: "cognify", url: "https://mahmudnibir.github.io/Cognify/" },
  { name: "2048", url: "https://mahmudnibir.github.io/2048/" },
  { name: "codeverse-academy", url: "https://www.codeverseacademy.com" },
  { name: "shobuj-shefa", url: "https://shobujshefa.vercel.app" },
  { name: "pair-up-hstu", url: "https://pairuphstu.vercel.app" },
  { name: "emberfall", url: "https://emberfal.vercel.app" },
  { name: "jump-with-dino", url: "https://jumpwithdino.vercel.app" },
  { name: "interior-world", url: "https://inteworld.vercel.app" },
  { name: "probable-mark-predictor", url: "https://probable-mark-predictor.vercel.app" },
  { name: "imagediet", url: "https://imgdiet.vercel.app" },
  { name: "timediff", url: "https://timediffcal.vercel.app" },
  { name: "yahtzee", url: "https://mahmudnibir.github.io/Yahtzee/" },
  { name: "convert-currency", url: "https://mahmudnibir.github.io/ConvertCurrency/" },
];

const outputDir = path.join("assets", "previews");
await fs.mkdir(outputDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 900 },
  deviceScaleFactor: 1,
});

let readme = await fs.readFile("README.md", "utf8");
let succeeded = 0;

for (const project of projects) {
  const imagePath = path.join(outputDir, `${project.name}.png`);
  try {
    console.log(`Capturing ${project.name}: ${project.url}`);
    const response = await page.goto(project.url, {
      waitUntil: "domcontentloaded",
      timeout: 45000,
    });

    if (!response || response.status() >= 400) {
      throw new Error(`HTTP status: ${response?.status() ?? "no response"}`);
    }

    await page.waitForTimeout(2500);
    await page.screenshot({ path: imagePath, type: "png" });

    const escapedUrl = project.url.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const oldImage = new RegExp(
      `https://s0\\.wp\\.com/mshots/v1/${encodeURIComponent(project.url).replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\?w=1200&h=700`,
      "g",
    );
    if (oldImage.test(readme)) {
      readme = readme.replace(oldImage, `assets/previews/${project.name}.png`);
    } else {
      console.warn(`No matching MShots reference found in README for ${project.name}`);
    }

    succeeded += 1;
    console.log(`Saved ${imagePath}`);
  } catch (error) {
    console.error(`Failed ${project.name}: ${error.message}`);
    await fs.rm(imagePath, { force: true });
  }
}

await browser.close();
await fs.writeFile("README.md", readme);

console.log(`Finished: ${succeeded}/${projects.length} screenshots captured.`);
if (succeeded === 0) {
  process.exitCode = 1;
}
