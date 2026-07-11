const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'app');

const excludeDirs = ['website', 'dashboard', 'fonts'];
const excludeFiles = ['layout.tsx', 'globals.css'];

const replacements = [
  // Backgrounds
  { regex: /bg-gray-50/g, replacement: 'bg-[#1f2229]' },
  { regex: /bg-slate-50/g, replacement: 'bg-[#1f2229]' },
  { regex: /bg-zinc-50/g, replacement: 'bg-[#1f2229]' },
  { regex: /bg-white/g, replacement: 'bg-[#262932]' },
  
  // Borders
  { regex: /border-gray-200/g, replacement: 'border-white/5' },
  { regex: /border-zinc-200/g, replacement: 'border-white/5' },
  { regex: /border-slate-200/g, replacement: 'border-white/5' },
  { regex: /border-gray-300/g, replacement: 'border-white/10' },
  { regex: /border-zinc-300/g, replacement: 'border-white/10' },

  // Text
  { regex: /text-gray-800/g, replacement: 'text-white' },
  { regex: /text-zinc-800/g, replacement: 'text-white' },
  { regex: /text-slate-800/g, replacement: 'text-white' },
  { regex: /text-gray-900/g, replacement: 'text-white' },
  { regex: /text-zinc-900/g, replacement: 'text-white' },
  { regex: /text-slate-900/g, replacement: 'text-white' },
  { regex: /text-gray-600/g, replacement: 'text-zinc-400' },
  { regex: /text-zinc-600/g, replacement: 'text-zinc-400' },
  { regex: /text-slate-600/g, replacement: 'text-zinc-400' },
  { regex: /text-gray-500/g, replacement: 'text-zinc-500' },
  
  // Accents (Amber -> Cyan)
  { regex: /bg-amber-500/g, replacement: 'bg-[#38bdf8]' },
  { regex: /text-amber-500/g, replacement: 'text-[#38bdf8]' },
  { regex: /border-amber-500/g, replacement: 'border-[#38bdf8]' },
  { regex: /hover:bg-amber-600/g, replacement: 'hover:bg-[#0284c7]' },
  { regex: /bg-amber-50/g, replacement: 'bg-[#38bdf8]/10' },
  { regex: /text-amber-600/g, replacement: 'text-[#0ea5e9]' },
  
  // Other interactive states
  { regex: /hover:bg-gray-50/g, replacement: 'hover:bg-white/5' },
  { regex: /hover:bg-zinc-50/g, replacement: 'hover:bg-white/5' },
  { regex: /hover:bg-slate-50/g, replacement: 'hover:bg-white/5' },
  { regex: /hover:bg-gray-100/g, replacement: 'hover:bg-white/5' },
  { regex: /hover:bg-zinc-100/g, replacement: 'hover:bg-white/5' },
];

function processDirectory(dir) {
  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      if (!excludeDirs.includes(file)) {
        processDirectory(fullPath);
      }
    } else if (file.endsWith('.tsx') && !excludeFiles.includes(file)) {
      processFile(fullPath);
    }
  }
}

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;
  
  for (const rep of replacements) {
    content = content.replace(rep.regex, rep.replacement);
  }
  
  // Inject the Topographical background SVG class to the root wrapper if it exists
  // Assuming the root wrapper has min-h-screen
  if (content.includes('min-h-screen') && !content.includes('admin-theme-bg')) {
    content = content.replace(/className="(.*?min-h-screen.*?)"/, 'className="$1 admin-theme-bg text-white"');
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

processDirectory(directoryPath);
console.log('Update complete.');
