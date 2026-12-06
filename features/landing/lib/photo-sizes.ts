const DESKTOP_COLUMN_PX = 632;
const DESKTOP_BOX_RATIO = 5 / 4;

export function whyQurmaPhotoSizes(width: number, height: number): string {
  const photoRatio = width > 0 && height > 0 ? width / height : 1;
  const coverScale = Math.max(1, photoRatio / DESKTOP_BOX_RATIO);

  const desktopPx = Math.ceil(DESKTOP_COLUMN_PX * coverScale);
  const tabletVw = Math.ceil(60 * coverScale);
  const tabletOffsetPx = Math.ceil(53 * coverScale);

  return [
    `(min-width: 1140px) ${desktopPx}px`,
    `(min-width: 1024px) calc(${tabletVw}vw - ${tabletOffsetPx}px)`,
    "calc(100vw - 32px)",
  ].join(", ");
}
