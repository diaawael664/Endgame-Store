// Transforms raw Prisma Game records into API-friendly shapes:
// - platforms split into an array
// - system requirements parsed from JSON strings
// - computed finalPrice from price + discount

interface RawGameLike {
  platforms?: string
  price?: number
  discount?: number
  minRequirements?: string | null
  recRequirements?: string | null
  categories?: Array<{ category: { id: string; name: string; slug: string } }>
  [key: string]: unknown
}

const safeParse = (value: string | null | undefined) => {
  if (!value) return null
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export const round2 = (n: number) => Math.round(n * 100) / 100

export const finalPrice = (price: number, discount: number) =>
  round2(price * (1 - (discount || 0) / 100))

export function serializeGame<T extends RawGameLike>(game: T) {
  const price = game.price ?? 0
  const discount = game.discount ?? 0
  const { minRequirements, recRequirements, categories, ...rest } = game

  return {
    ...rest,
    price,
    discount,
    finalPrice: finalPrice(price, discount),
    onSale: discount > 0,
    platforms: game.platforms ? game.platforms.split(',').map((p) => p.trim()).filter(Boolean) : [],
    systemRequirements: {
      minimum: safeParse(minRequirements),
      recommended: safeParse(recRequirements),
    },
    categories: categories ? categories.map((c) => c.category) : undefined,
  }
}
