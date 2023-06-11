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

const { evaluate } = repl({
  defaultOutput: webaudioOutput,
  getTime: () => ctx.currentTime,
  transpiler
});

const tune = `await samples('github:tidalcycles/Dirt-Samples/master')
sound("bd!2 hh*2 sd")`;

function play() {
  ctx.resume();
  console.log('eval', tune);
  evaluate(tune);
}

document.getElementById('strudel-play').addEventListener('click', target => play());

window.addEventListener('message', event => {
  const message = event.data;
  switch (message.command) {
      case 'play':
        // not working since html moved in webview view
        // maybe related to autoplay policy
        play();
        break;
  }
});
