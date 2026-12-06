import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const templateRoot = path.join(root, "data", "templates");
const args = new Set(process.argv.slice(2));
const selectedIds = args.size ? args : null;

function shapeMarkup(window, x, y, width, height) {
  const radius = Math.max(
    0,
    Math.min(width, height) * ((window.radius ?? 12) / 100),
  );
  const cx = x + width / 2;
  const cy = y + height / 2;

  switch (window.shape) {
    case "rounded-rect":
      return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" />`;
    case "circle":
      return `<circle cx="${cx}" cy="${cy}" r="${Math.min(width, height) / 2}" />`;
    case "oval":
      return `<ellipse cx="${cx}" cy="${cy}" rx="${width / 2}" ry="${height / 2}" />`;
    case "arch": {
      const archRadius = Math.min(width / 2, height);
      return `<path d="M ${x} ${y + height} L ${x} ${y + archRadius} A ${archRadius} ${archRadius} 0 0 1 ${x + width} ${y + archRadius} L ${x + width} ${y + height} Z" />`;
    }
    case "heart":
      return `<path d="M ${cx} ${y + height * 0.25} C ${cx} ${y + height * 0.08}, ${x} ${y + height * 0.02}, ${x} ${y + height * 0.32} C ${x} ${y + height * 0.55}, ${cx - width * 0.18} ${y + height * 0.8}, ${cx} ${y + height} C ${cx + width * 0.18} ${y + height * 0.8}, ${x + width} ${y + height * 0.55}, ${x + width} ${y + height * 0.32} C ${x + width} ${y + height * 0.02}, ${cx} ${y + height * 0.08}, ${cx} ${y + height * 0.25} Z" />`;
    case "diamond":
      return `<polygon points="${cx},${y} ${x + width},${cy} ${cx},${y + height} ${x},${cy}" />`;
    case "star": {
      const points = Array.from({ length: 10 }, (_, index) => {
        const angle = -Math.PI / 2 + (index * Math.PI) / 5;
        const radius = index % 2 === 0 ? 0.5 : 0.22;
        return `${cx + Math.cos(angle) * width * radius},${cy + Math.sin(angle) * height * radius}`;
      });
      return `<polygon points="${points.join(" ")}" />`;
    }
    default:
      throw new Error(`Unsupported photo window shape: ${window.shape}`);
  }
}

function validateWindow(window, template) {
  const values = [window.x, window.y, window.width, window.height];
  if (
    values.some((value) => !Number.isFinite(value)) ||
    window.x < 0 ||
    window.y < 0 ||
    window.width <= 0 ||
    window.height <= 0 ||
    window.x + window.width > 100 ||
    window.y + window.height > 100
  ) {
    throw new Error(`Invalid photoWindow bounds for ${template.id}`);
  }
  if (
    window.shape === "rounded-rect" &&
    (!Number.isFinite(window.radius) || window.radius < 0 || window.radius > 50)
  ) {
    throw new Error(`Invalid photoWindow radius for ${template.id}`);
  }
}

async function createOverlay(template) {
  const { width, height, photoWindow } = template;
  if (photoWindow) validateWindow(photoWindow, template);
  const imagePath = path.join(root, "public", template.background.replace(/^[/\\]/, ""));
  const outputPath = imagePath.replace(/\.[^.]+$/, "-overlay.png");
  const maskSvg = photoWindow
    ? (() => {
        const x = (photoWindow.x / 100) * width;
        const y = (photoWindow.y / 100) * height;
        const windowWidth = (photoWindow.width / 100) * width;
        const windowHeight = (photoWindow.height / 100) * height;
        return Buffer.from(
          `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><rect width="${width}" height="${height}" fill="white"/><g fill="black">${shapeMarkup(photoWindow, x, y, windowWidth, windowHeight)}</g></svg>`,
        );
      })()
    : Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="white"/></svg>`,
      );

  const alpha = await sharp(maskSvg)
    .resize(width, height, { fit: "fill" })
    .extractChannel(0)
    .raw()
    .toBuffer();
  const { data: source, info: sourceInfo } = await sharp(imagePath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  if (sourceInfo.width !== width || sourceInfo.height !== height) {
    throw new Error(`Image dimensions do not match template metadata for ${template.id}`);
  }
  const overlay = Buffer.alloc(width * height * 4);
  for (let pixel = 0; pixel < width * height; pixel += 1) {
    const sourceIndex = pixel * sourceInfo.channels;
    const overlayIndex = pixel * 4;
    overlay[overlayIndex] = source[sourceIndex];
    overlay[overlayIndex + 1] = source[sourceIndex + 1];
    overlay[overlayIndex + 2] = source[sourceIndex + 2];
    overlay[overlayIndex + 3] = alpha[pixel];
  }

  if (photoWindow) {
    const centerX = Math.floor((photoWindow.x + photoWindow.width / 2) * width / 100);
    const centerY = Math.floor((photoWindow.y + photoWindow.height / 2) * height / 100);
    const alphaAt = (x, y) => overlay[(y * width + x) * 4 + 3];
    const centerAlpha = alphaAt(centerX, centerY);
    const cornerAlpha = alphaAt(0, 0);
    if (centerAlpha !== 0 || cornerAlpha !== 255) {
      throw new Error(
        `Overlay alpha validation failed for ${template.id}: center=${centerAlpha}, corner=${cornerAlpha}`,
      );
    }
    let hasAntialiasedEdge = false;
    for (let index = 3; index < overlay.length; index += 4) {
      if (overlay[index] > 0 && overlay[index] < 255) {
        hasAntialiasedEdge = true;
        break;
      }
    }
    if (!hasAntialiasedEdge) {
      throw new Error(`Overlay has no antialiased edge for ${template.id}`);
    }
  }

  await sharp(overlay, {
    raw: { width, height, channels: 4 },
  })
    .png()
    .toFile(outputPath);
  return outputPath;
}

async function main() {
  const directories = await readdir(templateRoot, { withFileTypes: true });
  let processed = 0;
  for (const directory of directories.filter((entry) => entry.isDirectory())) {
    const templateDirectory = path.join(templateRoot, directory.name);
    const files = await readdir(templateDirectory);
    for (const file of files.filter((entry) => entry.endsWith(".json"))) {
      const templatePath = path.join(templateDirectory, file);
      const template = JSON.parse(await readFile(templatePath, "utf8"));
      if (selectedIds && !selectedIds.has(template.id)) continue;
      if (!Object.hasOwn(template, "photoWindow")) {
        throw new Error(`Missing photoWindow in ${templatePath}`);
      }
      await createOverlay(template);
      processed += 1;
    }
  }
  if (selectedIds && processed !== selectedIds.size) {
    throw new Error(`Requested ${selectedIds.size} templates but processed ${processed}`);
  }
  console.log(`Generated and alpha-checked ${processed} overlay PNGs.`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
