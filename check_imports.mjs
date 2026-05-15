import fs from 'fs';

async function checkImports(file) {
    const buffer = fs.readFileSync(file);
    const mod = await WebAssembly.compile(buffer);
    const imports = WebAssembly.Module.imports(mod);
    console.log(JSON.stringify(imports, null, 2));
}

checkImports(process.argv[2]);
