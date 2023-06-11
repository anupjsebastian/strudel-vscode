import * as core from '@strudel.cycles/core';
import * as mini from '@strudel.cycles/mini';
import * as webaudio from '@strudel.cycles/webaudio';
import * as tonal from '@strudel.cycles/tonal';

import { controls, repl, evalScope } from '@strudel.cycles/core';
import { getAudioContext, webaudioOutput, initAudioOnFirstClick } from '@strudel.cycles/webaudio';
import { transpiler } from '@strudel.cycles/transpiler';

const vscode = acquireVsCodeApi();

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

document.getElementById('strudel-connect').addEventListener('click', event => {
	setPattern(tune);
	try {
		start();
		vscode.postMessage({
			type: 'status',
			value: 'started'
		});
		event.target.innerText = '✅ Connected';
	} catch (error) {
		vscode.postMessage({
			type: 'error',
			value: error.message
		});
	}
});

window.addEventListener('message', event => {
	const message = event.data;
	switch (message.command) {
		case 'play':
			if (getAudioContext().state === 'running') {
				console.log('eval', tune);
				evaluate(tune);
				start();
				vscode.postMessage({
					type: 'status',
					value: 'playing'
				});		
			} else {
				vscode.postMessage({
					type: 'warning',
					value: 'Please connect audio in the Strudel panel first (explorer tab).'
				});
			}
			break;
		case 'stop':
			stop();
			vscode.postMessage({
				type: 'status',
				value: 'started'
			});		
		break;
		}
});
