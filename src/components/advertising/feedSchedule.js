// Frontend-owned spacing: 20 products, then 21 products, repeating.
export const AD_PRODUCT_GAPS = [20, 21];
export function advertisementSlot(productCount) {
  const cycle = AD_PRODUCT_GAPS[0] + AD_PRODUCT_GAPS[1];
  if (productCount > 0 && productCount % cycle === AD_PRODUCT_GAPS[0]) return Math.floor(productCount / cycle) * 2;
  if (productCount > 0 && productCount % cycle === 0) return (productCount / cycle) * 2 - 1;
  return -1;
}
