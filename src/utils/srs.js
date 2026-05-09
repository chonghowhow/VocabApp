// SM-2 Spaced Repetition System
// quality: 1=完全不會, 2=很模糊, 3=記得, 4=很熟悉
export function calcNextReview(card, quality) {
  let { repetitions = 0, easeFactor = 2.5, interval = 1 } = card

  const q = quality - 1 // map 1-4 to 0-3

  if (q < 2) {
    repetitions = 0
    interval = 1
  } else {
    if (repetitions === 0) interval = 1
    else if (repetitions === 1) interval = 6
    else interval = Math.round(interval * easeFactor)
    repetitions++
  }

  easeFactor = easeFactor + (0.1 - (3 - q) * (0.08 + (3 - q) * 0.02))
  easeFactor = Math.max(1.3, easeFactor)

  const nextReview = new Date()
  nextReview.setDate(nextReview.getDate() + interval)
  nextReview.setHours(0, 0, 0, 0)

  return { repetitions, easeFactor, interval, nextReview: nextReview.toISOString() }
}

export function isDueToday(card) {
  if (!card.nextReview) return true
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  return new Date(card.nextReview) <= today
}
