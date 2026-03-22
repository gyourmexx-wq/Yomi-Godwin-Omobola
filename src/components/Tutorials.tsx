import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ChevronRight, 
  Search, 
  Variable, 
  Shapes, 
  Sigma, 
  Calculator, 
  LineChart,
  ArrowRight,
  Grid3X3,
  Move,
  Lightbulb,
  CheckCircle2,
  Info
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TutorialSection {
  id: string;
  title: string;
  icon: any;
  topics: TutorialTopic[];
}

interface TutorialTopic {
  id: string;
  title: string;
  description: string;
  content: string;
  formulas: {
    name: string;
    formula: string;
    whenToUse: string;
    howToApply: string;
  }[];
  examples: {
    problem: string;
    solution: string;
  }[];
}

const TUTORIAL_DATA: TutorialSection[] = [
  {
    id: 'arithmetic',
    title: 'Arithmetic',
    icon: Calculator,
    topics: [
      {
        id: 'fractions',
        title: 'Fractions & Decimals',
        description: 'Operations with parts of a whole.',
        content: 'Fractions represent a part of a whole, consisting of a numerator and a denominator. Decimals are another way to represent these parts using base-10.',
        formulas: [
          {
            name: 'Adding Fractions',
            formula: '(a/b) + (c/d) = (ad + bc) / bd',
            whenToUse: 'When adding two fractions with different denominators.',
            howToApply: '1. Find a common denominator. 2. Adjust numerators. 3. Add numerators and keep the common denominator.'
          }
        ],
        examples: [
          {
            problem: '1/2 + 1/3',
            solution: '(1*3 + 1*2) / (2*3) = 5/6'
          }
        ]
      },
      {
        id: 'percentages',
        title: 'Percentages',
        description: 'Working with parts per hundred.',
        content: 'Percentages are fractions with a denominator of 100. They are widely used in finance, statistics, and daily life.',
        formulas: [
          {
            name: 'Percentage Change',
            formula: '((New - Old) / Old) * 100',
            whenToUse: 'To find the increase or decrease relative to an original value.',
            howToApply: 'Subtract the old value from the new, divide by the old, then multiply by 100.'
          }
        ],
        examples: [
          {
            problem: 'Price goes from $80 to $100. Find % increase.',
            solution: '((100 - 80) / 80) * 100 = (20/80) * 100 = 25%'
          }
        ]
      },
      {
        id: 'ratios',
        title: 'Ratios & Proportions',
        description: 'Comparing quantities and solving for unknowns.',
        content: 'A ratio compares two quantities. A proportion is an equation stating that two ratios are equal.',
        formulas: [
          {
            name: 'Cross Multiplication',
            formula: 'a/b = c/d → ad = bc',
            whenToUse: 'When solving for a missing value in a proportion.',
            howToApply: 'Multiply the numerator of one fraction by the denominator of the other.'
          }
        ],
        examples: [
          {
            problem: 'If 2/5 = x/20, find x.',
            solution: '2 * 20 = 5 * x → 40 = 5x → x = 8'
          }
        ]
      },
      {
        id: 'order-of-operations',
        title: 'Order of Operations',
        description: 'PEMDAS / BODMAS rules.',
        content: 'The order of operations is a collection of rules that reflect conventions about which procedures to perform first in order to evaluate a given mathematical expression.',
        formulas: [
          {
            name: 'PEMDAS',
            formula: 'P-E-MD-AS',
            whenToUse: 'When evaluating expressions with multiple operations.',
            howToApply: '1. Parentheses, 2. Exponents, 3. Multiplication and Division (left to right), 4. Addition and Subtraction (left to right).'
          }
        ],
        examples: [
          {
            problem: 'Evaluate 3 + 6 * (5 + 4) / 3 - 7',
            solution: '3 + 6 * 9 / 3 - 7 = 3 + 54 / 3 - 7 = 3 + 18 - 7 = 14'
          }
        ]
      }
    ]
  },
  {
    id: 'algebra',
    title: 'Algebra',
    icon: Variable,
    topics: [
      {
        id: 'quadratic-equations',
        title: 'Quadratic Equations',
        description: 'Solving equations of the form ax² + bx + c = 0.',
        content: 'A quadratic equation is a second-degree polynomial equation. The most common way to solve it is using the Quadratic Formula, which works for any quadratic equation.',
        formulas: [
          {
            name: 'Quadratic Formula',
            formula: 'x = (-b ± √(b² - 4ac)) / 2a',
            whenToUse: 'Use this when you have an equation in the form ax² + bx + c = 0 and factoring is difficult or impossible.',
            howToApply: '1. Identify a, b, and c. 2. Calculate the discriminant (b² - 4ac). 3. Plug values into the formula. 4. Solve for both plus and minus cases.'
          }
        ],
        examples: [
          {
            problem: 'Solve x² - 5x + 6 = 0',
            solution: 'a=1, b=-5, c=6. Discriminant = (-5)² - 4(1)(6) = 25 - 24 = 1. x = (5 ± √1) / 2. x = (5+1)/2 = 3 or x = (5-1)/2 = 2.'
          }
        ]
      },
      {
        id: 'logarithms',
        title: 'Logarithms',
        description: 'The inverse operation to exponentiation.',
        content: 'Logarithms tell us what exponent is needed to produce a certain number. They are essential for solving exponential equations.',
        formulas: [
          {
            name: 'Change of Base',
            formula: 'log_b(x) = log_k(x) / log_k(b)',
            whenToUse: 'When you need to calculate a logarithm with a base your calculator doesn\'t support (usually base 10 or e).',
            howToApply: 'Divide the log of the number by the log of the base using a common base like ln or log10.'
          }
        ],
        examples: [
          {
            problem: 'Calculate log_2(8)',
            solution: 'log_2(8) = log(8) / log(2) = 3 (since 2³ = 8)'
          }
        ]
      },
      {
        id: 'systems-equations',
        title: 'Systems of Equations',
        description: 'Solving multiple equations with multiple variables.',
        content: 'A system of equations is a set of two or more equations. Solving it means finding the values of the variables that satisfy all equations simultaneously.',
        formulas: [
          {
            name: 'Substitution Method',
            formula: 'y = mx + b',
            whenToUse: 'When one equation is already solved for a variable or easy to solve.',
            howToApply: '1. Solve one equation for a variable. 2. Substitute this into the other equation. 3. Solve for the remaining variable.'
          }
        ],
        examples: [
          {
            problem: 'Solve {x + y = 5, 2x - y = 4}',
            solution: 'From eq1: y = 5 - x. Sub into eq2: 2x - (5 - x) = 4 → 3x - 5 = 4 → 3x = 9 → x = 3. Then y = 5 - 3 = 2.'
          }
        ]
      },
      {
        id: 'sequences',
        title: 'Arithmetic & Geometric Sequences',
        description: 'Patterns of numbers.',
        content: 'An arithmetic sequence has a constant difference between terms. A geometric sequence has a constant ratio between terms.',
        formulas: [
          {
            name: 'Arithmetic n-th Term',
            formula: 'a_n = a_1 + (n-1)d',
            whenToUse: 'To find any term in an arithmetic sequence.',
            howToApply: 'Identify the first term (a_1) and the common difference (d).'
          },
          {
            name: 'Geometric n-th Term',
            formula: 'a_n = a_1 * r^(n-1)',
            whenToUse: 'To find any term in a geometric sequence.',
            howToApply: 'Identify the first term (a_1) and the common ratio (r).'
          }
        ],
        examples: [
          {
            problem: 'Find 10th term of 2, 5, 8...',
            solution: 'a_1=2, d=3. a_10 = 2 + (10-1)3 = 2 + 27 = 29'
          }
        ]
      }
    ]
  },
  {
    id: 'trigonometry',
    title: 'Trigonometry',
    icon: Sigma,
    topics: [
      {
        id: 'trig-ratios',
        title: 'Trigonometric Ratios',
        description: 'Sine, Cosine, and Tangent relationships.',
        content: 'Trigonometry studies the relationships between the side lengths and angles of triangles.',
        formulas: [
          {
            name: 'SOH CAH TOA',
            formula: 'sin=O/H, cos=A/H, tan=O/A',
            whenToUse: 'To find missing sides or angles in a right-angled triangle.',
            howToApply: 'Identify the Opposite (O), Adjacent (A), and Hypotenuse (H) relative to the angle θ.'
          }
        ],
        examples: [
          {
            problem: 'Find sin(θ) if O=3 and H=5.',
            solution: 'sin(θ) = 3/5 = 0.6'
          }
        ]
      },
      {
        id: 'unit-circle',
        title: 'The Unit Circle',
        description: 'Trig functions on a circle with radius 1.',
        content: 'The unit circle allows us to extend trigonometric functions to all real numbers, not just angles in a right triangle.',
        formulas: [
          {
            name: 'Pythagorean Identity',
            formula: 'sin²(θ) + cos²(θ) = 1',
            whenToUse: 'When you know sine and need cosine (or vice versa) for the same angle.',
            howToApply: 'Square the known value, subtract from 1, and take the square root.'
          }
        ],
        examples: [
          {
            problem: 'If sin(θ) = 0.6, find cos(θ).',
            solution: 'cos²(θ) = 1 - 0.6² = 1 - 0.36 = 0.64. cos(θ) = √0.64 = 0.8'
          }
        ]
      },
      {
        id: 'law-of-sines',
        title: 'Law of Sines',
        description: 'Solving non-right triangles.',
        content: 'The Law of Sines relates the lengths of the sides of any triangle to the sines of its angles.',
        formulas: [
          {
            name: 'Sine Rule',
            formula: 'a/sin(A) = b/sin(B) = c/sin(C)',
            whenToUse: 'When you know two angles and one side (AAS/ASA) or two sides and a non-included angle (SSA).',
            howToApply: 'Set up a proportion between the side and the sine of its opposite angle.'
          }
        ],
        examples: [
          {
            problem: 'In ΔABC, A=30°, a=10, B=45°. Find b.',
            solution: '10/sin(30°) = b/sin(45°) → 10/0.5 = b/0.707 → 20 = b/0.707 → b ≈ 14.14'
          }
        ]
      },
      {
        id: 'law-of-cosines',
        title: 'Law of Cosines',
        description: 'Solving triangles with SAS or SSS.',
        content: 'The Law of Cosines relates the lengths of the sides of a triangle to the cosine of one of its angles.',
        formulas: [
          {
            name: 'Cosine Rule',
            formula: 'c² = a² + b² - 2ab cos(C)',
            whenToUse: 'When you know two sides and the included angle (SAS) or all three sides (SSS).',
            howToApply: 'Plug the known side lengths and angle into the formula to solve for the missing side or angle.'
          }
        ],
        examples: [
          {
            problem: 'In ΔABC, a=5, b=7, C=60°. Find c.',
            solution: 'c² = 5² + 7² - 2(5)(7)cos(60°) = 25 + 49 - 70(0.5) = 74 - 35 = 39. c = √39 ≈ 6.24'
          }
        ]
      }
    ]
  },
  {
    id: 'geometry',
    title: 'Geometry',
    icon: Shapes,
    topics: [
      {
        id: 'pythagorean-theorem',
        title: 'Pythagorean Theorem',
        description: 'Relationship between the sides of a right triangle.',
        content: 'In a right-angled triangle, the square of the hypotenuse is equal to the sum of the squares of the other two sides.',
        formulas: [
          {
            name: 'Pythagorean Formula',
            formula: 'a² + b² = c²',
            whenToUse: 'Use this to find the missing side of a right triangle when two sides are known.',
            howToApply: 'Identify the legs (a, b) and the hypotenuse (c, the longest side opposite the right angle).'
          }
        ],
        examples: [
          {
            problem: 'Find hypotenuse if legs are 3 and 4.',
            solution: '3² + 4² = c² → 9 + 16 = 25 → c = √25 = 5.'
          }
        ]
      },
      {
        id: 'circles',
        title: 'Circle Geometry',
        description: 'Properties of circles, arcs, and sectors.',
        content: 'Circles are defined by a center and a radius. Key measurements include circumference and area.',
        formulas: [
          {
            name: 'Circumference',
            formula: 'C = 2πr',
            whenToUse: 'When you need the distance around the edge of a circle.',
            howToApply: 'Multiply the radius by 2 and then by π.'
          }
        ],
        examples: [
          {
            problem: 'Circumference of circle with radius 7.',
            solution: 'C = 2 * π * 7 = 14π ≈ 43.98'
          }
        ]
      },
      {
        id: 'volume-surface-area',
        title: 'Volume & Surface Area',
        description: '3D shape measurements.',
        content: 'Volume measures the space inside a 3D object, while surface area measures the total area of its faces.',
        formulas: [
          {
            name: 'Volume of a Sphere',
            formula: 'V = (4/3)πr³',
            whenToUse: 'To find the capacity of a spherical object.',
            howToApply: 'Cube the radius, multiply by 4/3 and π.'
          }
        ],
        examples: [
          {
            problem: 'Volume of sphere with radius 3.',
            solution: 'V = (4/3)π(3³) = (4/3)π(27) = 36π ≈ 113.1'
          }
        ]
      },
      {
        id: 'coordinate-geometry',
        title: 'Coordinate Geometry',
        description: 'Distance and Midpoint formulas.',
        content: 'Coordinate geometry uses algebraic methods to study geometric properties on a Cartesian plane.',
        formulas: [
          {
            name: 'Distance Formula',
            formula: 'd = √((x₂-x₁)² + (y₂-y₁)²)',
            whenToUse: 'To find the distance between two points (x₁, y₁) and (x₂, y₂).',
            howToApply: 'Subtract coordinates, square the differences, sum them, and take the square root.'
          },
          {
            name: 'Midpoint Formula',
            formula: 'M = ((x₁+x₂)/2, (y₁+y₂)/2)',
            whenToUse: 'To find the point exactly halfway between two points.',
            howToApply: 'Average the x-coordinates and average the y-coordinates.'
          }
        ],
        examples: [
          {
            problem: 'Find distance between (1, 2) and (4, 6).',
            solution: 'd = √((4-1)² + (6-2)²) = √(3² + 4²) = √25 = 5'
          }
        ]
      }
    ]
  },
  {
    id: 'statistics',
    title: 'Statistics',
    icon: LineChart,
    topics: [
      {
        id: 'central-tendency',
        title: 'Mean, Median, and Mode',
        description: 'Measures of central tendency.',
        content: 'Measures of central tendency help describe the "center" of a data set. The three most common measures are Mean (average), Median (middle value), and Mode (most frequent value).',
        formulas: [
          {
            name: 'Arithmetic Mean',
            formula: 'x̄ = Σx / n',
            whenToUse: 'To find the average value of a set of numbers.',
            howToApply: 'Sum all numbers in the set and divide by the total count of numbers.'
          },
          {
            name: 'Median (Middle Value)',
            formula: 'Position = (n + 1) / 2',
            whenToUse: 'When you want to find the middle value of a data set, which is less affected by outliers than the mean.',
            howToApply: '1. Sort the data in ascending order. 2. If n is odd, the median is the middle number. 3. If n is even, the median is the average of the two middle numbers.'
          },
          {
            name: 'Mode (Most Frequent)',
            formula: 'Mode = Most frequent value',
            whenToUse: 'When you want to identify the most common value in a data set.',
            howToApply: 'Count the frequency of each value. The value with the highest frequency is the mode. A set can have one mode, multiple modes (multimodal), or no mode.'
          }
        ],
        examples: [
          {
            problem: 'Find Mean, Median, and Mode of {2, 4, 4, 6, 8, 10, 12}.',
            solution: 'Mean: (2+4+4+6+8+10+12)/7 = 46/7 ≈ 6.57. Median: Sorted {2, 4, 4, 6, 8, 10, 12}, middle is 6. Mode: 4 appears twice, others once, so Mode = 4.'
          },
          {
            problem: 'Find Median of {3, 1, 7, 5}.',
            solution: '1. Sort: {1, 3, 5, 7}. 2. n=4 (even). 3. Middle values are 3 and 5. 4. Average: (3+5)/2 = 4.'
          }
        ]
      },
      {
        id: 'probability',
        title: 'Basic Probability',
        description: 'Likelihood of events occurring.',
        content: 'Probability measures how likely an event is to happen, ranging from 0 (impossible) to 1 (certain).',
        formulas: [
          {
            name: 'Probability of Event A',
            formula: 'P(A) = n(A) / n(S)',
            whenToUse: 'When outcomes are equally likely.',
            howToApply: 'Divide the number of favorable outcomes by the total number of possible outcomes.'
          }
        ],
        examples: [
          {
            problem: 'Probability of rolling a 4 on a 6-sided die.',
            solution: '1 favorable outcome / 6 total outcomes = 1/6 ≈ 0.167'
          }
        ]
      },
      {
        id: 'normal-distribution',
        title: 'Normal Distribution',
        description: 'The Bell Curve.',
        content: 'The normal distribution is a symmetric probability distribution where most observations cluster around the central peak.',
        formulas: [
          {
            name: 'Z-Score',
            formula: 'z = (x - μ) / σ',
            whenToUse: 'To find how many standard deviations a value is from the mean.',
            howToApply: 'Subtract the mean from the value and divide by the standard deviation.'
          }
        ],
        examples: [
          {
            problem: 'Value=85, Mean=70, SD=10. Find z-score.',
            solution: 'z = (85 - 70) / 10 = 15 / 10 = 1.5'
          }
        ]
      },
      {
        id: 'permutations-combinations',
        title: 'Counting Principles',
        description: 'Permutations and Combinations.',
        content: 'Permutations are used when order matters, while combinations are used when order does not matter.',
        formulas: [
          {
            name: 'Permutations (nPr)',
            formula: 'P(n, r) = n! / (n-r)!',
            whenToUse: 'When arranging r objects from a set of n where order is important.',
            howToApply: 'Calculate the factorial of n and divide by the factorial of (n-r).'
          },
          {
            name: 'Combinations (nCr)',
            formula: 'C(n, r) = n! / (r!(n-r)!)',
            whenToUse: 'When selecting r objects from a set of n where order is NOT important.',
            howToApply: 'Divide the permutation count by the factorial of r.'
          }
        ],
        examples: [
          {
            problem: 'Ways to choose 2 colors from {R, G, B}.',
            solution: 'C(3, 2) = 3! / (2!1!) = 6 / 2 = 3 (RG, RB, GB)'
          }
        ]
      }
    ]
  },
  {
    id: 'calculus',
    title: 'Calculus',
    icon: BookOpen,
    topics: [
      {
        id: 'derivatives',
        title: 'Derivatives',
        description: 'Measuring the rate of change.',
        content: 'A derivative represents the slope of a tangent line to a curve at a specific point. It tells us how a function is changing.',
        formulas: [
          {
            name: 'Power Rule',
            formula: 'd/dx [xⁿ] = nxⁿ⁻¹',
            whenToUse: 'When differentiating a variable raised to a constant power.',
            howToApply: 'Bring the exponent down as a coefficient and subtract 1 from the original exponent.'
          }
        ],
        examples: [
          {
            problem: 'Find derivative of f(x) = x³',
            solution: 'f\'(x) = 3x²'
          }
        ]
      },
      {
        id: 'integrals',
        title: 'Integration',
        description: 'Finding the area under a curve.',
        content: 'Integration is the reverse process of differentiation. It is used to calculate areas, volumes, and central points.',
        formulas: [
          {
            name: 'Power Rule for Integrals',
            formula: '∫ xⁿ dx = (xⁿ⁺¹) / (n+1) + C',
            whenToUse: 'When finding the anti-derivative of a power function.',
            howToApply: 'Add 1 to the exponent and divide the term by the new exponent. Don\'t forget the constant C.'
          }
        ],
        examples: [
          {
            problem: 'Find ∫ x² dx',
            solution: '(x²⁺¹) / (2+1) + C = x³/3 + C'
          }
        ]
      },
      {
        id: 'limits',
        title: 'Limits',
        description: 'The foundation of calculus.',
        content: 'A limit describes the value that a function approaches as the input approaches some value.',
        formulas: [
          {
            name: 'Direct Substitution',
            formula: 'lim_{x→a} f(x) = f(a)',
            whenToUse: 'When the function is continuous at point a.',
            howToApply: 'Plug the value a into the function.'
          }
        ],
        examples: [
          {
            problem: 'Find lim_{x→2} (x² + 3)',
            solution: '2² + 3 = 4 + 3 = 7'
          }
        ]
      },
      {
        id: 'chain-rule',
        title: 'The Chain Rule',
        description: 'Differentiating composite functions.',
        content: 'The chain rule is used to find the derivative of a composite function (a function inside another function).',
        formulas: [
          {
            name: 'Chain Rule Formula',
            formula: 'd/dx [f(g(x))] = f\'(g(x)) * g\'(x)',
            whenToUse: 'When you have a function like (3x + 1)⁵ or sin(x²).',
            howToApply: 'Differentiate the outside function while keeping the inside the same, then multiply by the derivative of the inside.'
          }
        ],
        examples: [
          {
            problem: 'Find derivative of f(x) = (2x + 3)⁴',
            solution: 'f\'(x) = 4(2x + 3)³ * (2) = 8(2x + 3)³'
          }
        ]
      }
    ]
  },
  {
    id: 'linear-algebra',
    title: 'Linear Algebra',
    icon: Grid3X3,
    topics: [
      {
        id: 'matrix-addition',
        title: 'Matrix Addition & Subtraction',
        description: 'Combining matrices of the same dimensions.',
        content: 'Matrices can be added or subtracted if they have the same number of rows and columns. You simply add or subtract the corresponding elements.',
        formulas: [
          {
            name: 'Matrix Addition',
            formula: '[A] + [B] = [a_ij + b_ij]',
            whenToUse: 'When combining two datasets represented as matrices of identical size.',
            howToApply: 'Add the element in row 1, column 1 of A to the element in row 1, column 1 of B, and so on for all elements.'
          }
        ],
        examples: [
          {
            problem: 'Add [[1, 2], [3, 4]] and [[5, 6], [7, 8]]',
            solution: '[[1+5, 2+6], [3+7, 4+8]] = [[6, 8], [10, 12]]'
          }
        ]
      },
      {
        id: 'matrix-multiplication',
        title: 'Matrix Multiplication',
        description: 'Multiplying two matrices.',
        content: 'Matrix multiplication is more complex than addition. To multiply matrix A by matrix B, the number of columns in A must equal the number of rows in B.',
        formulas: [
          {
            name: 'Dot Product Rule',
            formula: 'C_ij = Σ (A_ik * B_kj)',
            whenToUse: 'When transforming vectors or combining linear systems.',
            howToApply: 'Multiply elements of the i-th row of A by corresponding elements of the j-th column of B and sum them up.'
          }
        ],
        examples: [
          {
            problem: 'Multiply [[1, 2], [3, 4]] by [[5, 6], [7, 8]]',
            solution: 'Row1*Col1: 1*5 + 2*7 = 19. Row1*Col2: 1*6 + 2*8 = 22. Row2*Col1: 3*5 + 4*7 = 43. Row2*Col2: 3*6 + 4*8 = 50. Result: [[19, 22], [43, 50]]'
          }
        ]
      },
      {
        id: 'determinants',
        title: 'Determinants',
        description: 'A scalar value from a square matrix.',
        content: 'The determinant is a special number that can be calculated from a square matrix. It tells us if a matrix has an inverse.',
        formulas: [
          {
            name: '2x2 Determinant',
            formula: 'det(A) = ad - bc',
            whenToUse: 'To check for invertibility or solve systems using Cramer\'s Rule.',
            howToApply: 'Multiply main diagonal elements and subtract the product of the other diagonal.'
          }
        ],
        examples: [
          {
            problem: 'Find det([[1, 2], [3, 4]])',
            solution: '(1*4) - (2*3) = 4 - 6 = -2'
          }
        ]
      },
      {
        id: 'matrix-inverse',
        title: 'Matrix Inverse (2x2)',
        description: 'Finding the multiplicative inverse.',
        content: 'The inverse of a matrix A is a matrix A⁻¹ such that A * A⁻¹ = I (the identity matrix). Only square matrices with non-zero determinants have inverses.',
        formulas: [
          {
            name: '2x2 Inverse Formula',
            formula: 'A⁻¹ = (1/det(A)) * [[d, -b], [-c, a]]',
            whenToUse: 'To solve matrix equations or linear systems.',
            howToApply: '1. Find determinant (ad-bc). 2. Swap a and d. 3. Negate b and c. 4. Multiply by 1/det.'
          }
        ],
        examples: [
          {
            problem: 'Find inverse of [[1, 2], [3, 4]]',
            solution: 'det = -2. Swap/Negate: [[4, -2], [-3, 1]]. Result: [[-2, 1], [1.5, -0.5]]'
          }
        ]
      }
    ]
  },
  {
    id: 'vector',
    title: 'Vector Algebra',
    icon: Move,
    topics: [
      {
        id: 'vector-basics',
        title: 'Vector Basics',
        description: 'Magnitude and Direction.',
        content: 'A vector is a quantity that has both magnitude (length) and direction. It is often represented as an arrow or a set of components (e.g., [x, y]).',
        formulas: [
          {
            name: 'Magnitude (2D)',
            formula: '|v| = √(x² + y²)',
            whenToUse: 'To find the length of a vector from its components.',
            howToApply: 'Square each component, sum them, and take the square root.'
          }
        ],
        examples: [
          {
            problem: 'Find magnitude of v = [3, 4]',
            solution: '|v| = √(3² + 4²) = √(9 + 16) = √25 = 5'
          }
        ]
      },
      {
        id: 'dot-product',
        title: 'Dot Product',
        description: 'Scalar product of two vectors.',
        content: 'The dot product of two vectors results in a scalar value. It is used to find the angle between vectors and to determine if they are perpendicular.',
        formulas: [
          {
            name: 'Dot Product (Algebraic)',
            formula: 'a · b = a_x*b_x + a_y*b_y',
            whenToUse: 'To calculate the projection of one vector onto another or to find the angle between them.',
            howToApply: 'Multiply corresponding components and sum the results.'
          }
        ],
        examples: [
          {
            problem: 'Find dot product of a = [1, 2] and b = [3, 4]',
            solution: 'a · b = (1*3) + (2*4) = 3 + 8 = 11'
          }
        ]
      },
      {
        id: 'cross-product',
        title: 'Cross Product',
        description: 'Vector product in 3D.',
        content: 'The cross product of two vectors in 3D space results in a vector that is perpendicular to both.',
        formulas: [
          {
            name: 'Cross Product Magnitude',
            formula: '|a × b| = |a||b|sin(θ)',
            whenToUse: 'To find the area of a parallelogram or a vector perpendicular to a plane.',
            howToApply: 'Multiply magnitudes by the sine of the angle between them.'
          }
        ],
        examples: [
          {
            problem: 'Find |a × b| if |a|=5, |b|=4, θ=30°',
            solution: '5 * 4 * sin(30°) = 20 * 0.5 = 10'
          }
        ]
      },
      {
        id: 'unit-vectors',
        title: 'Unit Vectors',
        description: 'Vectors with magnitude 1.',
        content: 'A unit vector is a vector that has a magnitude of 1. It is used to specify direction without regard to length.',
        formulas: [
          {
            name: 'Normalization',
            formula: 'û = v / |v|',
            whenToUse: 'To find a unit vector in the same direction as vector v.',
            howToApply: 'Divide each component of the vector by its magnitude.'
          }
        ],
        examples: [
          {
            problem: 'Find unit vector for v = [3, 4]',
            solution: '|v| = 5. û = [3/5, 4/5] = [0.6, 0.8]'
          }
        ]
      }
    ]
  },
  {
    id: 'advanced',
    title: 'Advanced Topics',
    icon: Info,
    topics: [
      {
        id: 'complex-numbers',
        title: 'Complex Numbers',
        description: 'Numbers involving the imaginary unit i.',
        content: 'Complex numbers are expressed in the form a + bi, where a and b are real numbers and i is the imaginary unit (√-1).',
        formulas: [
          {
            name: 'Imaginary Unit',
            formula: 'i² = -1',
            whenToUse: 'When solving equations that have no real roots, like x² + 1 = 0.',
            howToApply: 'Treat i as a variable during algebraic operations, but replace i² with -1 whenever it appears.'
          }
        ],
        examples: [
          {
            problem: 'Multiply (2 + 3i)(1 - i)',
            solution: '2(1) - 2i + 3i - 3i² = 2 + i - 3(-1) = 2 + i + 3 = 5 + i'
          }
        ]
      },
      {
        id: 'advanced-statistics',
        title: 'Advanced Statistics',
        description: 'Standard Deviation and Variance.',
        content: 'Advanced statistics involves measures of spread, which describe how much the data values vary from the mean.',
        formulas: [
          {
            name: 'Sample Variance',
            formula: 's² = Σ(x - x̄)² / (n - 1)',
            whenToUse: 'When you want to measure the spread of a sample data set.',
            howToApply: '1. Find the mean. 2. Subtract the mean from each value and square the result. 3. Sum these squares. 4. Divide by (n-1).'
          },
          {
            name: 'Standard Deviation',
            formula: 'σ = √Variance',
            whenToUse: 'To find the average distance of data points from the mean in the original units.',
            howToApply: 'Take the square root of the variance.'
          }
        ],
        examples: [
          {
            problem: 'Find variance of {2, 4, 6}.',
            solution: '1. Mean = 4. 2. Squares: (2-4)²=4, (4-4)²=0, (6-4)²=4. 3. Sum = 8. 4. Variance = 8/(3-1) = 4.'
          }
        ]
      },
      {
        id: 'polar-coordinates',
        title: 'Polar Coordinates',
        description: 'Graphing with radius and angle.',
        content: 'Polar coordinates represent a point in a plane by its distance from the origin (r) and its angle from the positive x-axis (θ).',
        formulas: [
          {
            name: 'Polar to Rectangular',
            formula: 'x = r cos(θ), y = r sin(θ)',
            whenToUse: 'When converting from (r, θ) to (x, y).',
            howToApply: 'Multiply the radius by the cosine and sine of the angle.'
          }
        ],
        examples: [
          {
            problem: 'Convert (r=2, θ=60°) to (x, y).',
            solution: 'x = 2 cos(60°) = 1, y = 2 sin(60°) = √3 ≈ 1.73'
          }
        ]
      },
      {
        id: 'differential-equations',
        title: 'Differential Equations',
        description: 'Equations involving derivatives.',
        content: 'A differential equation is an equation that relates one or more unknown functions and their derivatives.',
        formulas: [
          {
            name: 'Separable Equations',
            formula: 'dy/dx = g(x)h(y)',
            whenToUse: 'When the variables can be separated on opposite sides of the equation.',
            howToApply: '1. Separate variables: dy/h(y) = g(x)dx. 2. Integrate both sides. 3. Solve for y if possible.'
          }
        ],
        examples: [
          {
            problem: 'Solve dy/dx = 2x',
            solution: '∫ dy = ∫ 2x dx → y = x² + C'
          }
        ]
      }
    ]
  }
];

interface Props {
  isDark: boolean;
}

export default function Tutorials({ isDark }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSection, setSelectedSection] = useState<TutorialSection | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<TutorialTopic | null>(null);

  const filteredSections = TUTORIAL_DATA.filter(section => 
    section.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    section.topics.some(topic => 
      topic.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      topic.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  const handleBack = () => {
    if (selectedTopic) {
      setSelectedTopic(null);
    } else if (selectedSection) {
      setSelectedSection(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-500">
            <BookOpen size={24} />
            <span className="text-xs font-bold uppercase tracking-[0.2em]">Learning Hub</span>
          </div>
          <h2 className="text-4xl font-serif italic">Tutorials & Help</h2>
          <p className="opacity-60 max-w-lg">
            Master mathematical concepts with detailed explanations, formula guides, and step-by-step applications.
          </p>
        </div>

        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 opacity-40 group-focus-within:opacity-100 transition-opacity" size={18} />
          <input 
            type="text"
            placeholder="Search topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={cn(
              "pl-12 pr-6 py-3 rounded-2xl border-2 bg-transparent focus:outline-none transition-all w-full md:w-64",
              isDark ? "border-white/10 focus:border-white/30" : "border-black/5 focus:border-black/20"
            )}
          />
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!selectedSection && !selectedTopic ? (
          <motion.div 
            key="grid"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {filteredSections.map((section) => (
              <button
                key={section.id}
                onClick={() => setSelectedSection(section)}
                className={cn(
                  "p-8 rounded-[2rem] border text-left transition-all hover:scale-[1.02] active:scale-[0.98] group relative overflow-hidden",
                  isDark ? "bg-[#111] border-white/10 hover:border-white/20" : "bg-white border-black/5 hover:border-black/10 shadow-xl shadow-black/5"
                )}
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center mb-6 transition-colors",
                  isDark ? "bg-white/5 group-hover:bg-white/10" : "bg-black/5 group-hover:bg-black/10"
                )}>
                  <section.icon size={24} className="text-indigo-500" />
                </div>
                <h3 className="text-2xl font-serif italic mb-2">{section.title}</h3>
                <p className="text-sm opacity-60 mb-6">{section.topics.length} detailed topics available</p>
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-indigo-500">
                  Explore Topics <ChevronRight size={14} />
                </div>
              </button>
            ))}
          </motion.div>
        ) : selectedSection && !selectedTopic ? (
          <motion.div 
            key="topics"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <button 
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
            >
              <ArrowRight className="rotate-180" size={16} /> Back to Hub
            </button>
            
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                <selectedSection.icon size={24} className="text-indigo-500" />
              </div>
              <h3 className="text-3xl font-serif italic">{selectedSection.title} Topics</h3>
            </div>

            <div className="grid gap-4">
              {selectedSection.topics.map((topic) => (
                <button
                  key={topic.id}
                  onClick={() => setSelectedTopic(topic)}
                  className={cn(
                    "p-6 rounded-3xl border text-left transition-all flex items-center justify-between group",
                    isDark ? "bg-[#111] border-white/10 hover:border-white/20" : "bg-white border-black/5 hover:border-black/10 shadow-md"
                  )}
                >
                  <div className="space-y-1">
                    <h4 className="text-lg font-medium">{topic.title}</h4>
                    <p className="text-sm opacity-60">{topic.description}</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/0 group-hover:bg-indigo-500/10 flex items-center justify-center transition-colors">
                    <ChevronRight size={20} className="text-indigo-500 opacity-0 group-hover:opacity-100 transition-all" />
                  </div>
                </button>
              ))}
            </div>
          </motion.div>
        ) : selectedTopic ? (
          <motion.div 
            key="content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-10"
          >
            <button 
              onClick={handleBack}
              className="flex items-center gap-2 text-sm font-medium opacity-60 hover:opacity-100 transition-opacity"
            >
              <ArrowRight className="rotate-180" size={16} /> Back to {selectedSection?.title}
            </button>

            <div className="space-y-4">
              <h3 className="text-4xl font-serif italic">{selectedTopic.title}</h3>
              <p className="text-xl opacity-80 leading-relaxed max-w-3xl">
                {selectedTopic.content}
              </p>
            </div>

            {/* Formulas Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-indigo-500">
                <Sigma size={20} />
                <h4 className="text-xs font-bold uppercase tracking-widest">Formula Guide</h4>
              </div>
              
              <div className="grid gap-6">
                {selectedTopic.formulas.map((f, i) => (
                  <div 
                    key={i}
                    className={cn(
                      "p-8 rounded-[2.5rem] border overflow-hidden relative",
                      isDark ? "bg-[#111] border-white/10" : "bg-white border-black/5 shadow-xl"
                    )}
                  >
                    <div className="grid md:grid-cols-[1fr,1.5fr] gap-8">
                      <div className="space-y-6">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-2 block">Formula Name</span>
                          <h5 className="text-2xl font-serif italic">{f.name}</h5>
                        </div>
                        <div className={cn(
                          "p-6 rounded-2xl font-mono text-xl flex items-center justify-center text-center",
                          isDark ? "bg-white/5" : "bg-black/5"
                        )}>
                          {f.formula}
                        </div>
                      </div>

                      <div className="space-y-6">
                        <div className="flex gap-4">
                          <div className="shrink-0 w-8 h-8 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                            <Info size={16} />
                          </div>
                          <div>
                            <span className="text-xs font-bold uppercase tracking-widest opacity-40 mb-1 block">When to choose this?</span>
                            <p className="text-sm opacity-80">{f.whenToUse}</p>
                          </div>
                        </div>

                        <div className="flex gap-4">
                          <div className="shrink-0 w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-500">
                            <CheckCircle2 size={16} />
                          </div>
                          <div>
                            <span className="text-xs font-bold uppercase tracking-widest opacity-40 mb-1 block">How to apply?</span>
                            <p className="text-sm opacity-80">{f.howToApply}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Examples Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-2 text-amber-500">
                <Lightbulb size={20} />
                <h4 className="text-xs font-bold uppercase tracking-widest">Worked Examples</h4>
              </div>

              <div className="grid gap-4">
                {selectedTopic.examples.map((ex, i) => (
                  <div 
                    key={i}
                    className={cn(
                      "p-6 rounded-3xl border",
                      isDark ? "bg-white/5 border-white/10" : "bg-black/5 border-black/5"
                    )}
                  >
                    <div className="font-medium mb-2">Problem: {ex.problem}</div>
                    <div className="text-sm opacity-70">Solution: {ex.solution}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
