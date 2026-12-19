import mongoose from 'mongoose';
import { createApp } from './app.js';
import { createMongoIssueRepository } from './repositories/mongoIssues.js';

export async function startServer(uri, port, { seed = [] } = {}) {
  mongoose.set('bufferCommands', false);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  const repository = createMongoIssueRepository();
  if (seed.length && !(await repository.list()).length) {
    for (const issue of seed) await repository.create(issue);
  }
  const app = createApp(repository, { healthy: () => mongoose.connection.readyState === 1, serveClient: true });
  const server = await new Promise((resolve, reject) => {
    const s = app.listen(port, '127.0.0.1', () => resolve(s));
    s.once('error', reject);
  });
  console.log('IssueFlow API: http://127.0.0.1:' + server.address().port);
  let stopped = false;
  async function stop() {
    if (stopped) return;
    stopped = true;
    await new Promise(resolve => server.close(resolve));
    await mongoose.disconnect();
  }
  return { server, stop };
}
