export const variant = 4;
export const emptyFilters = { q: '', completed: '', priority: '', categoryId: '' };

export function createInitialFilters() {
  return { ...emptyFilters, priority: 'medium' };
}
