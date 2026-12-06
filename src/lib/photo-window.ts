export function getOverlayBackgroundSrc(background: string): string {
  return background.replace(/\.[^./]+$/, "-overlay.png");
}
