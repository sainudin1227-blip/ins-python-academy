let runtime;
self.onmessage = async event => {
  let output = '';
  try {
    if (!runtime) {
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.7/full/pyodide.js');
      runtime = await loadPyodide({ indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.27.7/full/' });
    }
    runtime.setStdout({ batched: text => { output += text + '\n'; } });
    runtime.setStderr({ batched: text => { output += text + '\n'; } });
    await runtime.runPythonAsync(event.data);
    self.postMessage({ output });
  } catch (error) {
    self.postMessage({ error: String(error) });
  }
};
