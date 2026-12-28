import { CreateConvertToBooleanFeedbackUpgradeScript } from '@companion-module/base'
import { SETTINGS } from './choices.js'

const NUMBER_OPTIONS = ['source', 'destination', 'source_routed_to_destination', 'input', 'output']
const COLOUR_FEEDBACKS = [
	'input_bg',
	'selected_destination',
	'selected_source',
	'take',
	'take_tally_source',
	'take_tally_dest',
	'solo_source',
	'audio_source',
	...SETTINGS.map(({ feedback }) => feedback[0]),
]

/** Inputs and views were numbered from 0 */
function numberFromOne(items) {
	return items.filter(({ options }) => {
		let changed = false
		for (const id of NUMBER_OPTIONS) {
			const option = options[id]
			if (!option || option.isExpression || option.value === '' || Number.isNaN(Number(option.value))) continue
			option.value = Number(option.value) + 1
			changed = true
		}
		return changed
	})
}

// Companion counts how many of these have run, so only ever append to this list
export const UpgradeScripts = [
	CreateConvertToBooleanFeedbackUpgradeScript(Object.fromEntries(COLOUR_FEEDBACKS.map((id) => [id, true]))),

	// 2.0.0
	(_context, { actions, feedbacks }) => ({
		updatedConfig: null,
		updatedActions: numberFromOne(actions),
		updatedFeedbacks: numberFromOne(feedbacks),
	}),
]
