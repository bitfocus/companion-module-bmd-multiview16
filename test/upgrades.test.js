import assert from 'node:assert/strict'
import { test } from 'node:test'
import { UpgradeScripts } from '../src/upgrades.js'

const value = (v) => ({ isExpression: false, value: v })

test('inputs and views are numbered from 1', () => {
	const { updatedActions, updatedFeedbacks } = UpgradeScripts[1](
		{ currentConfig: {} },
		{
			config: null,
			actions: [
				{ actionId: 'route', options: { source: value('0'), destination: value(15) } },
				{ actionId: 'set_layout', options: { setting: value('2x2') } },
				{ actionId: 'route_source', options: { source: { isExpression: true, value: '3' } } },
			],
			feedbacks: [{ feedbackId: 'input_bg', options: { input: value(2), output: value('3') } }],
		},
	)
	assert.deepEqual(
		updatedActions.map((a) => a.options),
		[{ source: value(1), destination: value(16) }],
	)
	assert.deepEqual(updatedFeedbacks[0].options, { input: value(3), output: value(4) })
})
