module.exports = {
  root: 'strudel',
  build: {
    outDir: '../media',
    rollupOptions: {
      input: {
        strudel: './strudel/strudel.html'
      },
      output: {
        entryFileNames: `[name].min.js`
      }
    }
  }
};
