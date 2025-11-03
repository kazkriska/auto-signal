//! Mount the controllers folder outside the signal-sdk/ (inside the contnr)
//  The custom functions and wrappers should be isolated from the sdk package for SOC

// const { SignalCli } = require('../signal-sdk/dist/SignalCli');
import 'dotenv/config'
import { SignalCli } from '../signal-sdk/dist/SignalCli.js';

const phoneNumber = process.env.HIDDEN_DELLA_CLI
// const recipientNumber = process.env.PUBLIC_KOHST_PHN

const messageHandler = (message) => {

  if (message.envelope.sourceNumber === phoneNumber) return;

  // only process if dataMessage exists
  const dataMsg = message.envelope.dataMessage;
  if (!dataMsg) return;

  // ignore group messages
  if (dataMsg.groupInfo) return;

  // log regular text messages
  if (dataMsg.message) {
    console.log(`   - Message received from ${message.envelope.sourceNumber || 'Unknown'}`);
    console.log(`     ${dataMsg.message}`);
    console.log('---\n');
  }

};

const signal = new SignalCli(phoneNumber)

try {
  console.log('1. Connecting to signal-cli...');
  await signal.connect();
  console.log('   - Connected successfully!\n');

  console.log('2. Getting version information...');
  const version = await signal.getVersion();
  console.log(`   - signal-cli version: ${version.version}\n`);

  console.log('3. Listening for new messages now...');
  signal.on('message', messageHandler)


} catch (error) {
  console.error(error)
}


// Handle process termination gracefully
process.on('SIGINT', async () => {
  console.log('\nReceived SIGINT, shutting down gracefully...');
  signal.off('message', messageHandler)
  await signal.gracefulShutdown();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\nReceived SIGTERM, shutting down gracefully...');
  signal.off('message', messageHandler)
  await signal.gracefulShutdown();
  process.exit(0);
});
