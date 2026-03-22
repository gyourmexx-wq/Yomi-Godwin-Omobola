import { create, all } from 'mathjs';

const math = create(all);

export default math;

export const solveAlgebra = (expression: string) => {
  try {
    return math.evaluate(expression);
  } catch (error) {
    console.error('Math evaluation error:', error);
    return null;
  }
};

export const formatResult = (result: any): string => {
  if (result === null || result === undefined) return 'Error';
  if (typeof result === 'number') {
    if (isNaN(result)) return 'NaN';
    if (!isFinite(result)) return 'Infinity';
    return math.format(result, { precision: 14 });
  }
  return result.toString();
};
