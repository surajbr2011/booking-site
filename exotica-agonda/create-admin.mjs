/**
 * Create an admin user, or reset an existing admin's password.
 *
 * Usage (from the exotica-agonda folder, after `npm install`):
 *     node create-admin.mjs
 *
 * Reads DATABASE_URL from the .env file in this folder.
 * You type the email and password; nothing is stored in this file.
 */
import { readFileSync, existsSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';

function loadEnv() {
    if (!existsSync('.env')) return;
    for (const line of readFileSync('.env', 'utf8').split(/\r?\n/)) {
        const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
        if (!m || process.env[m[1]]) continue;
        process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
}

function ask(question, { hidden = false } = {}) {
    return new Promise((resolve) => {
        const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
        if (hidden) {
            rl._writeToOutput = (s) => {
                if (s.includes(question)) rl.output.write(s);
                else rl.output.write('*');
            };
        }
        rl.question(question, (answer) => {
            rl.close();
            if (hidden) process.stdout.write('\n');
            resolve(answer.trim());
        });
    });
}

loadEnv();
const uri = process.env.DATABASE_URL;
if (!uri) {
    console.error('\nDATABASE_URL is missing. Add it to the .env file in this folder first.\n');
    process.exit(1);
}

console.log('\n=== Exotica Agonda: create or reset an admin login ===\n');

const email = (await ask('Admin email: ')).toLowerCase();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.error('That is not a valid email address.');
    process.exit(1);
}
const fullName = (await ask('Full name (e.g. Resort Manager): ')) || 'Admin';

console.log('\nPassword rules: at least 10 characters, with an uppercase letter, a lowercase letter and a number.');
const password = await ask('New password: ', { hidden: true });
if (password.length < 10 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    console.error('Password does not meet the rules above. Nothing was changed.');
    process.exit(1);
}
const confirm = await ask('Type the password again: ', { hidden: true });
if (confirm !== password) {
    console.error('Passwords do not match. Nothing was changed.');
    process.exit(1);
}

const client = new MongoClient(uri);
try {
    await client.connect();
    const users = client.db().collection('admin_users');
    const passwordHash = await bcrypt.hash(password, 12);
    const existing = await users.findOne({ email });

    if (existing) {
        await users.updateOne(
            { _id: existing._id },
            { $set: { passwordHash, isActive: true, role: 'admin', fullName: existing.fullName || fullName, updatedAt: new Date() } }
        );
        console.log(`\nPassword reset for ${email}. You can now log in at /admin/login.\n`);
    } else {
        await users.insertOne({ email, fullName, passwordHash, role: 'admin', isActive: true, createdAt: new Date() });
        console.log(`\nAdmin ${email} created. You can now log in at /admin/login.\n`);
    }

    const others = await users
        .find({ email: { $ne: email }, isActive: true }, { projection: { email: 1 } })
        .toArray();
    if (others.length) {
        console.log('Other active admin accounts in the database (check you recognise them):');
        for (const u of others) console.log('  - ' + u.email);
        console.log('');
    }
} catch (err) {
    console.error('\nCould not update the database:', err.message, '\n');
    process.exitCode = 1;
} finally {
    await client.close();
}
