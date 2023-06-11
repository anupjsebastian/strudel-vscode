import * as core from '@strudel.cycles/core';
import * as mini from '@strudel.cycles/mini';
import * as webaudio from '@strudel.cycles/webaudio';
import * as tonal from '@strudel.cycles/tonal';

import { controls, repl, evalScope } from '@strudel.cycles/core';
import { getAudioContext, webaudioOutput, initAudioOnFirstClick } from '@strudel.cycles/webaudio';
import { transpiler } from '@strudel.cycles/transpiler';

// const vscode = acquireVsCodeApi();

const ctx = getAudioContext();
initAudioOnFirstClick();
evalScope(controls, core, mini, webaudio, tonal);

const { scheduler, evaluate, start, stop, pause, setCps, setPattern } = repl({
	defaultOutput: webaudioOutput,
	getTime: () => ctx.currentTime,
	transpiler
});

const tune = `await samples('github:tidalcycles/Dirt-Samples/master')
sound("bd!2 hh*2 sd")`;

document.getElementById('strudel-enable').addEventListener('change', event => {
	if (event.target.checked) {
		start();
	} else {
		stop();
	}
});

window.addEventListener('message', event => {
	const message = event.data;
	const isPlayerEnabled = document.getElementById('strudel-enable').checked;

	switch (message.command) {
		case 'play':
			if (isPlayerEnabled) {
				console.log('eval', tune);
				evaluate(tune);
				start();
			}
			break;
		case 'stop':
			stop();
			break;
		}
});
