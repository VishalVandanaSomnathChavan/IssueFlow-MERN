import 'dotenv/config';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import { startServer } from './start.js';
const seed = [
  {title: 'Handle invalid email input', description: 'Show a helpful validation message before submitting the form.', area: 'Frontend', priority: 'High', status: 'In Progress', assignee: 'Aarav'},
  {title: 'Add pagination to issue history', description: 'Keep long issue lists easy to browse.', area: 'Backend', priority: 'Medium', status: 'Open', assignee: ''},
  {title: 'Prevent duplicate status submissions', description: 'Disable save while an update is pending.', area: 'Frontend', priority: 'High', status: 'Resolved', assignee: 'Isha'},
  {title: 'Verify database connection errors', description: 'Return an actionable error when the database cannot be reached.', area: 'Database', priority: 'Critical', status: 'Open', assignee: 'Vishal'},
  {title: 'Cover empty title validation', description: 'Ensure spaces-only issue titles are rejected.', area: 'Testing', priority: 'Medium', status: 'Resolved', assignee: 'Vishal'},
];
let mongo;
try {
  console.log('Starting temporary MongoDB (first launch downloads a MongoDB binary). Data resets when stopped.');
  mongo = await MongoMemoryServer.create();
  const { stop } = await startServer(mongo.getUri('issueflow_demo'), Number(process.env.PORT || 5000), { seed });
  const shutdown = async () => { await stop(); await mongo.stop(); process.exit(0); };
  process.on('SIGINT', shutdown); process.on('SIGTERM', shutdown);
} catch (err) {
  console.error('Demo MongoDB could not start:', err.message);
  if (mongo) await mongo.stop();
  process.exit(1);
}
