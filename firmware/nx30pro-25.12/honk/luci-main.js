'use strict';
'require daeuniverse.service as service';

return service.View.extend({
	app: {
		name: 'honk',
		title: 'Honk',
		other: 'dae',
		defaultConfig: '/etc/honk/config.dae',
		validate: null,
		logIdent: /^honk(-core)?(\[\d+\])?: /
	}
});
