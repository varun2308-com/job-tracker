export const STATUSES = ['Applied', 'Assessment', 'Interview', 'Offer', 'Rejected'];

// Returns an error message, or null when the input is fine
export function validateApplication({ company, role, status } = {}) {
  if (typeof company !== 'string' || !company.trim()) return 'Company is required';
  if (typeof role !== 'string' || !role.trim()) return 'Role is required';
  if (status && !STATUSES.includes(status)) return 'Invalid status';
  return null;
}
