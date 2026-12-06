import { readdir, readFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATE_ROOT = path.join(ROOT, "data", "templates");
const PUBLIC_ROOT = path.join(ROOT, "public");
const shapeNames = new Set([
  "rounded-rect",
  "circle",
  "arch",
  "oval",
  "heart",
  "diamond",
  "star",
]);

function formatNumber(value) {
  return Number(value.toFixed(2));
}

function createShapeMarkup(window, imageWidth, imageHeight) {
  const x = (window.x / 100) * imageWidth;
  const y = (window.y / 100) * imageHeight;
  const width = (window.width / 100) * imageWidth;
  const height = (window.height / 100) * imageHeight;
  const cx = x + width / 2;
  const cy = y + height / 2;

  switch (window.shape) {
    case "rounded-rect": {
      const radius =
        (Math.min(width, height) * (window.radius ?? 0)) / 100;
      return `<rect x="${formatNumber(x)}" y="${formatNumber(y)}" width="${formatNumber(width)}" height="${formatNumber(height)}" rx="${formatNumber(radius)}" ry="${formatNumber(radius)}"/>`;
    }
    case "circle":
      return `<circle cx="${formatNumber(cx)}" cy="${formatNumber(cy)}" r="${formatNumber(Math.min(width, height) / 2)}"/>`;
    case "oval":
      return `<ellipse cx="${formatNumber(cx)}" cy="${formatNumber(cy)}" rx="${formatNumber(width / 2)}" ry="${formatNumber(height / 2)}"/>`;
    case "arch": {
      const archHeight = Math.min(height, width / 2);
      return `<path d="M ${formatNumber(x)} ${formatNumber(y + height)} L ${formatNumber(x)} ${formatNumber(y + archHeight)} A ${formatNumber(width / 2)} ${formatNumber(archHeight)} 0 0 1 ${formatNumber(x + width)} ${formatNumber(y + archHeight)} L ${formatNumber(x + width)} ${formatNumber(y + height)} Z"/>`;
    }
    case "heart":
      return `<path d="M ${formatNumber(cx)} ${formatNumber(y + height)} C ${formatNumber(x + width * 0.13)} ${formatNumber(y + height * 0.71)} ${formatNumber(x)} ${formatNumber(y + height * 0.48)} ${formatNumber(x)} ${formatNumber(y + height * 0.32)} C ${formatNumber(x)} ${formatNumber(y + height * 0.03)} ${formatNumber(x + width * 0.32)} ${formatNumber(y - height * 0.04)} ${formatNumber(cx)} ${formatNumber(y + height * 0.22)} C ${formatNumber(x + width * 0.68)} ${formatNumber(y - height * 0.04)} ${formatNumber(x + width)} ${formatNumber(y + height * 0.03)} ${formatNumber(x + width)} ${formatNumber(y + height * 0.32)} C ${formatNumber(x + width)} ${formatNumber(y + height * 0.48)} ${formatNumber(x + width * 0.87)} ${formatNumber(y + height * 0.71)} ${formatNumber(cx)} ${formatNumber(y + height)} Z"/>`;
    case "diamond":
      return `<path d="M ${formatNumber(cx)} ${formatNumber(y)} L ${formatNumber(x + width)} ${formatNumber(cy)} L ${formatNumber(cx)} ${formatNumber(y + height)} L ${formatNumber(x)} ${formatNumber(cy)} Z"/>`;
    case "star": {
      const points = [];
      for (let index = 0; index < 10; index += 1) {
        const angle = -Math.PI / 2 + (index * Math.PI) / 5;
        const radius = index % 2 === 0 ? 1 : 0.43;
        points.push(
          `${formatNumber(cx + Math.cos(angle) * (width / 2) * radius)},${formatNumber(cy + Math.sin(angle) * (height / 2) * radius)}`,
        );
      }
      return `<polygon points="${points.join(" ")}"/>`;
    }
    default:
      throw new Error(`Unsupported photo-window shape: ${window.shape}`);
  }
}

function validateWindow(template, filePath) {
  if (!Object.hasOwn(template, "photoWindow")) {
    throw new Error(`${filePath} is missing the photoWindow field`);
  }
  const window = template.photoWindow;
  if (window === null) return;
  if (!window || !shapeNames.has(window.shape)) {
    throw new Error(`${filePath} has an invalid photoWindow shape`);
  }

  for (const key of ["x", "y", "width", "height"]) {
    if (!Number.isFinite(window[key])) {
      throw new Error(`${filePath} has an invalid photoWindow.${key}`);
    }
  }
  if (
    window.x < 0 ||
    window.y < 0 ||
    window.width <= 0 ||
    window.height <= 0 ||
    window.x + window.width > 100 ||
    window.y + window.height > 100
  ) {
    throw new Error(`${filePath} has a photoWindow outside the card bounds`);
  }
  if (
    window.shape === "rounded-rect" &&
    (!Number.isFinite(window.radius) || window.radius < 0 || window.radius > 50)
  ) {
    throw new Error(`${filePath} needs a rounded-rect radius from 0 to 50`);
  }
}

function parseOnlyIds() {
  const index = process.argv.indexOf("--only");
  return index < 0 ? null : new Set(process.argv.slice(index + 1));
}

async function main() {
  const requestedIds = parseOnlyIds();
  const directories = (await readdir(TEMPLATE_ROOT, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const processedIds = new Set();
  let processed = 0;

  for (const directory of directories) {
    const directoryPath = path.join(TEMPLATE_ROOT, directory);
    const files = (await readdir(directoryPath))
      .filter((file) => file.endsWith(".json"))
      .sort();

    for (const file of files) {
      const jsonPath = path.join(directoryPath, file);
      const template = JSON.parse(await readFile(jsonPath, "utf8"));
      if (requestedIds && !requestedIds.has(template.id)) continue;
      validateWindow(template, jsonPath);

      const sourcePath = path.join(
        PUBLIC_ROOT,
        template.background.replace(/^\/+/, "").replaceAll("/", path.sep),
      );
      const outputPath = sourcePath.replace(/\.[^.]+$/, "-overlay.png");
      const metadata = await sharp(sourcePath).metadata();
      if (!metadata.width || !metadata.height) {
        throw new Error(`Could not read image dimensions: ${sourcePath}`);
      }

      const image = sharp(sourcePath).ensureAlpha();
      const window = template.photoWindow;
      const output = window
        ? image.composite([
            {
              input: Buffer.from(
                `<svg xmlns="http://www.w3.org/2000/svg" width="${metadata.width}" height="${metadata.height}" viewBox="0 0 ${metadata.width} ${metadata.height}"><g fill="#000">${createShapeMarkup(window, metadata.width, metadata.height)}</g></svg>`,
              ),
              blend: "dest-out",
            },
          ])
        : image;

      await mkdir(path.dirname(outputPath), { recursive: true });
      await output
        .png({ compressionLevel: 9, adaptiveFiltering: true })
        .toFile(outputPath);
      processedIds.add(template.id);
      processed += 1;
    }
  }

  if (requestedIds) {
    const missingIds = [...requestedIds].filter((id) => !processedIds.has(id));
    if (missingIds.length > 0) {
      throw new Error(`Unknown template IDs: ${missingIds.join(", ")}`);
    }
  }
  console.log(`Generated ${processed} overlay PNG${processed === 1 ? "" : "s"}.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
