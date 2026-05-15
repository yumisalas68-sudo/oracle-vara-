import { cryptoWaitReady, mnemonicValidate } from '@polkadot/util-crypto';

async function main() {
  await cryptoWaitReady();
  const m = 'gather high early mention core over catch initial search various top fine';
  console.log('Mnemonic:', m);
  console.log('Valid:', mnemonicValidate(m));
}

main();
