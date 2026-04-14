const apiKey = "AIzaSyAsMUv6_LHnRXTDX3bAds9Zd0e-9XL-Cys";
const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    contents: [{ parts: [{ text: "Hello" }] }]
  })
}).then(async res => {
  console.log("Status:", res.status);
  console.log("Body:", await res.json());
}).catch(console.error);
