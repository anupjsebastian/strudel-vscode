import * as vscode from 'vscode';
import StrudelViewProvider from './strudel_view_provider';

const STRUDEL_FILES_EXT = 'std';

export type Log = (message: string) => void;
export type SetStatus = (status: Status) => void;

export enum Status {
	disconnected,
	stopped,
	playing,
}

let strudelStatusBar: vscode.StatusBarItem;
let logger: vscode.OutputChannel;

export function activate(context: vscode.ExtensionContext): void {
	initLogger();
	initStatusBar();

	const provider = new StrudelViewProvider(context.extensionUri, log, setStatus);

	context.subscriptions.push(strudelStatusBar);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(StrudelViewProvider.viewType, provider)
	);

	context.subscriptions.push(vscode.commands.registerCommand('strudel.play', () => {
		provider.updateTune(getCode());
		provider.playTune();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.update', () => {
		provider.updateTune(getCode());
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.stop', () => {
		provider.stopTune();
	}));

	setStatus(Status.disconnected);
}

function initLogger() {
	logger = vscode.window.createOutputChannel('Strudel', 'strudelLog');
	logger.show();
}

function initStatusBar() {
	strudelStatusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
	strudelStatusBar.show();
}

function log(message: string) {
	logger.appendLine(message);
}

function setStatus(status: Status) {
	vscode.commands.executeCommand('setContext', 'strudel.status', Status[status]);
	const prefix = Array.from('🎵🎶')[Math.floor(Math.random() * 2)];

	switch (status) {
		case Status.disconnected:
			strudelStatusBar.text = `${ prefix } Audio disconnected`;
			break;
		case Status.stopped:
			strudelStatusBar.text = `${ prefix } Stopped`;
			break;
		case Status.playing:
			strudelStatusBar.text = `${ prefix } Playing ${ getActiveFileName() }`;
			break;
		default:
			console.error(`Unknow status ${ status }`);
	}
}

function getActiveFileName(): string {
	const editor = vscode.window.activeTextEditor;
	if (editor) {
		return editor.document.fileName.split('/').pop() || '';
	}
	return '';
}

function getCode(): string {
	const editor = vscode.window.activeTextEditor;
	if (editor && editor.document.fileName.split('.').pop() === STRUDEL_FILES_EXT) {
		return editor.document.getText();
	}
	return '';
}
