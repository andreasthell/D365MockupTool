/** Bakgrundsbilder sparas alltid som inbäddad pixelbild i något av dessa format. */
const IMAGE_URL = /^data:image\/(png|jpeg|gif|webp|bmp);base64,[A-Za-z0-9+/]+={0,2}$/;
export const MAX_IMAGE_PX = 30_000;

export const isImageUrl = (v: unknown): v is string => typeof v === 'string' && IMAGE_URL.test(v);
