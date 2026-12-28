import { combineRgb } from '@companion-module/base'
import { SETTINGS } from './choices.js'
import { RED_STYLE, WHITE_STYLE, YELLOW_STYLE } from './feedbacks.js'
import { INPUT_COUNT, VIEW_COUNT } from './multiview.js'

const WHITE = combineRgb(255, 255, 255)
const GREY = combineRgb(128, 128, 128)
const BLACK = combineRgb(0, 0, 0)

const button = (name, text, action, feedbacks, { size = 18, color = WHITE, variables = [] } = {}) => ({
	type: 'simple',
	name,
	style: { text, size, color, bgcolor: BLACK },
	steps: [{ down: [action], up: [] }],
	feedbacks,
	localVariables: variables.map((variableName) => ({ variableType: 'simple', variableName, startupValue: 1 })),
})

const local = (name) => ({ isExpression: true, value: `$(local:${name})` })
const numbers = (count, name) => Array.from({ length: count }, (_, i) => ({ name: `${name} ${i + 1}`, value: i + 1 }))

export function getPresets(label) {
	const viewLabel = `$(${label}:output_$(local:view))`
	const inputLabel = `$(${label}:input_$(local:input))`

	const presets = {
		take: button('Take', 'Take', { actionId: 'take', options: {} }, [
			{ feedbackId: 'take', options: {}, style: RED_STYLE },
		]),
		clear: button(
			'Clear',
			'Clear',
			{ actionId: 'clear', options: {} },
			[{ feedbackId: 'take', options: {}, style: { color: WHITE, bgcolor: BLACK } }],
			{ color: GREY },
		),
		selectView: button(
			'Select view',
			viewLabel,
			{ actionId: 'select_destination', options: { destination: local('view') } },
			[
				{ feedbackId: 'selected_destination', options: { output: local('view') }, style: YELLOW_STYLE },
				{ feedbackId: 'take_tally_dest', options: { output: local('view') }, style: RED_STYLE },
			],
			{ variables: ['view'] },
		),
		routeSelected: button(
			'Route source to selected view',
			inputLabel,
			{ actionId: 'route_source', options: { source: local('input') } },
			[
				{ feedbackId: 'selected_source', options: { input: local('input') }, style: WHITE_STYLE },
				{ feedbackId: 'take_tally_source', options: { input: local('input') }, style: RED_STYLE },
			],
			{ variables: ['input'] },
		),
		route: button(
			'Route source to a view',
			inputLabel,
			{ actionId: 'route', options: { source: local('input'), destination: local('view') } },
			[
				{
					feedbackId: 'input_bg',
					options: { input: local('input'), output: local('view') },
					style: YELLOW_STYLE,
				},
			],
			{ variables: ['view', 'input'] },
		),
	}

	const settings = []
	for (const { action, feedback, preset, choices } of SETTINGS)
		for (const { id, preset: value } of choices) {
			const presetId = `${action[0]}_${id}`
			settings.push(presetId)
			presets[presetId] = button(
				preset + value,
				preset + value,
				{ actionId: action[0], options: { setting: id } },
				[{ feedbackId: feedback[0], options: { setting: id }, style: YELLOW_STYLE }],
				{ size: 14 },
			)
		}

	const template = (id, name, presetId, templateVariableName, templateValues, commonVariableValues) => ({
		id,
		name,
		type: 'template',
		presetId,
		templateVariableName,
		templateValues,
		commonVariableValues,
	})
	const inputs = numbers(INPUT_COUNT, 'Input')
	const views = numbers(VIEW_COUNT, 'View')

	return {
		presets,
		structure: [
			{ id: 'settings', name: 'Settings', definitions: settings },
			{
				id: 'selected',
				name: 'Select a view, then a source',
				definitions: [
					{ id: 'takeClear', name: 'Take', type: 'simple', presets: ['take', 'clear'] },
					template('selectView', 'Select view', 'selectView', 'view', views),
					template('routeSelected', 'Route source to selected view', 'routeSelected', 'input', inputs),
				],
			},
			{
				id: 'views',
				name: 'Route to a view',
				definitions: views.map(({ name, value }) =>
					template(`view_${value}`, name, 'route', 'input', inputs, { view: value }),
				),
			},
		],
	}
}
