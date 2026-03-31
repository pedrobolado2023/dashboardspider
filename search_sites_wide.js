const fs = require('fs');
const content = fs.readFileSync('sites_list.txt', 'utf16le');
const lines = content.split('\n');
lines.forEach(line => {
  if (line.includes('Wyndham')) {
    const idx = lines.indexOf(line);
    for (let i = Math.max(0, idx - 1); i <= Math.min(lines.length-1, idx + 5); i++) {
        process.stdout.write(lines[i] + '\n');
    }
  }
});
