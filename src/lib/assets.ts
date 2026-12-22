export function getAssetUrl(path: string): string {
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;
}

export const orderDataUrl = getAssetUrl('/data/order.json');
