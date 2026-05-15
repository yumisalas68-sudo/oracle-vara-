import { GearApi } from '@gear-js/api';

async function main() {
    const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
    console.log('Gear RPC Keys:', Object.keys(api.rpc.gear));
    process.exit(0);
}

main().catch(console.error);
