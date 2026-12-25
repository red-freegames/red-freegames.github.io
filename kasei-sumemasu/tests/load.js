/* index.html のロジック部分（<script> のうち globalThis.__KS__ を作るもの）だけを Node で読む */
const fs = require('fs'), path = require('path'), vm = require('vm');
const h = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8'), s = [...h.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).find(t => t.includes('globalThis.__KS__ ='));
vm.runInThisContext(s, { filename: 'logic' }); module.exports = globalThis.__KS__;
