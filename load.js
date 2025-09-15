// load-test-native.js
const http = require("http");
const https = require("https");
const url = require("url");

const TARGET_URL = "http://k8s-nodejsdemogroup-0001dac8b8-1690724912.us-east-1.elb.amazonaws.com/error"; // replace with your URL
const CONCURRENCY = 5; // 1000 concurrent users
const DURATION = 10 * 60 * 1000; // 10 minutes

const parsedUrl = url.parse(TARGET_URL);
const httpModule = parsedUrl.protocol === "https:" ? https : http;

function sendRequest(userId) {
  return new Promise((resolve) => {
    const req = httpModule.get(TARGET_URL, (res) => {
      console.log(`User #${userId} -> ${res.statusCode}`);
      res.on("data", () => {}); // consume data to avoid memory leak
      res.on("end", resolve);
    });

    req.on("error", (err) => {
      console.error(`User #${userId} failed: ${err.message}`);
      resolve();
    });
  });
}

function startUser(userId, endTime) {
  const interval = setInterval(async () => {
    if (Date.now() >= endTime) {
      clearInterval(interval);
      return;
    }
    await sendRequest(userId);
  }, 0); // as fast as possible
}

function startLoadTest() {
  const endTime = Date.now() + DURATION;
  console.log(`Starting load test: ${CONCURRENCY} users for 10 minutes`);

  for (let i = 1; i <= CONCURRENCY; i++) {
    startUser(i, endTime);
  }
}

startLoadTest();
