const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;
const logFile = path.join(__dirname, "logs.json");

// Middleware to parse JSON
app.use(express.json());

// Ensure logs.json exists
if (!fs.existsSync(logFile)) {
  fs.writeFileSync(logFile, "[]", "utf8");
  console.log("✅ Created logs.json");
}

// Serve static files (like index.html)
app.use(express.static(path.join(__dirname)));

// POST /log route
app.post("/log", (req, res) => {
  // Extract IP address
  const ip =
    req.headers["x-forwarded-for"]?.split(",")[0] ||
    req.socket.remoteAddress ||
    "unknown";

  // Build log entry
  const newLog = {
    ...req.body,
    ip: ip,
    timestamp: new Date().toISOString()
  };

  console.log("📥 Incoming log:", newLog);

  // Read existing logs
  fs.readFile(logFile, "utf8", (readErr, data) => {
    let logs = [];

    if (!readErr && data) {
      try {
        logs = JSON.parse(data);
      } catch (parseErr) {
        console.error("❌ Failed to parse logs.json:", parseErr);
      }
    }

    logs.push(newLog);

    // Write updated logs
    fs.writeFile(logFile, JSON.stringify(logs, null, 2), "utf8", (writeErr) => {
      if (writeErr) {
        console.error("❌ Failed to write to logs.json:", writeErr);
        return res.status(500).send("Write error");
      }

      console.log("✅ Log saved to logs.json");
      res.status(200).send("Log saved");
    });
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Logger running at http://localhost:${PORT}`);
});
