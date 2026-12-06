import { splitEqually } from '../src/utils/money';

// Unit test 1: splitting an expense equally (FR-04)
// Money is stored in piastres, so shares must always add up to the exact total.
describe('splitEqually', () => {
  it('gives everyone the same share when the total divides evenly', () => {
    const shares = splitEqually(30000, ['u1', 'u2', 'u3']); // EGP 300 between 3 people

    expect(shares).toEqual([
      { userId: 'u1', amountPiastres: 10000 },
      { userId: 'u2', amountPiastres: 10000 },
      { userId: 'u3', amountPiastres: 10000 },
    ]);
  });

  it('gives the leftover piastres to the first people so nothing is lost', () => {
    const shares = splitEqually(10000, ['u1', 'u2', 'u3']); // EGP 100 between 3 people

    expect(shares.map((s) => s.amountPiastres)).toEqual([3334, 3333, 3333]);
    const total = shares.reduce((sum, s) => sum + s.amountPiastres, 0);
    expect(total).toBe(10000);
  });

  it('returns no shares when nobody is selected', () => {
    expect(splitEqually(5000, [])).toEqual([]);
  });
});
