import * as core from '@strudel.cycles/core'
import * as mini from '@strudel.cycles/mini'
import * as webaudio from '@strudel.cycles/webaudio'
import * as tonal from '@strudel.cycles/tonal'

import { controls, repl, evalScope } from '@strudel.cycles/core';
import { getAudioContext, webaudioOutput, initAudioOnFirstClick } from '@strudel.cycles/webaudio';
import { transpiler } from '@strudel.cycles/transpiler';
import tune from './tune.mjs';

const ctx = getAudioContext();
const input = document.getElementById('text');
input.innerHTML = tune;
initAudioOnFirstClick();

evalScope(
  controls,
  core,
  mini,
  webaudio,
  tonal,
);

const { evaluate } = repl({
  defaultOutput: webaudioOutput,
  getTime: () => ctx.currentTime,
  transpiler,
});
document.getElementById('start').addEventListener('click', () => {
  ctx.resume();
  console.log('eval', input.value);
  evaluate(input.value);
});
