import { GearApi } from '@gear-js/api';

async function main() {
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  const blockHash = '0x57b32520379706cc925b6957bd9a1521e962b677aa8f457034bda3d047c875ca';
  const allEvents = await api.query.system.events.at(blockHash);

  allEvents.forEach((record) => {
    const { event } = record;
    console.log(`Event: ${event.section}.${event.method}`, event.data.toHuman());
  });
  process.exit(0);
}

main();
