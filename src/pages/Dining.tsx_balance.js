
import fs from 'fs';

const content = fs.readFileSync('c:/management website/Pasee_frontend/frontend/src/pages/Dining.tsx', 'utf8');

let curly = 0;
let round = 0;
let square = 0;

for (let i = 0; i < content.length; i++) {
    if (content[i] === '{') curly++;
    if (content[i] === '}') curly--;
    if (content[i] === '(') round++;
    if (content[i] === ')') round--;
    if (content[i] === '[') square++;
    if (content[i] === ']') square--;
}

console.log('Curly:', curly);
console.log('Round:', round);
console.log('Square:', square);
