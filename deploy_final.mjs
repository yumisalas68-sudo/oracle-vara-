import { GearApi, GearKeyring } from '@gear-js/api';
import fs from 'fs';

async function deploy() {
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  const keyring = await GearKeyring.fromMnemonic('ketchup swallow peasant blossom world couch vintage flight donate okay tumble derive');
  const wasm = fs.readFileSync('./oracle_prime.wasm');
  
  // No args for New
  const payload = '0x0c4e6577'; 
  
  console.log('Deploying...');
  try {
    const tx = api.tx.gear.uploadProgram(
      wasm,
      '0x' + Math.floor(Math.random() * 1000000).toString(16), // Use a random salt to avoid "Duplicate code" errors
      payload,
      100000000000, 
      0, 
      false
    );

    await tx.signAndSend(keyring, ({ events, status }) => {
      console.log('Status:', status.type);
      if (status.isInBlock) {
        events.forEach(({ event: { data, method, section } }) => {
          console.log(`Event: ${section}.${method}`, data.toHuman());
          if (section === 'gear' && method === 'ProgramCreated') {
            console.log('Program Created! ID:', data[0]);
          }
        });
      }
      if (status.isFinalized) {
        process.exit(0);
      }
    });
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

deploy();
