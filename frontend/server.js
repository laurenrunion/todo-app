const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());   // ← add this line

app.use('/api', async (req, res) => {
  const apiUrl = process.env.API_URL || 'http://localhost:5000';
  const response = await fetch(`${apiUrl}${req.url}`, {
    method: req.method,
    headers: { 'Content-Type': 'application/json' },
    body: ['GET', 'HEAD'].includes(req.method) ? undefined : JSON.stringify(req.body),
  });
  const data = await response.json().catch(() => null);
  res.status(response.status).json(data);
});

app.use(express.static(path.join(__dirname, "public")));

app.listen(PORT, () => {
  console.log(`Frontend running at http://localhost:${PORT}`);
});