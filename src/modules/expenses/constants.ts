import { BUDGET_CATEGORIES } from '../planner/data/calendar2027.ts'

// Consistent earthy/pastel palette mapped 1-to-1 to the 14 fixed categories
export const CATEGORY_COLORS: Record<string, string> = {
  Groceries: '#7f9878', // sage
  'Eating out': '#c88c7a', // terracotta soft
  Transport: '#7d9db5', // dusty blue
  Home: '#c7b299', // warm taupe
  Utilities: '#8ca9a0', // eucalyptus
  Health: '#a3b88c', // moss
  Beauty: '#d4a6a6', // dusty rose
  Clothing: '#b8a3c4', // soft lavender
  Fun: '#dfb96f', // muted mustard
  Gifts: '#cf9399', // muted blush
  Travel: '#6f95ad', // slate mist
  Education: '#9b8fb8', // dusk violet
  Pets: '#b8a07a', // oat amber
  Other: '#b5ada3', // stone
}

export function getCategoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? '#b5ada3'
}

export const TREND_COLORS = {
  income: '#627a5d', // sage-deep
  bills: '#c49245', // muted amber
  spending: '#b06d66', // blush-deep
  savings: '#5c7c93', // mist-deep
  leftOverFill: '#8bb084',
  leftOverStroke: '#627a5d',
}

export { BUDGET_CATEGORIES }
