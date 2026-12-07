const express = require("express");
const app = express();

// Temporary memory to hold your pending AI questions
let jobs = {};
let jobIdCounter = 1;

// 1. HEALTH CHECK: Lets Jacko AI know the server is alive
app.get("/health", (req, res) => {
  res.json({ ok: true, tier: "Jacko Cloud Master" });
});

// 2. ASK ROUTE: Receives your chat and queues it up
app.get("/ask", (req, res) => {
  try {
    let data = JSON.parse(req.query.d || "{}");
    let jobId = jobIdCounter++;
    
    // Store the job
    jobs[jobId] = { status: "pending" };

    // ==========================================
    // FAKE AI PROCESSING (Replace with Gemini/OpenAI later)
    // ==========================================
    setTimeout(() => {
      jobs[jobId].status = "done";
      
      // A smart-ass dummy reply to prove it works
      if (data.msg.toLowerCase() === "test") {
        jobs[jobId].reply = "Cloud Brain is fully operational, boss. We are completely off Termux now.";
      } else {
        jobs[jobId].reply = `I received your command: "${data.msg}". (This is coming from your new Cloud Server!)`;
      }
    }, 1500); // 1.5 second fake delay to simulate AI thinking

    res.json({ queued: true, id: jobId });
  } catch (err) {
    res.json({ queued: false, error: err.toString() });
  }
});

// 3. POLL ROUTE: The Lua script checks this to get the answer
app.get("/poll", (req, res) => {
  let id = req.query.id;
  let job = jobs[id];
  
  if (!job) return res.json({ ok: false, error: "Job vanished from cloud." });
  
  if (job.status === "done") {
    res.json({ ready: true, ok: true, reply: job.reply });
    delete jobs[id]; // Clean up memory
  } else {
    res.json({ ready: false });
  }
});

// Start the server
const listener = app.listen(process.env.PORT || 3000, () => {
  console.log("Jacko Cloud Brain listening on port " + listener.address().port);
});
