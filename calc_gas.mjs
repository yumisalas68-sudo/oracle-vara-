import { GearApi, GearKeyring } from '@gear-js/api';
import fs from 'fs';

async function main() {
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  const wasm = fs.readFileSync('./oracle_prime.wasm');
  const payload = '0x0010358b71e255cbbc9d2d2af8cb47595ca8a9fd30b6b03f25771eaa80b2108e30';
  
  try {
    const gas = await api.rpc.gear.calculateGasForUpload(
      '0x10358b71e255cbbc9d2d2af8cb47595ca8a9fd30b6b03f25771eaa80b2108e30',
      wasm,
      payload,
      0,
      true
    );
    console.log('Gas required:', gas.toHuman());
  } catch (err) {
    console.error('Gas calculation failed:', err);
  }
  process.exit(0);
}

main();
