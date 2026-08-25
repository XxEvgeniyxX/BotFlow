import { describe, it, expect } from 'vitest';

import { compareArraysWithPrimitives } from '@/helpers/compareArrays';

describe('compareArraysWithPrimitives', () => {
  it('Сравнивает несколько массивов примитивных значений на равенство их содержимого', () => {
    expect(compareArraysWithPrimitives([1, 2, 3], [3, 2, 1], [1, 3, 2])).toBe(true);
    expect(compareArraysWithPrimitives([1, 2], [1, 2, 3])).toBe(false);
    expect(compareArraysWithPrimitives(['123', 'qwerty'], ['qwerty', '123'])).toBe(true);
  });
});