import * as vscode from 'vscode';

const STRUDEL_FILES_EXT = 'std';

let strudelStatusBar: vscode.StatusBarItem;
let logger: vscode.OutputChannel;

enum MessageType {
	status,
	warning,
	error,
	log,
}

export function activate(context: vscode.ExtensionContext): void {

	const provider = new StrudelViewProvider(context.extensionUri);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(StrudelViewProvider.viewType, provider)
	);

	context.subscriptions.push(vscode.commands.registerCommand('strudel.play', () => {
		provider.updateTune();
		provider.playTune();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.update', () => {
		provider.updateTune();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.stop', () => {
		provider.stopTune();
	}));
	
	strudelStatusBar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
	context.subscriptions.push(strudelStatusBar);
	provider.updateStatus('disconnected');
	strudelStatusBar.show();

	logger = vscode.window.createOutputChannel("Strudel", "strudelLog");
	logger.show();
}

class StrudelViewProvider implements vscode.WebviewViewProvider {

	public static readonly viewType = 'strudel.strudelView';
	private _view?: vscode.WebviewView;

	constructor(private readonly _extensionUri: vscode.Uri) { }

	public resolveWebviewView(webviewView: vscode.WebviewView): void {
		this._view = webviewView;

		webviewView.webview.options = {
			enableScripts: true,
			localResourceRoots: [ this._extensionUri ]
		};

		webviewView.webview.html = this.getWebviewHtml(webviewView.webview);
		webviewView.webview.onDidReceiveMessage(msg => {
			this.handleMessage((<any>MessageType)[msg.type], msg.value);
		});
	}

	private handleMessage(msgType: MessageType, msgValue: string): void {
		switch (msgType) {
			case MessageType.status:
				this.updateStatus(msgValue);
				return;
			case MessageType.warning:
				vscode.window.showWarningMessage(msgValue);
				return;
			case MessageType.error:
				vscode.window.showErrorMessage(msgValue);
				return;
			case MessageType.log:
				logger.appendLine(msgValue.replace(/^%c/, ''));
		}
	}

	public updateTune(): void {
		if (this._view) {
			this._view.webview.postMessage({ command: 'update', data: this.getCode() });
		}
	}

	public playTune(): void {
		if (this._view) {
			this._view.webview.postMessage({ command: 'play' });
		}
	}

	public stopTune(): void {
		if (this._view) {
			this._view.webview.postMessage({ command: 'stop' });
		}
	}

	public updateStatus(status: string) {
		vscode.commands.executeCommand('setContext', 'strudel.status', status);
		const prefix = Array.from('🎵🎶')[Math.floor(Math.random() * 2)];

		switch (status) {
			case 'disconnected':
				strudelStatusBar.text = `${ prefix } Audio disconnected`;
				break;
			case 'started':
				strudelStatusBar.text = `${ prefix } Stopped`;
				break;
			case 'playing':
				strudelStatusBar.text = `${ prefix } Playing ${ this.getActiveFileName() }`;
				break;
			default:
				vscode.window.showErrorMessage('Unknow status');
				break;
		}
	}

	private getActiveFileName(): string {
		const editor = vscode.window.activeTextEditor;
		if (editor) {
			return editor.document.fileName.split('/').pop() || '';
		}
		return '';
	}

	private getCode(): string {
        const editor = vscode.window.activeTextEditor;
		if (editor && editor.document.fileName.split('.').pop() === STRUDEL_FILES_EXT) {
			return editor.document.getText();
		}
		return '';
	}

	private getWebviewHtml(webview: vscode.Webview): string {
		const scriptPathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'strudel.min.js');
		const scriptUri = webview.asWebviewUri(scriptPathOnDisk);

		const stylesPathMainPath = vscode.Uri.joinPath(this._extensionUri, 'media', 'strudel.css');
		const stylesUri = webview.asWebviewUri(stylesPathMainPath);

		return `<!DOCTYPE html>
<html lang="en">
	<head>
		<link href="${stylesUri}" rel="stylesheet">
	</head>
	<body>
		<button id="strudel-connect">🔌 Connect audio</button>
		<script type="module" src="${scriptUri}"></script>
	</body>
</html>
		`;
	}
}
