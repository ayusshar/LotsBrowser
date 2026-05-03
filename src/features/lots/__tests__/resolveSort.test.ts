import { describe, it, expect } from 'vitest';
import { resolveSort } from '../hooks/useSortPreference';

describe('resolveSort', () => {
  // Branch 1: valid URL sort wins over everything
  it('returns the URL sort when it is valid', () => {
    expect(resolveSort('topOffer_desc', 'closesAt_asc')).toBe('topOffer_desc');
  });

  // Branch 2: invalid URL sort falls through to stored sort
  it('ignores an invalid URL sort and uses stored sort', () => {
    expect(resolveSort('invalid_sort', 'topOffer_desc')).toBe('topOffer_desc');
  });

  // Branch 3: no URL sort → valid stored sort is used
  it('uses stored sort when URL sort is absent', () => {
    expect(resolveSort(null, 'topOffer_desc')).toBe('topOffer_desc');
  });

  // Branch 4: no URL sort, invalid stored sort → default
  it('falls back to default when stored sort is invalid', () => {
    expect(resolveSort(null, 'garbage')).toBe('closesAt_asc');
  });

  // Branch 5: no URL sort, no stored sort → default
  it('returns the default when both URL and stored sort are absent', () => {
    expect(resolveSort(null, null)).toBe('closesAt_asc');
  });
});
