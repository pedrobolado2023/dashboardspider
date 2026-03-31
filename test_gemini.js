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

async function test() {
  try {
    console.log("Testing Gemini API...");
    const result = await ai.models.generateContent({
      model: "gemini-1.5-flash",
      contents: "Hello, say hi!"
    });
    console.log("Success! Result:", result.text);
  } catch(e) {
    console.error("Gemini Error:", e.name, e.message);
  }
}

test();
