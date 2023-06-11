import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {

	const provider = new StrudelViewProvider(context.extensionUri);

	context.subscriptions.push(
		vscode.window.registerWebviewViewProvider(StrudelViewProvider.viewType, provider));

	context.subscriptions.push(vscode.commands.registerCommand('strudel.play', () => {
		provider.play();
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

		// webviewView.webview.onDidReceiveMessage(data => {
		// 	switch (data.type) {
		// 		case 'play':
		// 			vscode.window.activeTextEditor?.insertSnippet(new vscode.SnippetString(`#${data.value}`));
		// 			break;
		// 	}
		// });
	}

	public play() {
		if (this._view) {
			console.log('play');
			this._view.webview.postMessage({ command: 'play' });
		}
	}

	public stop() {
		if (this._view) {
			console.log('stop');
			this._view.webview.postMessage({ command: 'stop' });
		}
	}

	private _getHtmlForWebview(webview: vscode.Webview) {
		const scriptPathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'strudel.min.js');
		const scriptUri = webview.asWebviewUri(scriptPathOnDisk);

		// const stylesPathMainPath = vscode.Uri.joinPath(this._extensionUri, 'media', 'vscode.css');
		// const stylesMainUri = webview.asWebviewUri(stylesPathMainPath);

		return `<!DOCTYPE html>
		<html lang="en">
		  <body>
		    <input type="checkbox" id="strudel-enable" name="strudel-enable"/>
			<label for="strudel-enable">Enable player</label>
			<script type="module" src="${scriptUri}"></script>
		  </body>
		</html>`;
	}
}
