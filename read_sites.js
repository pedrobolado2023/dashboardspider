const fs = require('fs');
const content = fs.readFileSync('sites_list.txt', 'utf16le');
console.log(content);
