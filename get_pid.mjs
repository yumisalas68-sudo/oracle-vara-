import { GearApi } from '@gear-js/api';

async function main() {
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  const blockHash = '0x8fc2a89fbf39ac3b2beb16642e2ab42ea27eef8b2c27162dc007e3758dc91ee4';
  const signedBlock = await api.rpc.chain.getBlock(blockHash);
  const allEvents = await api.query.system.events.at(blockHash);

  allEvents.forEach((record) => {
    const { event, phase } = record;
    if (event.section === 'gear' && event.method === 'ProgramCreated') {
      console.log('Program Created ID:', event.data[0].toHex());
    }
  });
  process.exit(0);
}

main();
