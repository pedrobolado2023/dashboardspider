const { GoogleGenAI } = require("@google/genai");
const fs = require('fs');

if (fs.existsSync('.env')) {
  fs.readFileSync('.env', 'utf8').split('\n').forEach(line => {
    const [k, v] = line.split('=');
    if (k && v) process.env[k.trim()] = v.trim().replace(/^"|"$/g, '');
  });
}

const apiKey = process.env.GEMINI_API_KEY || "AIzaSyC44Aulw8mQ9SgtLIs_N_nk3NXAHQ5sMe0";
const ai = new GoogleGenAI({ apiKey });

async function list() {
  try {
    const response = await ai.models.list();
    const names = response.pageInternal.map(m=>m.name);
    console.log("Flash Models:", names.filter(n=>n.includes('flash')));
  } catch(e) {
    console.error("List Error:", e.name, e.message);
  }
}

list();
