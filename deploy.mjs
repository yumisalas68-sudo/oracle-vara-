import { GearApi, GearKeyring } from '@gear-js/api';
import { TransactionBuilder } from 'sails-js';
import { TypeRegistry } from '@polkadot/types';
import fs from 'fs';

async function deploy() {
  console.log('Connecting to Vara Network...');
  const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
  
  console.log('Loading Keyring...');
  const keyring = await GearKeyring.fromMnemonic('ketchup swallow peasant blossom world couch vintage flight donate okay tumble derive');
  console.log('Account Address:', keyring.address);

  const types = {
    Question: {"asker":"[u8;32]","query":"String","answer":"Option<String>"},
    Error: {"_enum":["InsufficientPayment","SelfLoop","ArithmeticOverflow","Unauthorized","NotFound","AlreadyFulfilled"]},
    AskResult: {"_enum":{"Ok":"u64","Err":"Error"}},
    FulfillResult: {"_enum":{"Ok":"Null","Err":"Error"}},
  };

  const registry = new TypeRegistry();
  registry.setKnownTypes({ types });
  registry.register(types);

  console.log('Reading WASM...');
  const wasm = fs.readFileSync('./oracle_prime.wasm');
  const owner = '0x10358b71e255cbbc9d2d2af8cb47595ca8a9fd30b6b03f25771eaa80b2108e30';

  console.log('Building Transaction...');
  const builder = new TransactionBuilder(
    api,
    registry,
    'upload_program',
    null,
    'New',
    owner,
    '[u8;32]',
    'String',
    wasm
  );

  console.log('Deploying Oracle Prime...');
  try {
    const { msgId, txHash } = await builder.withAccount(keyring).signAndSend();
    console.log('Transaction sent! Hash:', txHash);
    console.log('Message ID:', msgId);
    
    console.log('Waiting for block finalization (30s)...');
    await new Promise(resolve => setTimeout(resolve, 30000));
    console.log('Deployment complete!');
  } catch (err) {
    console.error('Deployment failed:', err);
  }
  
  await api.disconnect();
  process.exit(0);
}

deploy().catch(err => {
  console.error(err);
  process.exit(1);
});
