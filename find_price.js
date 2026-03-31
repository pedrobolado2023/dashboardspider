const fs = require('fs');
const content = fs.readFileSync('wyndham_proper_debug.html', 'utf8');
const lines = content.split('\n');
lines.forEach((line, i) => {
  if (line.includes('749,00')) {
    console.log(`Line ${i}: ${line.trim()}`);
  }
});
