import { InstanceBase, InstanceStatus } from '@companion-module/base'
import { getActions } from './actions.js'
import { getConfigFields } from './config.js'
import { getFeedbacks } from './feedbacks.js'
import { MultiView } from './multiview.js'
import { getPresets } from './presets.js'
import { UpgradeScripts } from './upgrades.js'
import { getVariables, getVariableValues } from './variables.js'

export { UpgradeScripts }

export default class MultiView16Instance extends InstanceBase {
	config = {}
	/** @type {MultiView | undefined} */
	device

	async init(config) {
		await this.configUpdated(config)
	}

	async configUpdated(config) {
		await this.destroy()
		this.config = config

		this.updateStatus(InstanceStatus.Connecting)
		this.device = new MultiView(config.host, {
			onStatus: (status, message) => this.updateStatus(status, message),
			onLog: (level, message) => this.log(level, message),
			onLabels: () => this.#updateLabels(),
			onRoutes: () => this.#updateRoutes(),
			onSettings: () => this.checkAllFeedbacks(),
		})
		this.setVariableDefinitions(getVariables())
		const { structure, presets } = getPresets(this.label)
		this.setPresetDefinitions(structure, presets)
		this.#updateLabels()
	}

	async destroy() {
		this.device?.destroy()
		this.device = undefined
	}

	getConfigFields() {
		return getConfigFields()
	}

	updateSelection() {
		this.setVariableValues(getVariableValues(this.device))
		this.checkFeedbacks('selected_destination', 'selected_source', 'take', 'take_tally_source', 'take_tally_dest')
	}

	#updateRoutes() {
		this.setVariableValues(getVariableValues(this.device))
		this.checkFeedbacks('input_bg', 'selected_source', 'solo_source', 'audio_source')
	}

	#updateLabels() {
		this.setActionDefinitions(getActions(this))
		this.setFeedbackDefinitions(getFeedbacks(this))
		this.setVariableValues(getVariableValues(this.device))
	}
}
