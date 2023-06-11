import * as vscode from 'vscode';

const STRUDEL_FILES_EXT = 'std';

export function activate(context: vscode.ExtensionContext) {

	const provider = new StrudelViewProvider(context.extensionUri);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(StrudelViewProvider.viewType, provider));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.play', () => {
		provider.update();
		provider.play();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.update', () => {
		provider.update();
	}));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.stop', () => {
		provider.stop();
	}));
	
}

class StrudelViewProvider implements vscode.WebviewViewProvider {

	public static readonly viewType = 'strudel.strudelView';

	private _view?: vscode.WebviewView;

	constructor(
		private readonly _extensionUri: vscode.Uri,
	) { }

	public resolveWebviewView(
		webviewView: vscode.WebviewView,
		context: vscode.WebviewViewResolveContext,
		_token: vscode.CancellationToken,
	) {
		this._view = webviewView;

		webviewView.webview.options = {
			enableScripts: true,
			localResourceRoots: [ this._extensionUri ]
		};

		webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

		webviewView.webview.onDidReceiveMessage(data => {
			switch (data.type) {
				case 'status':
					vscode.commands.executeCommand('setContext', 'strudel.status', data.value);
					return;
				case 'warning':
					vscode.window.showWarningMessage(data.value);
					return;
				case 'error':
					vscode.window.showErrorMessage(data.value);
					return;
				}
		});
	}

	public update() {
		if (this._view) {
			this._view.webview.postMessage({ command: 'update', data: this.getCode() });
		}
	}

	public play() {
		if (this._view) {
			this._view.webview.postMessage({ command: 'play' });
		}
	}

	public stop() {
		if (this._view) {
			this._view.webview.postMessage({ command: 'stop' });
		}
	}

	public getCode() {
        const editor = vscode.window.activeTextEditor;
		if (editor && editor.document.fileName.split('.').pop() === STRUDEL_FILES_EXT) {
			return editor.document.getText();
		}
		return null;
	}

	private _getHtmlForWebview(webview: vscode.Webview) {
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
