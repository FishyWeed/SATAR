import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import globals from 'globals';
import ts from 'typescript-eslint';

export default ts.config(
	js.configs.recommended,
	...ts.configs.recommended,
	...svelte.configs.recommended,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } }
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts'],
		languageOptions: {
			parserOptions: { projectService: true, extraFileExtensions: ['.svelte'], parser: ts.parser }
		}
	},
	{
		rules: {
			// The app has no base path, so resolve() would not change any link.
			'svelte/no-navigation-without-resolve': 'off',
			'max-lines-per-function': ['warn', { max: 40, skipBlankLines: true, skipComments: true }],
			'max-lines': ['warn', { max: 300, skipBlankLines: true, skipComments: true }],
			'max-depth': ['warn', 3],
			'max-params': ['warn', 4],
			complexity: ['warn', 10]
		}
	},
	{ ignores: ['build/', '.svelte-kit/', '.netlify/', 'drizzle/', 'static/'] }
);
