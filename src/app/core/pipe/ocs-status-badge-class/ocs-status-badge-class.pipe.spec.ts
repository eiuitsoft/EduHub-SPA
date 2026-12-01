import { OcsStatusBadgeClassPipe } from './ocs-status-badge-class.pipe';

describe('OcsStatusBadgeClassPipe', () => {
  const pipe = new OcsStatusBadgeClassPipe();

  it('maps device online state', () => {
    expect(pipe.transform(true)).toBe('badge-success');
    expect(pipe.transform(false)).toBe('badge-secondary');
  });

  it('maps known command statuses', () => {
    expect(pipe.transform('COMPLETED')).toBe('badge-success');
    expect(pipe.transform('PENDING')).toBe('badge-warning');
  });

  it('falls back to the default class for unknown values', () => {
    expect(pipe.transform('FAILED')).toBe('badge-secondary');
    expect(pipe.transform(null)).toBe('badge-secondary');
  });
});
