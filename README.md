# Strudel extension for VSCode

A VSCode/VSCodium extension to write and run [Strudel](https://strudel.tidalcycles.org/) tunes for live coding.

## Installation

TBC

## Usage

Once the Strudel extension is installed, you can create or open some tunes. You must name them using the `.std` extension in order to allow the VSCode extension to recognize them.

![](images/explorer.png)

Then click on the `Connect audio` button in the Strudel panel (exporer tab).

![](images/connect.png)

Great! Now you can play, stop or upload your tunes, using the buttons on the upper-right corner.

![](images/play.png) ![](images/stop.png)

You can also use keyboard shortcuts:
- `ctrl-enter`: play, update;
- `ctrl-.`: stop

Those are configurable in VSCode settings.

You can also look at the Output panel for the Strudel console:

![](./images/logs.png)

## Features

- attempt to integrate as well as possible with the VSCode IDE;
- JS and Strudel keywords hightligting;
- Colorized Strudel console.

<!-- ## Extension Settings -->

## Contributing

### Feedback

- issues and suggestion on [Framagit](https://framagit.org/roipoussiere/strudel-vscode/-/issues) (GitLab instance)
- say hello to `@roipoussiere` on the Strudel Discord :)

### Code

```
git clone https://framagit.org/roipoussiere/strudel-vscode
cd strudel-vscode
npm install
```

If you edit `strudel/strudel.js`, you must then build `strudel.min.js`:

    npm run build

then you can test the extension by hitting `F5`, or generate the `.vsix` file:

    npm run pack
