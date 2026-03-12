const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

function analyzeText(text) {
  let score = 0;
  let reasons = [];

  const keywords = ["urgent", "verify", "login", "password", "bank", "update"];
  keywords.forEach(word => {
    if (text.toLowerCase().includes(word)) {
      score += 20;
      reasons.push(`Contains suspicious keyword: "${word}"`);
    }
  });

  if (text.includes("http://")) {
    score += 20;
    reasons.push("Uses insecure HTTP link");
  }

  if (text.includes("bit.ly") || text.includes("tinyurl")) {
    score += 20;
    reasons.push("Uses URL shortener");
  }

  let risk = "Low";
  if (score >= 40) risk = "Medium";
  if (score >= 70) risk = "High";

  return { risk, score, reasons };
}

app.post("/analyze", (req, res) => {
  const { text } = req.body;
  const result = analyzeText(text || "");
  res.json(result);
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
