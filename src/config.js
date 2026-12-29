export function getConfigFields() {
	return [
		{
			type: 'textinput',
			id: 'host',
			label: 'MultiView address',
			width: 6,
			default: '',
			minLength: 1,
		},
		{
			type: 'checkbox',
			id: 'take',
			label: 'Enable take',
			description: '"Route source to selected view" then waits for the Take action',
			width: 6,
			default: false,
		},
	]
}
