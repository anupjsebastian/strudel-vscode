# strudel README

VSCode extension to write and run Strudel tunes

This is a work in progress.

## Building strudel dependency

```
git clone https://github.com/tidalcycles/strudel.git
cp vite-vanilla-repl.js strudel/packages/core/examples/vite-vanilla-repl/main.js
cd strudel/packages/core/examples/vite-vanilla-repl
pnpm install
pnpm run build
cp dist/assets/index-*.js ../../../../../media/strudel.min.js
```

<!-- ## Features -->

<!-- ## Requirements -->

<!-- ## Extension Settings -->
