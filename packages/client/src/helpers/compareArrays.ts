/**
 * Сравнивает несколько массивов string | number значений на равенство их содержимого
 *
 * @param arrays - Массивы для сравнения (минимум 1 массив)
 * @returns `true`, если все массивы содержат одинаковые элементы (порядок не важен), иначе `false`
 *
 * @example
 * compareArraysWithPrimitives([1, 2, 3], [3, 2, 1], [1, 3, 2]) // true
 * compareArraysWithPrimitives([1, 2, 3], [1, 2, 4])            // false
 * compareArraysWithPrimitives([1, 2], [1, 2, 3])               // false (разная длина)
 */

export const compareArraysWithPrimitives = <
  T extends string | number,
>(
  ...arrays: T[][]
): boolean => {
  if (arrays.length === 0) return false;
  for (const elem of arrays) if (!Array.isArray(elem)) return false;

  const firstArr = arrays[0];
  for (let i = 1; i < arrays.length; i++) {
    const currentArray = arrays[i];
    if (currentArray.length !== firstArr.length) return false;
    for (const elem of currentArray) {
      if (!firstArr.includes(elem)) return false;
    }
  }
  return true;
};
