import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
	context.subscriptions.push(
		vscode.commands.registerCommand('strudel.open', () => {
			StrudelPanel.createOrShow(context.extensionUri);
		})
	);

	// context.subscriptions.push(
	// 	vscode.commands.registerCommand('strudel.stop', () => {
	// 		if (StrudelPanel.currentPanel) {
	// 			StrudelPanel.currentPanel.stop();
	// 		}
	// 	})
	// );

	if (vscode.window.registerWebviewPanelSerializer) {
		// Make sure we register a serializer in activation event
		vscode.window.registerWebviewPanelSerializer(StrudelPanel.viewType, {
			async deserializeWebviewPanel(webviewPanel: vscode.WebviewPanel, state: any) {
				console.log(`Got state: ${state}`);
				// Reset the webview options so we use latest uri for `localResourceRoots`.
				webviewPanel.webview.options = getWebviewOptions(context.extensionUri);
				StrudelPanel.revive(webviewPanel, context.extensionUri);
			}
		});
	}
}

function getWebviewOptions(extensionUri: vscode.Uri): vscode.WebviewOptions {
	return {
		// Enable javascript in the webview
		enableScripts: true,

		// And restrict the webview to only loading content from our extension's `media` directory.
		localResourceRoots: [vscode.Uri.joinPath(extensionUri, 'media')]
	};
}

/**
 * Manages cat coding webview panels
 */
class StrudelPanel {
	/**
	 * Track the currently panel. Only allow a single panel to exist at a time.
	 */
	public static currentPanel: StrudelPanel | undefined;

	public static readonly viewType = 'strudel';

	private readonly _panel: vscode.WebviewPanel;
	private readonly _extensionUri: vscode.Uri;
	private _disposables: vscode.Disposable[] = [];

	public static createOrShow(extensionUri: vscode.Uri) {
		const column = vscode.window.activeTextEditor
			? vscode.window.activeTextEditor.viewColumn
			: undefined;

		// If we already have a panel, show it.
		if (StrudelPanel.currentPanel) {
			StrudelPanel.currentPanel._panel.reveal(column);
			return;
		}

		// Otherwise, create a new panel.
		const panel = vscode.window.createWebviewPanel(
			StrudelPanel.viewType,
			'Strudel',
			column || vscode.ViewColumn.One,
			getWebviewOptions(extensionUri),
		);

		StrudelPanel.currentPanel = new StrudelPanel(panel, extensionUri);
	}

	public static revive(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
		StrudelPanel.currentPanel = new StrudelPanel(panel, extensionUri);
	}

	private constructor(panel: vscode.WebviewPanel, extensionUri: vscode.Uri) {
		this._panel = panel;
		this._extensionUri = extensionUri;

		// Set the webview's initial html content
		this._update();

		// Listen for when the panel is disposed
		// This happens when the user closes the panel or when the panel is closed programmatically
		this._panel.onDidDispose(() => this.dispose(), null, this._disposables);

		// Update the content based on view changes
		this._panel.onDidChangeViewState(
			e => {
				if (this._panel.visible) {
					this._update();
				}
			},
			null,
			this._disposables
		);

		// Handle messages from the webview
		this._panel.webview.onDidReceiveMessage(
			message => {
				switch (message.command) {
					case 'alert':
						vscode.window.showErrorMessage(message.text);
						return;
				}
			},
			null,
			this._disposables
		);
	}

	// public stop() {
	// 	// Send a message to the webview webview.
	// 	// You can send any JSON serializable data.
	// 	this._panel.webview.postMessage({ command: 'stop' });
	// }

	public dispose() {
		StrudelPanel.currentPanel = undefined;

		// Clean up our resources
		this._panel.dispose();

		while (this._disposables.length) {
			const x = this._disposables.pop();
			if (x) {
				x.dispose();
			}
		}
	}

	private _update() {
		const webview = this._panel.webview;

		// Vary the webview's content based on where it is located in the editor.
		switch (this._panel.viewColumn) {
			// case vscode.ViewColumn.Two:
			// 	this._updateCode(webview, 'strudel message 2');
			// 	return;

			// case vscode.ViewColumn.Three:
			// 	this._updateCode(webview, 'strudel message 3');
			// 	return;

			// case vscode.ViewColumn.One:
			default:
				this._updateCode(webview, 'strudel message');
				return;
		}
	}

	private _updateCode(webview: vscode.Webview, code: string) {
		this._panel.title = 'Strudel panel';
		this._panel.webview.html = this._getHtmlForWebview(webview, code);
	}

	private _getHtmlForWebview(webview: vscode.Webview, code: string) {
		// Local path to main script run in the webview
		const scriptPathOnDisk = vscode.Uri.joinPath(this._extensionUri, 'media', 'strudel.min.js');

		// And the uri we use to load this script in the webview
		const scriptUri = webview.asWebviewUri(scriptPathOnDisk);

		// Local path to css styles
		// const stylesPathMainPath = vscode.Uri.joinPath(this._extensionUri, 'media', 'vscode.css');

		// Uri to load styles into webview
		// const stylesMainUri = webview.asWebviewUri(stylesPathMainPath);

		// Use a nonce to only allow specific scripts to be run
		// const nonce = getNonce();

		return `<!DOCTYPE html>
		<html lang="en">
		  <head>
			<meta charset="UTF-8" />
			<meta name="viewport" content="width=device-width, initial-scale=1.0" />
			<title>Vite Vanilla Strudel REPL</title>
			<script type="module" crossorigin src="${scriptUri}"></script>
		  </head>
		  <body style="margin: 0; background: #222">
			<div style="display: grid; height: 100vh">
			  <textarea
				id="text"
				style="font-size: 2em; border: 0; color: white; background: transparent; outline: none; padding: 20px"
				spellcheck="false"
			  ></textarea>
			</div>
			<button
			  id="start"
			  style="
				position: absolute;
				border-radius: 10px;
				top: 20px;
				right: 20px;
				padding: 20px;
				border: 2px solid white;
				background: transparent;
				color: white;
				cursor: pointer;
			  "
			>
			  evaluate
			</button>
			<div id="output"></div>
			
		  </body>
		</html>
		`;
	}
}

// function getNonce() {
// 	let text = '';
// 	const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
// 	for (let i = 0; i < 32; i++) {
// 		text += possible.charAt(Math.floor(Math.random() * possible.length));
// 	}
// 	return text;
// }