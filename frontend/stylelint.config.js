/**
 * Stylelint enforces the machine-checkable parts of ../DESIGN.md:
 * - colours and radii only through tokens
 * - never animate paint-heavy properties (filter, mask, clip-path, box-shadow)
 * - naming of classes and custom properties
 * Blur > 10px on moving elements cannot be expressed as a rule; it is a review item
 * (see src/styles/README.md).
 */
export default {
  extends: ['stylelint-config-standard'],
  plugins: ['stylelint-declaration-strict-value'],
  ignoreFiles: [
    'dist/**',
    '.astro/**',
    'node_modules/**',
    'src/styles/tokens.generated.css',
    'src/styles/edges.generated.css',
  ],
  overrides: [
    {
      files: ['**/*.astro'],
      customSyntax: 'postcss-html',
    },
  ],
  rules: {
    'scale-unlimited/declaration-strict-value': [
      ['/color$/', 'fill', 'stroke', '/radius$/'],
      {
        expandShorthand: true,
        ignoreValues: [
          'currentColor',
          'transparent',
          'inherit',
          'none',
          '0',
          'initial',
          // forced colours: the system's own palette, which no token may stand for
          'CanvasText',
          'Highlight',
          // the shadow colour is always the token --shadow-rgb with a per-level alpha
          '/^rgb\\(var\\(--shadow-rgb\\) \\/ /',
          // highlights are always the light colour token with a per-use alpha
          '/^rgb\\(var\\(--light-rgb\\) \\/ /',
          // the veil of the marker headings: the heading colour with a per-size alpha
          '/^rgb\\(var\\(--heading-rgb\\) \\/ /',
        ],
        ignoreFunctions: false,
        disableFix: true,
        message:
          'Use a token (var(--…)) for colours and radii — see DESIGN.md § Colors and § Shapes',
      },
    ],
    'declaration-property-value-disallowed-list': {
      transition: ['/filter|mask|clip-path|box-shadow/', '/\\ball\\b/'],
      'transition-property': ['/filter|mask|clip-path|box-shadow/', '/\\ball\\b/'],
      'will-change': ['/filter|mask|clip-path|box-shadow/'],
    },
    'selector-class-pattern': [
      '^[a-z][a-z0-9-]*(__[a-z0-9-]+)?(--[a-z0-9-]+)?$',
      { message: 'Class names: lowercase, dashes, optional __element and --modifier' },
    ],
    'custom-property-pattern': [
      '^(swing|stagger|press|album|wave|film|paper|ink|color|tex|light|ambient|shadow|lift|sheet-lift|depth|tilt|edge|tape|font|text|display|leading|tracking|measure|space|section|sheet|dur|ease|loop|sway|breathe|hero|reveal|z|focus|rounded|note|body|ui|strip|ratio|mask|btn|cut|face|flute|gloss|relief|rip|spec|cast|flap|marker|heading|device|object|plastic|hw|washi|peg|table|lamp|desk|letter|board|cinema|picture|print)(-[a-z0-9]+)*$',
      { message: 'Custom property prefix must be one of the DESIGN.md token groups' },
    ],
    // tokens.css legitimately defines the raw palette; everything else must reference it
    'color-no-hex': null,
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global'] }],
    'no-descending-specificity': null,
    'declaration-empty-line-before': null,
    'custom-property-empty-line-before': null,
    'comment-empty-line-before': null,
    'rule-empty-line-before': null,
    'value-keyword-case': ['lower', { ignoreProperties: ['font-family'] }],
    'font-family-name-quotes': 'always-where-recommended',
    'media-feature-range-notation': null,
    'selector-not-notation': null,
    'import-notation': null,
    'property-no-vendor-prefix': null,
    'alpha-value-notation': null,
    'color-function-notation': null,
    'number-max-precision': 4,
  },
};
