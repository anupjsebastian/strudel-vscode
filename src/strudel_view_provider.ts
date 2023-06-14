import * as vscode from 'vscode';
import { Log, UpdateStatus, Status } from './extension';

enum MessageType {
	status,
	warning,
	error,
	log,
}

class StrudelViewProvider implements vscode.WebviewViewProvider {

	public static readonly viewType = 'strudel.strudelView';
	private _view?: vscode.WebviewView;
    private log: Log;
    private updateStatus: UpdateStatus;

	constructor(private readonly _extensionUri: vscode.Uri, log: Log, updateStatus: UpdateStatus) {
        this.log = log;
        this.updateStatus = updateStatus;
    }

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

	public updateTune(data: string): void {
		if (this._view) {
			this._view.webview.postMessage({ command: 'update', data });
		}
	}

	public playTune(): void {
		if (this._view) {
            this._view.show();
			this._view.webview.postMessage({ command: 'play' });
		}
	}

	public stopTune(): void {
		if (this._view) {
			this._view.webview.postMessage({ command: 'stop' });
		}
	}

	private handleMessage(msgType: MessageType, msgValue: string): void {
		switch (msgType) {
			case MessageType.status:
				this.updateStatus((<any>Status)[msgValue], true);
				return;
			case MessageType.warning:
				vscode.window.showWarningMessage(msgValue);
				return;
			case MessageType.error:
				vscode.window.showErrorMessage(msgValue);
				return;
			case MessageType.log:
				this.log(msgValue.replace(/^%c/, ''));
		}
	}

	private getWebviewHtml(webview: vscode.Webview): string {
		const scriptPathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'strudel.js');
		const scriptUri = webview.asWebviewUri(scriptPathOnDisk);

		const stylePathMainPath = vscode.Uri.joinPath(this._extensionUri, 'media', 'strudel.css');
		const styleUri = webview.asWebviewUri(stylePathMainPath);

		return `<!DOCTYPE html>
<html lang="en">
	<head>
		<link href="${styleUri}" rel="stylesheet">
	</head>
	<body>
		<main>
			<button class="center" id="strudel-connect">🔌 Connect audio</button>
			<p class="center" id="strudel-info" style="display: none"></p>
		</main>
		<script type="module" src="${scriptUri}"></script>
	</body>
</html>
		`;
	}
}

export default StrudelViewProvider;
