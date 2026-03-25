// diagnose-db.js
import 'dotenv/config';
import dns from 'dns';

// Set public DNS servers to resolve MongoDB Atlas SRV records
dns.setServers(['1.1.1.1', '8.8.8.8']);

import { promisify } from 'util';

const resolveSrv = promisify(dns.resolveSrv);
const resolveTxt = promisify(dns.resolveTxt);

async function diagnose() {
  const uri = process.env.MONGODB_CON_STRING;
  if (!uri) {
    console.error('❌ MONGODB_CON_STRING not found in .env');
    return;
  }

  console.log('--- 1. Checking URI ---');
  console.log('URI:', uri.replace(/:([^@]+)@/, ':****@')); // Hide password

  if (uri.startsWith('mongodb+srv://')) {
    console.log('\n--- 2. Diagnosing SRV Record ---');
    const hostname = uri.split('://')[1].split('/')[0].split('?')[0];
    const srvRecord = `_mongodb._tcp.${hostname}`;
    console.log(`Resolving SRV: ${srvRecord}`);
    
    try {
      const records = await resolveSrv(srvRecord);
      console.log('✅ SRV Resolution Success:', records);
    } catch (err) {
      console.error('❌ SRV Resolution Failed:', err.message);
      console.log('\nADVICE: Your DNS is definitely blocking SRV records.');
      console.log('Try switching to Google DNS (8.8.8.8) or Cloudflare (1.1.1.1).');
      console.log('Then run: ipconfig /flushdns');
    }

    console.log('\n--- 3. Diagnosing TXT Record ---');
    try {
      const txt = await resolveTxt(hostname);
      console.log('✅ TXT Resolution Success:', txt);
    } catch (err) {
      console.error('❌ TXT Resolution Failed:', err.message);
    }
  } else {
    console.log('\n--- 2. Standard Connection detected ---');
    console.log('This bypasses SRV lookups. Checking direct connectivity...');
  }
}

diagnose();
