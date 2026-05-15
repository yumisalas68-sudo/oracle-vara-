import { GearApi, GearKeyring } from '@gear-js/api';
import fs from 'fs';

async function deploy() {
  console.log('Connecting to Vara Network...');
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  
  console.log('Loading Keyring...');
  const keyring = await GearKeyring.fromMnemonic('ketchup swallow peasant blossom world couch vintage flight donate okay tumble derive');
  console.log('Account Address:', keyring.address);

  console.log('Reading WASM...');
  const wasm = fs.readFileSync('./oracle_prime.wasm');
  const ownerHex = '10358b71e255cbbc9d2d2af8cb47595ca8a9fd30b6b03f25771eaa80b2108e30';

  // SCALE encode New(ActorId)
  // Variant 0 (New) + 32 bytes of owner
  const payload = '0x00' + ownerHex;
  console.log('Init Payload:', payload);

  console.log('Arguments required:', api.tx.gear.uploadProgram.meta.args.map(a => a.name.toString()));

  console.log('Uploading and Creating Program...');
  try {
    const tx = api.tx.gear.uploadProgram(
      wasm,
      '0x00', // salt
      payload,
      100000000000, // gasLimit
      0, // value
      false // allow_other_panics
    );

    await tx.signAndSend(keyring, (result) => {
      console.log('Status:', result.status.type);
      if (result.status.isInBlock) {
        console.log('In Block:', result.status.asInBlock.toHex());
      }
      if (result.status.isFinalized) {
        console.log('Finalized!');
        process.exit(0);
      }
    });
  } catch (err) {
    console.error('Deployment failed:', err);
    process.exit(1);
  }
}

deploy().catch(err => {
  console.error(err);
  process.exit(1);
});
