import PocketBase from 'pocketbase/cjs';

const pb = new PocketBase(process.env.POCKETBASE_URL || 'http://localhost:8090');

export default pb;