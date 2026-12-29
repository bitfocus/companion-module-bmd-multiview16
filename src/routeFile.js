import fs from 'node:fs/promises'
import { INPUT_COUNT, VIEW_COUNT } from './multiview.js'

const NOTE =
	"  : BMD uses zero based indexing when referencing source and destination so '0' in this file references port '1'.  You may add your own text here after the colon. \n"

/** Files hold "view input" pairs, numbered from 0, up to the first colon. The videohub module uses the same format. */
export function parseRoutes(text) {
	const routes = new Map()
	for (const pair of text.split(':')[0].split(',')) {
		const match = /^\s*(\d+)\s+(\d+)\s*$/.exec(pair)
		if (!match || match[1] >= VIEW_COUNT || match[2] >= INPUT_COUNT) throw new Error(`"${pair.trim()}" is not a route`)
		routes.set(Number(match[1]), Number(match[2]))
	}
	return routes
}

export const loadRoutes = async (path) => parseRoutes(await fs.readFile(path, 'utf8'))

export async function saveRoutes(path, routes) {
	const pairs = Array.from({ length: VIEW_COUNT }, (_, view) => [view, routes[view]]).filter(
		([, input]) => input !== undefined,
	)
	if (!pairs.length) throw new Error('No routes received from the MultiView yet')
	await fs.writeFile(path, pairs.map((pair) => pair.join(' ')).join() + NOTE, 'utf8')
	return pairs.length
}
