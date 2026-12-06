import postgres from 'postgres';
import fs from 'fs';

const env = fs.readFileSync('/opt/data/projekte/onlyfans-agentur/.env.local', 'utf8');
const dbUrl = env.split('\n').find(l => l.startsWith('DATABASE_URL='))?.split('=').slice(1).join('=').trim().replace(/^"|"$/g, '');

if (!dbUrl) {
    console.log('DATABASE_URL nicht gefunden');
    process.exit(1);
}

const sql = postgres(dbUrl);

// Prüfe, ob Pläne existieren
const plans = await sql`SELECT id, name FROM plans`;
if (plans.length === 0) {
    console.log('Keine Pläne gefunden. Bitte zuerst seed-plans.ts ausführen.');
    await sql.end();
    process.exit(1);
}
console.log('Gefundene Pläne:', plans.map(p => p.name).join(', '));

const starterPlan = plans.find(p => p.name === 'Starter') || plans[0];

// Tenant erstellen
const [tenant] = await sql`
    INSERT INTO tenants (name, slug, plan_id, subscription_status, trial_ends_at, created_at, updated_at)
    VALUES ('Demo Agentur', 'demo-agentur', ${starterPlan.id}, 'trial', NOW() + INTERVAL '14 days', NOW(), NOW())
    ON CONFLICT (slug) DO UPDATE SET name = 'Demo Agentur'
    RETURNING id
`;
console.log('Tenant erstellt:', tenant.id);

// Demo-User erstellen
const demoUsers = [
    { email: 'saas-admin@demo.local', name: 'SaaS Admin', role: 'saas_admin', tenantId: tenant.id, clerkId: 'demo_saas_admin_001' },
    { email: 'agency-admin@demo.local', name: 'Agency Admin', role: 'agency_admin', tenantId: tenant.id, clerkId: 'demo_agency_admin_001' },
    { email: 'manager@demo.local', name: 'Manager', role: 'agency_manager', tenantId: tenant.id, clerkId: 'demo_agency_manager_001' },
    { email: 'operator@demo.local', name: 'Operator', role: 'agency_operator', tenantId: tenant.id, clerkId: 'demo_agency_operator_001' },
];

for (const u of demoUsers) {
    const [user] = await sql`
        INSERT INTO users (tenant_id, clerk_id, email, name, role, is_active, created_at)
        VALUES (${u.tenantId}, ${u.clerkId}, ${u.email}, ${u.name}, ${u.role}, true, NOW())
        ON CONFLICT (clerk_id) DO UPDATE SET email = ${u.email}, name = ${u.name}, role = ${u.role}
        RETURNING id, email, role
    `;
    console.log('User erstellt:', user.email, user.role, `(id=${user.id})`);
}

console.log('\n✅ Demo-Daten erstellt!');
console.log('Hinweis: Diese User haben Platzhalter clerk_ids und können sich NICHT einloggen.');
console.log('Um echte Login-Accounts zu erstellen, über den Clerk Dashboard User anlegen und dann clerk_id in DB aktualisieren.');

await sql.end();
