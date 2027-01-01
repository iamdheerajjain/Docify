import js from '@eslint/js';
import eslintConfigPrettier from 'eslint-config-prettier';
import boundaries from 'eslint-plugin-boundaries';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      '**/node_modules/**',
      '**/dist/**',
      '**/build/**',
      '**/coverage/**',
      '.agents/**',
      'apps/web/src/components/ui/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        {
          'ts-ignore': true,
          'ts-expect-error': 'allow-with-description',
          'ts-nocheck': true,
          'ts-check': false,
        },
      ],
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../..', '../../*'],
              message: 'Use @/ path alias instead of parent traversal (../../).',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
    plugins: {
      boundaries,
      'react-hooks': reactHooks,
      'jsx-a11y': jsxA11y,
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './apps/web/tsconfig.json',
        },
      },
      'boundaries/include': ['apps/web/src/**/*.{ts,tsx}', 'packages/shared/src/**/*.ts'],
      'boundaries/files': [{ pattern: 'apps/web/src/features/*/index.ts', category: 'entry' }],
      'boundaries/elements': [
        { type: 'web-app-router', pattern: 'apps/web/src/app/router' },
        { type: 'web-app', pattern: 'apps/web/src/app' },
        { type: 'web-layouts', pattern: 'apps/web/src/layouts' },
        {
          type: 'web-feature-page',
          pattern: 'apps/web/src/features/*/pages',
          capture: ['featureName'],
        },
        {
          type: 'web-feature-public',
          pattern: 'apps/web/src/features/@(conversion|tool-catalog)',
          capture: ['featureName'],
        },
        {
          type: 'web-feature',
          pattern: 'apps/web/src/features/*',
          capture: ['featureName'],
        },
        {
          type: 'web-shared',
          pattern: [
            'apps/web/src/components',
            'apps/web/src/hooks',
            'apps/web/src/lib',
            'apps/web/src/constants',
            'apps/web/src/config',
            'apps/web/src/types',
            'apps/web/src/test',
          ],
        },
        { type: 'web-root', pattern: 'apps/web/src' },
        { type: 'shared-pkg', pattern: 'packages/shared/src' },
      ],
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      ...jsxA11y.flatConfigs.recommended.rules,
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: { element: { type: 'web-root' } },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        'web-app',
                        'web-app-router',
                        'web-layouts',
                        'web-shared',
                        'shared-pkg',
                      ],
                    },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-app-router' } },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        'web-app',
                        'web-app-router',
                        'web-layouts',
                        'web-feature-page',
                        'web-shared',
                        'shared-pkg',
                      ],
                    },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-app-router' } },
              allow: {
                to: {
                  element: { types: { anyOf: ['web-feature', 'web-feature-public'] } },
                  file: { categories: 'entry' },
                },
              },
            },
            {
              from: { element: { type: 'web-app' } },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        'web-app',
                        'web-app-router',
                        'web-layouts',
                        'web-shared',
                        'shared-pkg',
                      ],
                    },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-app' } },
              allow: {
                to: {
                  element: { types: { anyOf: ['web-feature', 'web-feature-public'] } },
                  file: { categories: 'entry' },
                },
              },
            },
            {
              from: { element: { type: 'web-layouts' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['web-layouts', 'web-shared', 'shared-pkg'] },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-layouts' } },
              allow: {
                to: {
                  element: { type: 'web-feature-public' },
                  file: { categories: 'entry' },
                },
              },
            },
            {
              from: {
                element: {
                  types: { anyOf: ['web-feature-public', 'web-feature', 'web-feature-page'] },
                },
              },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['web-shared', 'shared-pkg'] },
                  },
                },
              },
            },
            {
              from: {
                element: {
                  types: { anyOf: ['web-feature-public', 'web-feature', 'web-feature-page'] },
                },
              },
              allow: {
                to: {
                  element: { type: 'web-feature-public' },
                  file: { categories: 'entry' },
                },
              },
            },
            {
              from: { element: { type: 'web-feature-public' } },
              allow: {
                to: {
                  element: {
                    type: 'web-feature-public',
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-feature' } },
              allow: {
                to: {
                  element: {
                    type: 'web-feature',
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-feature-page' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['web-feature', 'web-feature-public'] },
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'web-shared' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['web-shared', 'shared-pkg'] },
                  },
                },
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/**/components/**/*.{ts,tsx}'],
    ignores: ['apps/web/src/components/ui/**'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: 'Components must not call fetch directly.' },
        { name: 'XMLHttpRequest', message: 'Components must not use XMLHttpRequest directly.' },
        { name: 'localStorage', message: 'Components must not access localStorage directly.' },
      ],
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "MemberExpression[object.type='MetaProperty'][object.meta.name='import'][object.property.name='meta'][property.name='env']",
          message: 'Components must not read import.meta.env directly.',
        },
      ],
    },
  },
  {
    files: ['apps/api/src/**/*.ts'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
    plugins: {
      boundaries,
    },
    settings: {
      'import/resolver': {
        typescript: {
          alwaysTryTypes: true,
          project: './apps/api/tsconfig.json',
        },
      },
      'boundaries/include': ['apps/api/src/**/*.ts', 'packages/shared/src/**/*.ts'],
      'boundaries/files': [
        { pattern: 'apps/api/src/features/*/index.ts', category: 'entry' },
        { pattern: 'apps/api/src/features/*/*.routes.ts', category: 'routes' },
      ],
      'boundaries/elements': [
        { type: 'api-config', pattern: 'apps/api/src/config' },
        { type: 'api-routes-root', pattern: 'apps/api/src/routes' },
        {
          type: 'api-controllers',
          pattern: 'apps/api/src/features/*/controllers',
          capture: ['featureName'],
        },
        {
          type: 'api-services',
          pattern: 'apps/api/src/features/*/services',
          capture: ['featureName'],
        },
        {
          type: 'api-repositories',
          pattern: 'apps/api/src/features/*/repositories',
          capture: ['featureName'],
        },
        {
          type: 'api-feature-support',
          pattern: [
            'apps/api/src/features/*/schemas',
            'apps/api/src/features/*/types',
            'apps/api/src/features/*/constants',
            'apps/api/src/features/*/utils',
          ],
          capture: ['featureName'],
        },
        {
          type: 'api-feature',
          pattern: 'apps/api/src/features/*',
          capture: ['featureName'],
        },
        { type: 'api-shared-engines', pattern: 'apps/api/src/shared/engines' },
        { type: 'api-shared-storage', pattern: 'apps/api/src/shared/storage' },
        { type: 'api-shared', pattern: 'apps/api/src/shared' },
        { type: 'api-root', pattern: 'apps/api/src' },
        { type: 'shared-pkg', pattern: 'packages/shared/src' },
      ],
    },
    rules: {
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            {
              from: {
                element: {
                  types: { anyOf: ['api-root', 'api-config', 'api-routes-root'] },
                },
              },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        'api-root',
                        'api-config',
                        'api-routes-root',
                        'api-shared-engines',
                        'api-shared-storage',
                        'api-shared',
                        'shared-pkg',
                      ],
                    },
                  },
                },
              },
            },
            {
              from: {
                element: {
                  types: { anyOf: ['api-root', 'api-config', 'api-routes-root'] },
                },
              },
              allow: {
                to: {
                  element: { type: 'api-feature' },
                  file: { categories: 'entry' },
                },
              },
            },
            {
              from: {
                element: { type: 'api-feature' },
                file: { categories: 'entry' },
              },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        'api-feature',
                        'api-controllers',
                        'api-services',
                        'api-repositories',
                        'api-feature-support',
                      ],
                    },
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: {
                element: { type: 'api-feature' },
                file: { categories: 'routes' },
              },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['api-controllers', 'api-feature-support'] },
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: {
                element: { type: 'api-feature' },
                file: { categories: 'routes' },
              },
              allow: {
                to: {
                  element: { types: { anyOf: ['api-shared', 'shared-pkg'] } },
                },
              },
            },
            {
              from: { element: { type: 'api-controllers' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['api-services', 'api-feature-support'] },
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-controllers' } },
              allow: {
                to: {
                  element: { types: { anyOf: ['api-shared', 'shared-pkg'] } },
                },
              },
            },
            {
              from: { element: { type: 'api-services' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['api-repositories', 'api-feature-support'] },
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-services' } },
              allow: {
                to: {
                  element: { types: { anyOf: ['api-shared', 'shared-pkg'] } },
                },
              },
            },
            {
              from: { element: { type: 'api-repositories' } },
              allow: {
                to: {
                  element: {
                    type: 'api-feature-support',
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-repositories' } },
              allow: {
                to: {
                  element: {
                    types: {
                      anyOf: [
                        'api-shared-engines',
                        'api-shared-storage',
                        'api-shared',
                        'shared-pkg',
                      ],
                    },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-feature-support' } },
              allow: {
                to: {
                  element: {
                    type: 'api-feature-support',
                    captured: { featureName: '{{ from.element.captured.featureName }}' },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-feature-support' } },
              allow: {
                to: {
                  element: { types: { anyOf: ['api-shared', 'shared-pkg'] } },
                },
              },
            },
            {
              from: { element: { type: 'api-shared-engines' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['api-shared-engines', 'api-shared', 'shared-pkg'] },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-shared-storage' } },
              allow: {
                to: {
                  element: {
                    types: { anyOf: ['api-shared-storage', 'api-shared', 'shared-pkg'] },
                  },
                },
              },
            },
            {
              from: { element: { type: 'api-shared' } },
              allow: {
                to: {
                  element: { types: { anyOf: ['api-shared', 'api-shared-storage', 'shared-pkg'] } },
                },
              },
            },
          ],
        },
      ],
    },
  },
  {
    files: ['packages/shared/src/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['react', 'react-*', 'express', 'node:*', '@repo/web', '@repo/api'],
              message: 'packages/shared must stay framework- and Node-agnostic.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.{js,mjs,cjs}'],
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
  eslintConfigPrettier,
);
