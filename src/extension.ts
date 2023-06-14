import * as vscode from 'vscode';
import StrudelViewProvider from './strudel_view_provider';

export type Log = (message: string) => void;
export type UpdateStatus = (status: Status, shouldWarn: boolean) => void;

export enum Status {
	disconnected,
	connected,
	stopped,
	playing,
}

let strudelStatusBar: vscode.StatusBarItem;
let logger: vscode.OutputChannel;
let status: Status;

export function activate(context: vscode.ExtensionContext): void {
	initLogger();
	initStatusBar();
	updateStatus(Status.disconnected);

	const provider = new StrudelViewProvider(context.extensionUri, log, updateStatus);

	context.subscriptions.push(strudelStatusBar);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(StrudelViewProvider.viewType, provider)
	);

	context.subscriptions.push(vscode.commands.registerCommand('strudel.play', () => {
		if (status === Status.disconnected) {
			showConnectionWarning();
			return;
		}
		provider.updateTune(getCurrentFileContent() || ' ');
		provider.playTune();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.play_selection', () => {
		if (status === Status.disconnected) {
			showConnectionWarning();
			return;
		}
		provider.updateTune(getSelection() || ' ');
		provider.playTune();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.update', () => {
		if (status === Status.disconnected) {
			showConnectionWarning();
			return;
		}
		provider.updateTune(getCurrentFileContent() || ' ');
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.stop', () => {
		if (status === Status.disconnected) {
			showConnectionWarning();
		}
		provider.stopTune();
	}));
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

function updateStatus(_status: Status, shouldWarn: boolean = false) {
	status = _status;
	vscode.commands.executeCommand('setContext', 'strudel.status', Status[status]);

	switch (status) {
		case Status.disconnected:
			if (shouldWarn) {
				showConnectionWarning();
			}
			strudelStatusBar.text = `$(debug-disconnect) Audio disconnected`;
			break;
		case Status.connected:
			strudelStatusBar.text = `$(pass) Audio connected`;
			break;
		case Status.stopped:
			strudelStatusBar.text = `$(mute) Stopped`;
			break;
		case Status.playing:
			strudelStatusBar.text = `$(unmute) Playing ${ getCurrentFileName() || 'unknown tune' }`;
			break;
		default:
			console.error(`Unknow status ${ status }`);
	}
}

function showConnectionWarning() {
	vscode.window.showWarningMessage('Please connect audio in the Strudel panel first (explorer tab).');
}

function getCurrentDocument(): vscode.TextDocument | undefined {
	const activeDocument = vscode.window.activeTextEditor?.document;
	if (activeDocument?.uri.scheme === 'file') {
		return activeDocument;
	} else {
		return vscode.window.visibleTextEditors
			.filter(vte => vte.document.uri.scheme === 'file')[0].document;
	}
}

function getSelection(): string | undefined {
	const editor = vscode.window.activeTextEditor;
	return editor?.document.getText(editor.selection);
}

function getCurrentFileName(): string | undefined {
	return getCurrentDocument()?.fileName.split('/').pop();
}

function getCurrentFileContent(): string | undefined {
	return getCurrentDocument()?.getText();
}
