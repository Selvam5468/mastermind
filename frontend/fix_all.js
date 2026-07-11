const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'app');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // 1. Global Text Rebranding
  content = content.replace(/MU-FI MUSCLE FITNESS STUDIO/g, 'MASTER MIND FITNESS STUDIO');
  content = content.replace(/MU-FI MUSCLE FITNESS/g, 'MASTER MIND');
  content = content.replace(/MU-FI Muscle Fitness Studio/g, 'MASTER MIND Fitness Studio');
  content = content.replace(/MU-FI Muscle Fitness/g, 'MASTER MIND');
  content = content.replace(/MU-FI/g, 'MASTER MIND');
  content = content.replace(/Mu-Fi/g, 'Master Mind');
  content = content.replace(/mu-fi/g, 'master mind');
  content = content.replace(/MUSCLE FITNESS/g, 'FITNESS STUDIO');
  content = content.replace(/Muscle Fitness/g, 'Fitness Studio');
  content = content.replace(/muscle fitness/g, 'fitness studio');

  // 2. Specific fixes for the Register page and similar light-themed elements
  if (filePath.includes('register') || filePath.includes('page.tsx')) {
    content = content.replace(/bg-\[\#EEF2F7\]/g, 'bg-[#1f2229]');
    content = content.replace(/text-\[\#0F172A\]/g, 'text-white');
    content = content.replace(/text-\[\#64748B\]/g, 'text-zinc-400');
    
    // Fix Red to Cyan
    content = content.replace(/text-red-500/g, 'text-[#38bdf8]');
    content = content.replace(/bg-red-500/g, 'bg-[#38bdf8]');
    content = content.replace(/border-red-500/g, 'border-[#38bdf8]');
    content = content.replace(/ring-red-500/g, 'ring-[#38bdf8]');
    content = content.replace(/shadow-red-500/g, 'shadow-[#38bdf8]');
    content = content.replace(/text-red-650/g, 'text-[#38bdf8]');
    content = content.replace(/bg-red-650/g, 'bg-[#0ea5e9]');
    content = content.replace(/active:bg-red-700/g, 'active:bg-[#0284c7]');
    content = content.replace(/border-red-200/g, 'border-[#38bdf8]/30');
    content = content.replace(/bg-red-50/g, 'bg-[#38bdf8]/10');
    content = content.replace(/text-red-700/g, 'text-[#38bdf8]');
  }

  // 3. Fix the Ledger / Invoice Logo (removing hardcoded dimensions and text)
  if (filePath.includes('ledger') || filePath.includes('memberships')) {
    content = content.replace(/invert mix-blend-screen/g, '');
  }

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated: ${filePath}`);
  }
}

function traverseDirectory(dir) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverseDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts') || fullPath.endsWith('.css')) {
      processFile(fullPath);
    }
  });
}

console.log('Starting mass rebranding and theme polish...');
traverseDirectory(directoryPath);
console.log('Done!');
