import { decodeAddress } from '@polkadot/util-crypto';
import { u8aToHex } from '@polkadot/util';

const ss58 = 'kGfuF58craUjt88ChK9hVc2sdkzyQ2PdJeztHVRvrvedpBJir';
console.log('SS58:', ss58);
try {
  const hex = u8aToHex(decodeAddress(ss58));
  console.log('Hex:', hex);
} catch (err) {
  console.error(err);
}
