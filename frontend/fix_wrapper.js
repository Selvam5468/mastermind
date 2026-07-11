const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'app');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Replace bg-zinc-950 auth-theme with explicitly dark grey Tailwind classes
  content = content.replace(/className="min-h-screen bg-zinc-950 auth-theme/g, 'className="min-h-screen bg-[#1f2229] auth-theme admin-theme-bg');
  
  // Also fix any other instances of bg-zinc-950 on main wrappers
  content = content.replace(/className="min-h-screen bg-zinc-950/g, 'className="min-h-screen bg-[#1f2229] admin-theme-bg');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated wrapper in: ${filePath}`);
  }
}

function traverseDirectory(dir) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverseDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx')) {
      processFile(fullPath);
    }
  });
}

console.log('Starting wrapper background fix...');
traverseDirectory(directoryPath);
console.log('Done! Replaced bg-zinc-950 with bg-[#1f2229].');
