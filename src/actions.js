import { getInputOption, getSettingOption, getViewOption, SETTINGS } from './choices.js'
import { AUDIO, SOLO } from './multiview.js'
import { loadRoutes, saveRoutes } from './routeFile.js'

/** @param {import('./main.js').default} self */
export function getActions(self) {
	const { device } = self
	const source = getInputOption(device, 'source', 'Source')
	const view = getViewOption(device, 'destination', 'View')
	const label = (value) => ({ type: 'textinput', id: 'label', label: 'New label', default: value, useVariables: true })
	const filePath = (id, label) => ({ type: 'textinput', id, label, default: 'C:\\VideoHub.txt', useVariables: true })
	const index = (value) => Number(value) - 1

	const actions = {
		rename_destination: {
			name: 'Rename view',
			options: [view, label('View name')],
			callback: ({ options }) => device.renameView(index(options.destination), options.label),
		},
		rename_source: {
			name: 'Rename source',
			options: [source, label('Src name')],
			callback: ({ options }) => device.renameInput(index(options.source), options.label),
		},
		route: {
			name: 'Route',
			options: [source, view],
			callback: ({ options }) => device.route(index(options.destination), index(options.source)),
		},
		route_routed: {
			name: 'Route the source of another view',
			options: [getViewOption(device, 'source_routed_to_destination', 'View to take the source from'), view],
			callback: ({ options }) => {
				const input = device.routes[index(options.source_routed_to_destination)]
				if (input !== undefined) device.route(index(options.destination), input)
			},
		},
		route_to_previous: {
			name: 'Return to previous route',
			options: [view],
			callback: ({ options }) => device.routePrevious(index(options.destination)),
		},
		select_destination: {
			name: 'Select view',
			options: [view],
			callback: ({ options }) => {
				device.selected = index(options.destination)
				self.updateSelection()
			},
		},
		route_source: {
			name: 'Route source to selected view',
			description: 'With take enabled in the connection settings, the route waits for the Take action',
			options: [source],
			callback: ({ options }) => {
				if (self.config.take) device.queued = { view: device.selected, input: index(options.source) }
				else device.route(device.selected, index(options.source))
				self.updateSelection()
			},
		},
		take: {
			name: 'Take',
			options: [],
			callback: () => {
				device.take()
				self.updateSelection()
			},
		},
		clear: {
			name: 'Clear',
			options: [],
			callback: () => {
				device.queued = undefined
				self.updateSelection()
			},
		},
		load_route_from_file: {
			name: 'Load Routes File',
			options: [filePath('source_file', 'Source File')],
			callback: async ({ options }) => {
				try {
					const routes = await loadRoutes(options.source_file)
					device.routeAll(routes)
					self.log('info', `${routes.size} routes loaded from ${options.source_file}`)
				} catch (err) {
					self.log('error', `Could not load routes: ${err.message}`)
				}
			},
		},
		store_route_in_file: {
			name: 'Save Routes File',
			options: [filePath('destination_file', 'Destination File')],
			callback: async ({ options }) => {
				try {
					const count = await saveRoutes(options.destination_file, device.routes)
					self.log('info', `${count} routes saved to ${options.destination_file}`)
				} catch (err) {
					self.log('error', `Could not save routes: ${err.message}`)
				}
			},
		},
		route_solo: {
			name: 'Select SOLO source',
			options: [source],
			callback: ({ options }) => device.route(SOLO, index(options.source)),
		},
		route_audio: {
			name: 'Select AUDIO source',
			options: [source],
			callback: ({ options }) => device.route(AUDIO, index(options.source)),
		},
	}

	for (const setting of SETTINGS) {
		const [id, name] = setting.action
		actions[id] = {
			name,
			options: [getSettingOption(setting)],
			callback: ({ options }) => device.set(setting.setting, options.setting),
		}
	}
	return actions
}
