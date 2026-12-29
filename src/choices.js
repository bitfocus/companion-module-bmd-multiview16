import { VIEW_COUNT } from './multiview.js'

const TRUE_FALSE = [
	{ id: 'true', label: 'True', preset: 'On' },
	{ id: 'false', label: 'False', preset: 'Off' },
]
const same = (...ids) => ids.map((id) => ({ id, label: id, preset: id }))

/** Each has an action and a feedback. `setting` is its name in the protocol. */
export const SETTINGS = [
	{
		setting: 'Solo enabled',
		action: ['set_solo', 'Display SOLO'],
		feedback: ['solo_enabled', 'SOLO display is on or off'],
		preset: 'Display SOLO ',
		choices: TRUE_FALSE,
		default: 'true',
	},
	{
		setting: 'Layout',
		action: ['set_layout', 'Set layout'],
		feedback: ['layout', 'Layout is in use'],
		preset: 'Layout ',
		label: 'Layout',
		choices: same('2x2', '3x3', '4x4'),
		default: '2x2',
	},
	{
		setting: 'Output format',
		action: ['set_format', 'Set output format'],
		feedback: ['output_format', 'Output format is in use'],
		preset: 'Output Format: ',
		label: 'Format',
		choices: same('50i', '50p', '60i', '60p'),
		default: '60p',
	},
	{
		setting: 'Display border',
		action: ['set_border', 'Display border'],
		feedback: ['display_border', 'Borders are on or off'],
		preset: 'Borders ',
		choices: TRUE_FALSE,
		default: 'true',
	},
	{
		setting: 'Display labels',
		action: ['set_labels', 'Display labels'],
		feedback: ['display_labels', 'Labels are on or off'],
		preset: 'Labels ',
		choices: TRUE_FALSE,
		default: 'true',
	},
	{
		setting: 'Display audio meters',
		action: ['set_meters', 'Display audio meters'],
		feedback: ['display_meters', 'Audio meters are on or off'],
		preset: 'Audio Meters ',
		choices: TRUE_FALSE,
		default: 'true',
	},
	{
		setting: 'Display SDI tally',
		action: ['set_tally', 'Display SDI tally'],
		feedback: ['display_tally', 'SDI tally is on or off'],
		preset: 'Tally ',
		choices: TRUE_FALSE,
		default: 'true',
	},
	{
		setting: 'Widescreen SD enable',
		action: ['set_widescreen_sd', 'Widescreen SD enable'],
		feedback: ['widescreen_sd', 'Widescreen SD is on or off'],
		preset: 'Widescreen SD ',
		choices: TRUE_FALSE,
		default: 'true',
	},
]

export const getSettingOption = ({ label = 'Value', choices, default: value }) => ({
	type: 'dropdown',
	id: 'setting',
	label,
	default: value,
	choices: choices.map(({ id, label }) => ({ id, label })),
})

/** Users see and enter numbers from 1 */
const numbered = (names) => names.map((name, i) => ({ id: i + 1, label: `${i + 1}: ${name}` }))

export const getInputOption = (device, id, label) => ({
	type: 'dropdown',
	id,
	label,
	default: 1,
	choices: numbered(device.inputs),
})

export const getViewOption = (device, id, label) => ({
	type: 'dropdown',
	id,
	label,
	default: 1,
	choices: numbered(device.outputs.slice(0, VIEW_COUNT)),
})
