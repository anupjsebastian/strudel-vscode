import * as core from '@strudel.cycles/core';
import * as mini from '@strudel.cycles/mini';
import * as webaudio from '@strudel.cycles/webaudio';
import * as tonal from '@strudel.cycles/tonal';

import { controls, repl as _repl, evalScope } from '@strudel.cycles/core';
import { getAudioContext, webaudioOutput, initAudioOnFirstClick } from '@strudel.cycles/webaudio';
import { transpiler } from '@strudel.cycles/transpiler';

const vscode = acquireVsCodeApi();
const ctx = getAudioContext();

console.defaultLog = console.log.bind(console);
console.logs = [];

console.log = function() {
    console.defaultLog.apply(console, arguments);
    console.logs.push(Array.from(arguments));
	vscode.postMessage({
		type: 'log',
		value: arguments[0]
	});
};

initAudioOnFirstClick();
evalScope(controls, core, mini, webaudio, tonal);

// return: {scheduler, evaluate, start, stop, pause, setCps, setPattern}
const repl = _repl({
	defaultOutput: webaudioOutput,
	getTime: () => ctx.currentTime,
	transpiler
});

let tune = '';

function connect() {
	try {
		repl.setPattern(' ');
		repl.start();
		vscode.postMessage({
			type: 'status',
			value: 'started'
		});
		return true;
	} catch (error) {
		vscode.postMessage({
			type: 'error',
			value: error.message
		});
	}
	return false;
}

function play() {
	if (getAudioContext().state === 'running') {
		console.log('eval', tune);
		try {
			repl.evaluate(tune);
			repl.start();
			vscode.postMessage({
				type: 'status',
				value: 'playing'
			});
			return true;
		} catch (error) {
			vscode.postMessage({
				type: 'error',
				value: error.message
			});
		}
	} else {
		vscode.postMessage({
			type: 'warning',
			value: 'Please connect audio in the Strudel panel first (explorer tab).'
		});
	}
	return false;
}

function stop() {
	try {
		repl.stop();
		vscode.postMessage({
			type: 'status',
			value: 'started'
		});
		return true;
	} catch (error) {
		vscode.postMessage({
			type: 'error',
			value: error.message
		});
	}
	return false;
}

document.getElementById('strudel-connect').addEventListener('click', event => {
	if ( connect(event.target) ) {
		event.target.innerText = '✅ Audio connected';
		event.target.disabled = true;
	}
});

window.addEventListener('message', event => {
	const message = event.data;
	switch (message.command) {
		case 'play':
			play();
			break;
		case 'update':
			tune = message.data;
			play();
			break;
		case 'stop':
			stop();
			break;
		}
});
