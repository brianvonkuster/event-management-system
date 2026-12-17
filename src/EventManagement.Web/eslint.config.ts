import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import eslintConfigPrettier from 'eslint-config-prettier/flat';
import pluginVue from 'eslint-plugin-vue';

export default defineConfigWithVueTs(
	{ name: 'app/files-to-lint', files: ['**/*.{ts,vue}'] },
	{ name: 'app/files-to-ignore', ignores: ['dist/**'] },

	pluginVue.configs['flat/recommended'],
	vueTsConfigs.recommended,

	{
		name: 'app/rules',
		rules: {
			'vue/block-lang': ['error', { script: { lang: 'ts' } }],
			'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
			'vue/component-api-style': ['error', ['script-setup']],
			'vue/component-name-in-template-casing': ['error', 'PascalCase'],
		},
	},

	// Last, so it can turn off the rules that Prettier covers
	eslintConfigPrettier
);
