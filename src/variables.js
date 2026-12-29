import { AUDIO, INPUT_COUNT, SOLO, VIEW_COUNT } from './multiview.js'

export function getVariables() {
	const variables = {}
	for (let i = 1; i <= INPUT_COUNT; i++) variables[`input_${i}`] = { name: `Label of input ${i}` }
	for (let i = 1; i <= VIEW_COUNT; i++) {
		variables[`output_${i}`] = { name: `Label of view ${i}` }
		variables[`output_${i}_input`] = { name: `Label of input routed to view ${i}` }
	}
	return {
		...variables,
		solo: { name: 'Label of SOLO' },
		solo_input: { name: 'Label of input routed to SOLO' },
		audio: { name: 'Label of AUDIO' },
		solo_audio: { name: 'Label of input routed to AUDIO' },
		selected_destination: { name: 'Label of selected view' },
		selected_source: { name: 'Label of input routed to selected view' },
	}
}

/** @param {import('./multiview.js').MultiView} device */
export function getVariableValues(device) {
	const routed = (output) => device.inputs[device.routes[output]]
	const values = {}
	device.inputs.forEach((label, i) => (values[`input_${i + 1}`] = label))
	for (let i = 0; i < VIEW_COUNT; i++) {
		values[`output_${i + 1}`] = device.outputs[i]
		values[`output_${i + 1}_input`] = routed(i)
	}
	return {
		...values,
		solo: device.outputs[SOLO],
		solo_input: routed(SOLO),
		audio: device.outputs[AUDIO],
		solo_audio: routed(AUDIO),
		selected_destination: device.outputs[device.selected],
		selected_source: routed(device.selected),
	}
}
