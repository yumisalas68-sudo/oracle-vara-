import { GearApi } from '@gear-js/api';

async function main() {
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  const blockHash = '0x8fc2a89fbf39ac3b2beb16642e2ab42ea27eef8b2c27162dc007e3758dc91ee4';
  const allEvents = await api.query.system.events.at(blockHash);

  console.log('Total Events:', allEvents.length);
  allEvents.forEach((record) => {
    const { event } = record;
    console.log(`Event: ${event.section}.${event.method}`, event.data.toHuman());
  });
  process.exit(0);
}

main();
