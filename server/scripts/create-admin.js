// Asks for your admin login and saves it safely in .env
import { readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { createInterface } from 'node:readline/promises';
import bcrypt from 'bcryptjs';

const rl = createInterface({ input: process.stdin, output: process.stdout });
const email = (await rl.question('Admin email: ')).trim().toLowerCase();
const password = await rl.question('New admin password (10+ characters): ');
rl.close();
if (!email.includes('@') || password.length < 10) {
  console.log('Not saved. Use a real email and at least 10 characters.');
  process.exit(1);
}
const kept = readFileSync('.env', 'utf8').split(/\r?\n/).filter((l) => l && !/^(ADMIN_EMAIL|ADMIN_PASSWORD_HASH|JWT_SECRET)=/.test(l));
kept.push(`ADMIN_EMAIL=${email}`, `ADMIN_PASSWORD_HASH='${await bcrypt.hash(password, 12)}'`, `JWT_SECRET=${randomBytes(32).toString('hex')}`);
writeFileSync('.env', kept.join('\n') + '\n');
console.log('Admin saved. Restart the server.');
