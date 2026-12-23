export const localMedia = (name: string) => `${import.meta.env.BASE_URL}media/${name}`
export const DEFAULT_IMAGE = localMedia('default-image.webp')
export const DEFAULT_VIDEO = localMedia('default-video.mp4')
