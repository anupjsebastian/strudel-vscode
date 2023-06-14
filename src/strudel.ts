import * as vscode from 'vscode';
import StrudelView from './strudel_view_provider';

export enum Status {
	disconnected,
	connected,
	stopped,
	playing,
}

class Strudel {
	private strudelView: StrudelView;
	public strudelStatusBar: vscode.StatusBarItem;
	private logger: vscode.OutputChannel;
	private status: Status;
	
	constructor(strudelView: StrudelView) {
		this.strudelView = strudelView;
		this.logger = vscode.window.createOutputChannel('Strudel', 'strudelLog');
		this.strudelStatusBar = vscode.window.createStatusBarItem(
			vscode.StatusBarAlignment.Left, 100);
		this.status = Status.disconnected;
	}

	public init() {
		this.logger.show();
		this.strudelStatusBar.show();
		this.updateStatus(Status.disconnected);

		this.strudelView.onReceiveStatus = message => {
			this.updateStatus((<any>Status)[message]);
			if (this.status === Status.disconnected) {
				this.showConnectionWarning();
			}
		};

		this.strudelView.onReceiveWarning = message => {
			vscode.window.showWarningMessage(message);
		};

		this.strudelView.onReceiveError = message => {
			vscode.window.showErrorMessage(message);
		};

		this.strudelView.onReceiveLog = message => {
			this.logger.appendLine(message.replace(/^%c/, ''));
		};
	}
	
	play() {
		if (this.status === Status.disconnected) {
			this.showConnectionWarning();
			return;
		}
		this.strudelView.updateTune(this.getCurrentFileContent() || ' ');
		this.strudelView.playTune();
	}

	playSelection() {
		if (this.status === Status.disconnected) {
			this.showConnectionWarning();
			return;
		}
		this.strudelView.updateTune(this.getSelection() || ' ');
		this.strudelView.playTune();
	}

	update() {
		if (this.status === Status.disconnected) {
			this.showConnectionWarning();
			return;
		}
		this.strudelView.updateTune(this.getCurrentFileContent() || ' ');
	}

	stop() {
		if (this.status === Status.disconnected) {
			this.showConnectionWarning();
		}
		this.strudelView.stopTune();
	}
	
	public updateStatus(_status: Status) {
		this.status = _status;
		vscode.commands.executeCommand('setContext', 'strudel.status', Status[this.status]);
	
		switch (this.status) {
			case Status.disconnected:
				this.strudelStatusBar.text = `$(debug-disconnect) Audio disconnected`;
				break;
			case Status.connected:
				this.strudelStatusBar.text = `$(pass) Audio connected`;
				break;
			case Status.stopped:
				this.strudelStatusBar.text = `$(mute) Stopped`;
				break;
			case Status.playing:
				this.strudelStatusBar.text = `$(unmute) Playing ${ this.getCurrentFileName() || 'unknown tune' }`;
				break;
			default:
				console.error(`Unknow status ${ this.status }`);
		}
	}
	
	public showConnectionWarning() {
		vscode.window.showWarningMessage('Please connect audio in the Strudel panel first (explorer tab).');
	}
	
	public getCurrentDocument(): vscode.TextDocument | undefined {
		const activeDocument = vscode.window.activeTextEditor?.document;
		if (activeDocument?.uri.scheme === 'file') {
			return activeDocument;
		} else {
			return vscode.window.visibleTextEditors
				.filter(vte => vte.document.uri.scheme === 'file')[0].document;
		}
	}
	
	public getSelection(): string | undefined {
		const editor = vscode.window.activeTextEditor;
		return editor?.document.getText(editor.selection);
	}
	
	public getCurrentFileName(): string | undefined {
		return this.getCurrentDocument()?.fileName.split('/').pop();
	}
	
	public getCurrentFileContent(): string | undefined {
		return this.getCurrentDocument()?.getText();
	}
}

export default Strudel;
