import 'dotenv/config';
import { startServer } from './start.js';
const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/issueflow';
const port = Number(process.env.PORT || 5000);
try {
  const { stop } = await startServer(uri, port);
  const shutdown = async () => { await stop(); process.exit(0); };
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
} catch (err) {
  console.error('Could not start IssueFlow. Ensure MongoDB is running and MONGODB_URI is valid, and the port is free.', err.name);
  process.exit(1);
}
