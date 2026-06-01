export const INTERESTS = [
  'product', 'design', 'engineering', 'frontend', 'backend', 'mobile',
  'data', 'ml/ai', 'devops', 'security', 'web3', 'gaming',
  'startup', 'fundraising', 'marketing', 'sales', 'content', 'hr',
  'finance', 'legal', 'operations', 'research',
  'placements', 'open-source', 'hackathons', 'mentoring',
  'fitness', 'food', 'reading', 'music', 'travel', 'photography',
] as const;

export type Interest = typeof INTERESTS[number];

export const REPORT_CATEGORIES = [
  { value: 'spam', label: 'Spam or promotional' },
  { value: 'harassment', label: 'Harassment or abuse' },
  { value: 'impersonation', label: 'Impersonation' },
  { value: 'inappropriate', label: 'Inappropriate content' },
  { value: 'safety', label: 'Safety concern' },
  { value: 'other', label: 'Other' },
] as const;
