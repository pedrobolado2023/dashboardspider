const fs = require('fs');
const content = fs.readFileSync('sites_list.txt', 'utf16le');
const lines = content.split('\n');
lines.forEach(line => {
  if (line.toLowerCase().includes('wyndham')) {
    console.log(line);
    // Print around it to get ID and URL
    const idx = lines.indexOf(line);
    for (let i = Math.max(0, idx - 5); i <= Math.min(lines.length-1, idx + 10); i++) {
        console.log(lines[i]);
    }
  }
});
