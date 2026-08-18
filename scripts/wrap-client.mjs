import { readFile, writeFile } from 'node:fs/promises'

const path = new URL('../lib/client.js', import.meta.url)
const source = await readFile(path, 'utf8')

// The DSH Web runner evaluates client halves through its ModuleLoader rather
// than as a browser <script>. tsdown gives us a self-contained ESM bundle;
// convert only the final export into the loader envelope expected by DSH.
const marker = /\nexport \{([^}]+)\};?\s*(?:\/\/#[^\n]*)?\s*$/
const match = source.match(marker)
if (match === null) throw new Error('dsh-bookmark client bundle has no expected export list')
const names = match[1].split(',').map((name) => name.trim()).filter(Boolean)
const body = source.replace(marker, '\n')
const assignments = names.map((name) => `    exports.${name} = ${name};`).join('\n')
const wrapped = `window.__ModuleLoader__.load({
  id: "dsh-bookmark",
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
${body.split('\n').map((line) => `    ${line.replace(/^\t+/, (tabs) => '  '.repeat(tabs.length))}`).join('\n')}
${assignments}
    return module.exports;
  }
});
`
await writeFile(path, wrapped)
