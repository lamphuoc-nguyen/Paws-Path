import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = __dirname;
const SRC_DIR = path.join(ROOT_DIR, 'src');
const OUTPUT_FILE = path.join(ROOT_DIR, 'FE_codebase.md');

const EXCLUDED_DIRS = ['node_modules', 'dist', '.git', 'public'];
const ALLOWED_EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx', '.css', '.html', '.json'];
const EXCLUDED_FILES = ['package-lock.json', 'FE_codebase.md'];

let markdownOutput = '# Frontend Codebase\n\n';

function walkDir(dir) {
    const files = fs.readdirSync(dir);
    
    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);
        
        if (stat.isDirectory()) {
            if (!EXCLUDED_DIRS.includes(file)) {
                walkDir(fullPath);
            }
        } else {
            const ext = path.extname(file);
            if (ALLOWED_EXTENSIONS.includes(ext) && !EXCLUDED_FILES.includes(file)) {
                const relativePath = path.relative(ROOT_DIR, fullPath);
                const content = fs.readFileSync(fullPath, 'utf8');
                
                markdownOutput += `## \`${relativePath.replace(/\\/g, '/')}\`\n\n`;
                markdownOutput += `\`\`\`${ext.substring(1)}\n`;
                markdownOutput += content;
                markdownOutput += `\n\`\`\`\n\n`;
            }
        }
    }
}

// Add important root files first
const rootFiles = ['package.json', 'vite.config.ts', 'tsconfig.json', 'index.html', 'tailwind.config.js'];
for (const file of rootFiles) {
    const fullPath = path.join(ROOT_DIR, file);
    if (fs.existsSync(fullPath)) {
        const content = fs.readFileSync(fullPath, 'utf8');
        const ext = path.extname(file);
        const lang = ext ? ext.substring(1) : 'text';
        markdownOutput += `## \`${file}\`\n\n`;
        markdownOutput += `\`\`\`${lang === 'ts' ? 'typescript' : lang}\n`;
        markdownOutput += content;
        markdownOutput += `\n\`\`\`\n\n`;
    }
}

// Walk through src directory
if (fs.existsSync(SRC_DIR)) {
    walkDir(SRC_DIR);
}

fs.writeFileSync(OUTPUT_FILE, markdownOutput, 'utf8');
console.log(`Generated ${OUTPUT_FILE} successfully!`);
