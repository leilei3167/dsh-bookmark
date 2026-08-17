import { readFile, writeFile } from 'node:fs/promises'

const path = new URL('../lib/client.js', import.meta.url)
const source = await readFile(path, 'utf8')

// The DSH Web runner evaluates client halves through its ModuleLoader rather
// than as a browser <script>. tsdown gives us a self-contained ESM bundle;
// convert only the final export into the loader envelope expected by DSH.
const marker = /\nexport \{ apply \};?\s*(?:\/\/#[^\n]*)?\s*$/
if (!marker.test(source)) throw new Error('dsh-bookmark client bundle has no expected apply export')
const body = source.replace(marker, '\n')
const wrapped = `window.__ModuleLoader__.load({
  id: "dsh-bookmark",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
${body.split('\n').map((line) => `    ${line}`).join('\n')}
    exports.apply = apply;
    return module.exports;
  }
});
`
await writeFile(path, wrapped)
