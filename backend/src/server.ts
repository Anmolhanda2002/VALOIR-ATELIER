import { assertProductionConfig, config } from './config';
import { connectDatabase, disconnectDatabase } from './db/connection';
import { seedDatabase } from './db/seed';
import { recoverInterruptedJobs } from './services/jobs';
import { aiStatus } from './services/ai';
import { isEmailConfigured } from './services/email';
import { createApp } from './app';

async function main() {
  assertProductionConfig();
  await connectDatabase();
  await seedDatabase();
  await recoverInterruptedJobs();

  const app = createApp();
  const server = app.listen(config.port, () => {
    const ai = aiStatus();
    console.log('\n======================================================');
    console.log('  VALOIR ATELIER · API SERVER');
    console.log('======================================================');
    console.log(`  Environment:  ${config.nodeEnv}`);
    console.log(`  App (web):    http://localhost:${config.port}/app`);
    console.log(`  Admin:        http://localhost:${config.port}/admin`);
    console.log(`  Health:       http://localhost:${config.port}/health`);
    console.log(`  AI images:    ${ai.images}${ai.images === 'live' ? ` (${ai.models.image})` : ''}`);
    console.log(`  AI try-on:    ${ai.tryOn}${ai.tryOn === 'live' ? ` (${ai.models.tryOn})` : ''}`);
    console.log(`  AI language:  ${ai.language}${ai.language === 'live' ? ` (${ai.models.language})` : ''}`);
    console.log(`  Email:        ${isEmailConfigured() ? 'SMTP' : 'not configured (codes print to this console)'}`);
    console.log('======================================================\n');
  });

  const shutdown = (signal: string) => {
    console.log(`\n${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDatabase().catch(() => undefined);
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  console.error('\n[fatal] Server failed to start:\n', err?.message || err);
  process.exit(1);
});
