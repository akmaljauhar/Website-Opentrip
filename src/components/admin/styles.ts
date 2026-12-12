/** styles — shared class names for admin inputs and buttons (44 px tall, WCAG AA colours). */
export const inputClass =
  'w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[15px] text-ink placeholder:text-muted/70 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 disabled:bg-tint'

const btnBase =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-bold transition-colors disabled:opacity-50'
export const btn = {
  primary: `${btnBase} bg-primary text-white hover:bg-primary-light`,
  danger: `${btnBase} bg-accent-dark text-white hover:bg-accent-deep`,
  secondary: `${btnBase} border border-line bg-white text-ink hover:border-primary hover:text-primary`,
  ghost: `${btnBase} text-primary hover:bg-tint`,
  dangerGhost: `${btnBase} text-accent-deep hover:bg-alert-bg`,
}
