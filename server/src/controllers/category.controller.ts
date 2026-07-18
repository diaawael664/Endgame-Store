import { Request, Response } from 'express'
import { prisma } from '../config/prisma'
import { ApiError } from '../utils/ApiError'
import { asyncHandler } from '../utils/asyncHandler'

export const listCategories = asyncHandler(async (_req: Request, res: Response) => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { games: true } } },
  })

  res.json({
    success: true,
    data: categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      icon: c.icon,
      gameCount: c._count.games,
    })),
  })
})

export const getCategoryBySlug = asyncHandler(async (req: Request, res: Response) => {
  const category = await prisma.category.findUnique({ where: { slug: req.params.slug } })
  if (!category) throw new ApiError(404, 'Category not found.')
  res.json({ success: true, data: category })
})

export default { listCategories, getCategoryBySlug }
