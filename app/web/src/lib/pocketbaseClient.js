import PocketBase from 'pocketbase/cjs';

const pb = new PocketBase(import.meta.env.VITE_POCKETBASE_URL || 'http://localhost:8090');

export default pb;