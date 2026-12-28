import { InstanceStatus, TCPHelper } from '@companion-module/base'

const PORT = 9990
export const INPUT_COUNT = 16
export const VIEW_COUNT = 16
// The solo picture and the embedded audio are routed like views
export const SOLO = 16
export const AUDIO = 17

const MAX_ROUTE_HISTORY = 20

const routeBlock = (output, input) => `VIDEO OUTPUT ROUTING:\n${output} ${input}\n\n`
const oneLine = (label) => String(label).replace(/[\r\n]+/g, ' ')

/** Views and inputs are numbered from 0 here, as in the protocol */
export class MultiView {
	inputs = Array.from({ length: INPUT_COUNT }, (_, i) => `Input ${i + 1}`)
	outputs = [...Array.from({ length: VIEW_COUNT }, (_, i) => `View ${i + 1}`), 'SOLO', 'AUDIO']
	routes = []
	/** Settings as reported by the device, such as 'Layout': '4x4' */
	settings = {}
	selected = 0
	/** @type {{ view: number, input: number } | undefined} */
	queued

	#tcp
	#events
	#history = []
	#buffer = ''
	#block

	/** @param {{ onStatus: Function, onLog: Function, onLabels: Function, onRoutes: Function, onSettings: Function }} events */
	constructor(host, events) {
		this.#events = events
		if (!host) {
			events.onStatus(InstanceStatus.BadConfig, 'Enter the address of the MultiView')
			return
		}
		this.#tcp = new TCPHelper(host, PORT)
		this.#tcp.on('status_change', (status, message) => events.onStatus(status, message))
		this.#tcp.on('error', (err) => events.onStatus(InstanceStatus.ConnectionFailure, err.message))
		this.#tcp.on('connect', () => {
			this.#buffer = ''
			this.#block = undefined
		})
		this.#tcp.on('data', (data) => this.#receive(data.toString()))
	}

	destroy() {
		this.#tcp?.destroy()
	}

	route(output, input) {
		this.#send(routeBlock(output, input))
	}

	/** @param {Map<number, number>} routes input per view */
	routeAll(routes) {
		this.#send([...routes].map(([view, input]) => routeBlock(view, input)).join(''))
	}

	routePrevious(view) {
		const history = this.#history[view] ?? []
		if (history.length < 2 || !this.#tcp?.isConnected) return
		// The device reports the new route, which puts it back on the list
		history.pop()
		this.route(view, history.pop())
	}

	renameInput(input, label) {
		this.#send(`INPUT LABELS:\n${input} ${oneLine(label)}\n\n`)
	}

	renameView(view, label) {
		this.#send(`OUTPUT LABELS:\n${view} ${oneLine(label)}\n\n`)
	}

	set(setting, value) {
		this.#send(`CONFIGURATION:\n${setting}: ${value}\n\n`)
	}

	take() {
		const queued = this.queued
		this.queued = undefined
		if (queued) this.route(queued.view, queued.input)
	}

	#send(message) {
		if (!this.#tcp?.isConnected) {
			this.#events.onLog('warn', 'Not connected, so the command was not sent')
			return
		}
		this.#tcp.sendAsync(message).catch((err) => this.#events.onLog('error', `Send failed: ${err.message}`))
	}

	#receive(text) {
		const lines = (this.#buffer + text).split('\n')
		this.#buffer = lines.pop()
		for (const line of lines.map((l) => l.trim())) {
			if (this.#block) {
				if (line) this.#block.lines.push(line)
				else {
					this.#process(this.#block)
					this.#block = undefined
				}
			} else if (line.endsWith(':')) this.#block = { key: line.slice(0, -1), lines: [] }
			else if (line === 'NAK') this.#events.onLog('warn', 'The MultiView rejected a command')
		}
	}

	#process({ key, lines }) {
		switch (key) {
			case 'MULTIVIEW DEVICE': {
				const model = lines.find((line) => line.startsWith('Model name: '))
				if (model) this.#events.onLog('info', `Connected to a ${model.slice(12)}`)
				break
			}
			case 'INPUT LABELS':
			case 'OUTPUT LABELS': {
				const labels = key === 'INPUT LABELS' ? this.inputs : this.outputs
				for (const [, index, label] of matchLines(lines, /^(\d+) ?(.*)$/)) if (index in labels) labels[index] = label
				this.#events.onLabels()
				break
			}
			case 'VIDEO OUTPUT ROUTING':
				for (const [, output, input] of matchLines(lines, /^(\d+) (\d+)$/)) this.#storeRoute(output, Number(input))
				this.#events.onRoutes()
				break
			case 'CONFIGURATION':
				for (const [, name, value] of matchLines(lines, /^(.+?): (.*)$/)) this.settings[name] = value
				this.#events.onSettings()
				break
		}
	}

	#storeRoute(output, input) {
		this.routes[output] = input
		const history = (this.#history[output] ??= [])
		if (history.at(-1) !== input) history.push(input)
		if (history.length > MAX_ROUTE_HISTORY) history.shift()
	}
}

const matchLines = (lines, regex) => lines.map((line) => regex.exec(line)).filter(Boolean)
