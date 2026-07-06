// Standard end-of-year cash-flow conventions; cashflows[0] is at t=0.
export function npv(rate, cashflows) {
  return cashflows.reduce((s, cf, t) => s + cf / Math.pow(1 + rate, t), 0)
}

export function irr(cashflows, lo = -0.99, hi = 2.0, tol = 1e-7) {
  let fLo = npv(lo, cashflows)
  if (fLo * npv(hi, cashflows) > 0) return null
  while (hi - lo > tol) {
    const mid = (lo + hi) / 2
    if (fLo * npv(mid, cashflows) <= 0) hi = mid
    else { lo = mid; fLo = npv(lo, cashflows) }
  }
  return (lo + hi) / 2
}

export const fmtUSD = (v) =>
  v == null ? '–' : v.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export const fmtUSDk = (v) =>
  v == null ? '–' : Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(0)}k` : `$${v}`

export const fmtPct = (v, d = 1) => (v == null ? '–' : `${(100 * v).toFixed(d)}%`)
