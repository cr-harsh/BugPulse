import app from './app.js';
import connectDB from './config/db.js';
import env from './config/env.js';
import dns from 'dns';

dns.setServers(['8.8.8.8', '1.1.1.1']);


const startServer = async () => {
  await connectDB();

  app.listen(env.port, () => {
    console.log(`BugPulse server running on port ${env.port}`);
    console.log(`Environment: ${env.nodeEnv}`);
  });
};

startServer();
