import { combineRgb } from '@companion-module/base'
import { getInputOption, getSettingOption, getViewOption, SETTINGS } from './choices.js'
import { AUDIO, SOLO } from './multiview.js'

const BLACK = combineRgb(0, 0, 0)
const WHITE = combineRgb(255, 255, 255)
export const YELLOW_STYLE = { color: BLACK, bgcolor: combineRgb(255, 255, 0) }
export const WHITE_STYLE = { color: BLACK, bgcolor: WHITE }
export const RED_STYLE = { color: WHITE, bgcolor: combineRgb(255, 0, 0) }

/** @param {import('./main.js').default} self */
export function getFeedbacks(self) {
	const { device } = self
	const input = getInputOption(device, 'input', 'Input')
	const view = getViewOption(device, 'output', 'View')
	const feedback = (name, defaultStyle, options, isActive) => ({
		type: 'boolean',
		name,
		defaultStyle,
		options,
		callback: ({ options }) => isActive(options),
	})
	const shows = (output, number) => device.routes[output] === Number(number) - 1

	const feedbacks = {
		input_bg: feedback('Input is shown in a view', YELLOW_STYLE, [input, view], (options) =>
			shows(Number(options.output) - 1, options.input),
		),
		selected_destination: feedback(
			'View is selected',
			YELLOW_STYLE,
			[view],
			(options) => device.selected === Number(options.output) - 1,
		),
		selected_source: feedback('Input is shown in the selected view', WHITE_STYLE, [input], (options) =>
			shows(device.selected, options.input),
		),
		take: feedback('A route is waiting for take', RED_STYLE, [], () => !!device.queued),
		take_tally_source: feedback(
			'Input is waiting for take in the selected view',
			RED_STYLE,
			[input],
			(options) => device.queued?.input === Number(options.input) - 1 && device.queued.view === device.selected,
		),
		take_tally_dest: feedback(
			'View is waiting for take',
			RED_STYLE,
			[view],
			(options) => device.queued?.view === Number(options.output) - 1,
		),
		solo_source: feedback('Input is the SOLO source', WHITE_STYLE, [input], (options) => shows(SOLO, options.input)),
		audio_source: feedback('Input is the AUDIO source', WHITE_STYLE, [input], (options) => shows(AUDIO, options.input)),
	}

	for (const setting of SETTINGS) {
		const [id, name] = setting.feedback
		feedbacks[id] = feedback(
			name,
			YELLOW_STYLE,
			[getSettingOption(setting)],
			(options) => device.settings[setting.setting] === String(options.setting),
		)
	}
	return feedbacks
}
