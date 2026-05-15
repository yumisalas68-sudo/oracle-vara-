import fs from 'fs';

async function checkExports(file) {
    const buffer = fs.readFileSync(file);
    const mod = await WebAssembly.compile(buffer);
    const exports = WebAssembly.Module.exports(mod);
    console.log(JSON.stringify(exports, null, 2));
}

checkExports(process.argv[2]);
