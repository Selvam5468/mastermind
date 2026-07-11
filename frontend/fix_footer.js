const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'app');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let originalContent = content;

  // Replace footer text with the Wayne Technologies link
  content = content.replace(
    /ALL RIGHTS SECURED ELITE INC\./gi,
    'Developed By <a href="https://waynetechindia.com/" target="_blank" className="text-[#38bdf8] hover:underline">Wayne Technologies</a>'
  );
  
  // Fix weird duplicate Studio if any
  content = content.replace(/FITNESS STUDIO STUDIO/g, 'FITNESS STUDIO');
  content = content.replace(/Fitness Studio Studio/g, 'Fitness Studio');

  if (content !== originalContent) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated Footer in: ${filePath}`);
  }
}

function traverseDirectory(dir) {
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverseDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      processFile(fullPath);
    }
  });
}

console.log('Starting mass footer update...');
traverseDirectory(directoryPath);
console.log('Done! All footers updated to Wayne Technologies.');
