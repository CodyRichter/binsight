const shapes = new Map<string, number>();

/** Keeps a photo's width over its height, the same at every size it is served in. */
export function rememberPhotoShape(photoUrl: string, image: HTMLImageElement): number {
  const shape = image.naturalWidth / image.naturalHeight || 1;
  shapes.set(photoUrl, shape);
  return shape;
}

/** A photo's shape, if any page has shown it, so room is made for it before it is read again. */
export function knownPhotoShape(photoUrl: string): number | undefined {
  return shapes.get(photoUrl);
}
