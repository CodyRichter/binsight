const shapes = new Map<string, number>();

/** A read picture's width over its height. */
export function photoShape(image: HTMLImageElement): number {
  return image.naturalWidth / image.naturalHeight || 1;
}

/** Keeps a photo's shape, the same at every size it is served in. */
export function rememberPhotoShape(photoUrl: string, image: HTMLImageElement): number {
  const shape = photoShape(image);
  shapes.set(photoUrl, shape);
  return shape;
}

/** A photo's shape, if any page has shown it, so room is made for it before it is read again. */
export function knownPhotoShape(photoUrl: string): number | undefined {
  return shapes.get(photoUrl);
}
