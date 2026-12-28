import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { loadRoutes, parseRoutes, saveRoutes } from '../src/routeFile.js'

test('routes survive saving and loading', async (t) => {
	const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'multiview-'))
	t.after(() => fs.rm(dir, { recursive: true }))
	const file = path.join(dir, 'routes.txt')
	assert.equal(await saveRoutes(file, [3, 2, 1]), 3)
	assert.deepEqual(
		[...(await loadRoutes(file))],
		[
			[0, 3],
			[1, 2],
			[2, 1],
		],
	)
})

test('reads files from the old module and rejects bad ones', () => {
	const old = '0 5,1 6  : BMD uses zero based indexing\n\nRouting history: \n0  undefined\n'
	assert.deepEqual(
		[...parseRoutes(old)],
		[
			[0, 5],
			[1, 6],
		],
	)
	for (const text of ['', '0', '16 0', '0 16', 'a b']) assert.throws(() => parseRoutes(text), /is not a route/)
})
