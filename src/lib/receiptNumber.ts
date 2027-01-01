import { Prisma } from '@prisma/client'

/**
 * Returns the next sequential receipt number for a tenant (starts from 0001).
 */
export async function getNextReceiptNumber(
  tx: Prisma.TransactionClient,
  tenantId: string,
  year?: number
): Promise<string> {
  const currentYear = year || new Date().getFullYear()
  const prefix = `REC-${currentYear}-`

  // Fetch all existing receipts for this tenant and year to find the true max numeric sequence
  const existingPayments = await tx.payment.findMany({
    where: { tenantId, receiptNo: { startsWith: prefix } },
    select: { receiptNo: true },
  })

  // Extract the sequential receipt number from segment 3 (REC-YYYY-NNNN or REC-YYYY-NNNN-<scholarNo>).
  // Never use the last hyphen segment because collective sibling receipts append "-<scholarNo>".
  const seqSet = new Set<number>()
  const seqRegex = new RegExp(`^REC-${currentYear}-(\\d+)`)
  for (const p of existingPayments) {
    if (!p.receiptNo) continue
    const match = p.receiptNo.match(seqRegex)
    if (match) {
      const num = parseInt(match[1], 10)
      if (!isNaN(num) && num > 0) {
        seqSet.add(num)
      }
    }
  }

  const sortedNums = Array.from(seqSet).sort((a, b) => a - b)
  let maxNum = 0
  for (const n of sortedNums) {
    if (maxNum === 0) {
      // Ignore any anomalous high outlier (e.g. scholar-number-derived 26003) as a sequence start
      if (n >= 20000) continue
      maxNum = n
    } else if (n - maxNum <= 500) {
      maxNum = n
    } else {
      // Stop before an anomalous jump (e.g. 1012 -> 26003) caused by legacy last-segment parsing
      break
    }
  }

  const nextNumStart = maxNum >= 1 ? maxNum + 1 : 1
  let nextNum = nextNumStart

  while (seqSet.has(nextNum)) {
    nextNum++
  }

  return `${prefix}${nextNum.toString().padStart(4, '0')}`
}

