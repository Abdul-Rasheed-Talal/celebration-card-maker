const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB (covers modern 48MP smartphone photos)
const MAX_DIMENSION = 2000;

export type ProcessedPhotoResult =
  | { ok: true; dataUrl: string }
  | { ok: false; error: string };

/**
 * Safely validates and downscales a user-selected image entirely in the browser.
 * Never uploads anything to a server and keeps mobile memory usage low.
 */
export async function processUploadedPhoto(file: File): Promise<ProcessedPhotoResult> {
  if (!file) {
    return { ok: false, error: "Please choose an image file." };
  }

  const lowerName = file.name.toLowerCase();
  if (lowerName.endsWith(".heic") || lowerName.endsWith(".heif")) {
    return {
      ok: false,
      error: "HEIC photos are not supported by this browser. Please choose a JPG, PNG, or WebP photo (or take a screenshot).",
    };
  }

  if (!file.type.startsWith("image/")) {
    return {
      ok: false,
      error: "Please select a valid photo (JPG, PNG, or WebP).",
    };
  }

  if (file.size > MAX_FILE_BYTES) {
    return {
      ok: false,
      error: "That file is larger than 25 MB. Please choose a smaller photo.",
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("decode-failed"));
      image.src = objectUrl;
    });

    const { naturalWidth, naturalHeight } = img;
    if (!naturalWidth || !naturalHeight) {
      return { ok: false, error: "Could not read that image. Please try another photo." };
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(naturalWidth, naturalHeight));
    const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return { ok: false, error: "Your browser could not process this photo. Please try again." };
    }

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    return { ok: true, dataUrl };
  } catch {
    return {
      ok: false,
      error: "We could not open that photo. Please try a JPG or PNG image.",
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
