import { GearApi } from '@gear-js/api';

async function main() {
    const api = await GearApi.create({ providerAddress: 'wss://rpc.vara.network' });
    const programs = await api.query.gear.programs.entries();
    console.log(`Found ${programs.length} programs`);
    for (const [key, value] of programs.slice(0, 20)) {
        console.log(JSON.stringify({ key: key.toHuman(), value: value.toHuman() }, null, 2));
    }
    process.exit(0);
}

main().catch(console.error);
