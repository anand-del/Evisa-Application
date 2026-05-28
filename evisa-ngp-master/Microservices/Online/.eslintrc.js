module.exports = {
	"root": true,
	"env": {
		"node": true,
		"commonjs": true,
		"es6": true,
		"jquery": false,
		"jest": true,
		"jasmine": true
	},
	"extends": "eslint:recommended",
	"parserOptions": {
		"sourceType": "module",
		"ecmaVersion": "2019"
	},
	"rules": {
		"indent": [
			"warn",
			"tab",
			{ "SwitchCase": 1 }
		],
		"quotes": [
			"warn",
			"double"
		],
		"semi": [
			"error",
			"always"
		],
		"no-var": [
			"error"
		],
		"no-console": [
			"off"
		],
		"no-unused-vars": [
			"warn"
		],
		"no-mixed-spaces-and-tabs": [
			"warn"
		],
		"eol-last": [
			"warn"
		],
		"no-trailing-spaces": [
			"warn"
		],
		"key-spacing": [
			"error"
		],
		"no-multiple-empty-lines": [
			"warn"
		],
		"no-underscore-dangle": [
			"warn"
		],
		"no-undef": [
			"error"
		],
		"object-curly-spacing": [
			"warn",
			"always"
		],
		"valid-jsdoc": [
			"error",
		],
		"require-jsdoc": [
			"error", {
				"require": {
					"FunctionDeclaration": true,
					"MethodDefinition": true,
					"ClassDeclaration": true,
					"ArrowFunctionExpression": true,
					"FunctionExpression": true,
				}
			}
		]
	}
};
