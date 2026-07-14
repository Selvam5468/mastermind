const fs = require('fs');
const path = require('path');

function replaceInFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  const newContent = content
    .replace(/#ffb3b1/g, '#FFD400')
    .replace(/text-rose-500/g, 'text-[#FFD400]')
    .replace(/bg-rose-500/g, 'bg-[#FFD400]')
    .replace(/border-rose-500/g, 'border-[#FFD400]')
    .replace(/fill-rose-500/g, 'fill-[#FFD400]');
  if (content !== newContent) {
    fs.writeFileSync(filePath, newContent, 'utf8');
    console.log('Updated ' + filePath);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    let fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      replaceInFile(fullPath);
    }
  });
}

walk(path.join(__dirname, 'src', 'components', 'website'));
walk(path.join(__dirname, 'src', 'app'));
