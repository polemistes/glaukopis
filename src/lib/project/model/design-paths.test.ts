import { describe, expect, it } from 'vitest';
import { saidIn } from './design-paths';

describe('what the changes of a design say at a path', () => {
  it('is all that is said there, above it and under it, each laid on what comes before it', () => {
    const changes = {
      'pages/page-x': { own: true, boxes: { b1: { carries: 'nothing', inner: 10, width: 50 } } },
      'pages/page-x/boxes/b1/width': 80,
      'pages/page-x/boxes/b1/style/text~1small': { size: 8 },
      'pages/page-y/boxes/b1': { inner: 99 },
    };
    expect(saidIn(changes, 'pages/page-x/boxes/b1')).toEqual({
      carries: 'nothing',
      inner: 10,
      width: 80,
      style: { 'text/small': { size: 8 } },
    });
    expect(saidIn(changes, 'pages/page-x/boxes/b2')).toBeUndefined();
  });
});
