import "dotenv/config";
import connectDatabase from "./config/database.js";
import app from "./app.js";

const host = process.env.HOST || "127.0.0.1";
const port = Number(process.env.PORT) || 5000;

async function startServer() {
  await connectDatabase();

  app.listen(port, host, () => {
    console.log(`TaskFlow API listening at http://${host}:${port}`);
  });
}

startServer().catch((error) => {
  console.error("TaskFlow API failed to start:", error.message);
  process.exitCode = 1;
});
