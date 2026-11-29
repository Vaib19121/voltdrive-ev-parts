/** Whole-number % saving of `price` against an original `compareAt` price; 0 when not on offer. */
export const discountPercent = (price: number, compareAt: number | null) =>
  compareAt && compareAt > price ? Math.round(((compareAt - price) / compareAt) * 100) : 0
