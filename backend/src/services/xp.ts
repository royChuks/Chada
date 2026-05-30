import { prisma } from '../lib/prisma'

export type XpReason =
  | 'post_created'
  | 'comment_created'
  | 'like_received'
  | 'post_pinned'
  | 'resource_shared'
  | 'course_created'
  | 'profile_completed'
  | 'portfolio_item_added'
  | 'class_enrolled'
  | 'daily_login'

export function getXpThresholdForLevel(level: number): number {
  switch (level) {
    case 1:
      return 0
    case 2:
      return 500
    case 3:
      return 1500
    case 4:
      return 3500
    case 5:
      return 7000
    default:
      return 7000
  }
}

export function levelFromXp(totalXp: number): number {
  if (totalXp >= 7000) return 5
  if (totalXp >= 3500) return 4
  if (totalXp >= 1500) return 3
  if (totalXp >= 500) return 2
  return 1
}

export async function awardXp(
  userId: string,
  amount: number,
  reason: string,
  referenceId?: string,
) {
  const result = await prisma.$transaction(async (tx) => {
    await tx.xpEvent.create({
      data: {
        userId,
        amount,
        reason: reason as XpReason,
        referenceId,
      },
    })

    const sum = await tx.xpEvent.aggregate({
      where: { userId },
      _sum: { amount: true },
    })

    const totalXp = sum._sum.amount ?? 0
    const newLevel = levelFromXp(totalXp)

    const updated = await tx.user.update({
      where: { id: userId },
      data: { xp: totalXp, level: newLevel },
      select: { xp: true, level: true },
    })

    return updated
  })

  return result
}
