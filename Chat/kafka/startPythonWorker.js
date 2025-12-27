//ai-agent-be/Chat/kafka/startPythonWorker.js
const { spawn } = require("child_process");
const path = require("path");

function startPythonWorker() {
    const pythonPath = "C:\\Users\\phung\\AppData\\Local\\Programs\\Python\\Python312\\python.exe";
    const scriptPath = path.join(__dirname, "main_async_worker.py");

    const pythonProcess = spawn(pythonPath, ["-u", scriptPath]);

    pythonProcess.stdout.on("data", (data) => {
        console.log(`[Python]: ${data}`);
    });

    pythonProcess.stderr.on("data", (data) => {
        console.error(`[Python Error]: ${data}`);
    });

    pythonProcess.on("close", (code) => {
        console.log(`Python process exited with code ${code}`);
    });
}

module.exports = startPythonWorker;
