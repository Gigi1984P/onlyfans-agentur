import { config } from 'dotenv';
import postgres from 'postgres';

config({ path: '.env.local' });

const dbUrl = process.env.DATABASE_URL;
if (!dbUrl) { console.error('DATABASE_URL not set'); process.exit(1); }

const sql = postgres(dbUrl, { max: 1 });

async function removeFooters() {
  // Get all email templates for tenant 1
  const templates = await sql`SELECT id, name, body_text, body_html FROM email_templates WHERE tenant_id = 1`;
  
  console.log(`Checking ${templates.length} templates for duplicate footers...`);
  
  for (const tmpl of templates as any[]) {
    let html = tmpl.body_html || '';
    let text = tmpl.body_text || '';
    let changed = false;
    
    // Remove footer from HTML: everything from the last <tr> containing "Gianluigi Plantone" to the end of </table></td></tr></table></body></html>
    // More robust: remove the last table row that contains the imprint
    if (html.includes('Gianluigi Plantone') && html.includes('border-top:1px solid #374151')) {
      // Find last occurrence of the imprint row pattern and remove it
      const footerPattern = /<tr>\s*<td[^>]*style="[^"]*border-top:1px solid #374151[^"]*"[^>]*>\s*<p[^>]*>Gianluigi Plantone[^<]*<\/p>\s*<\/td>\s*<\/tr>/gi;
      html = html.replace(footerPattern, '');
      changed = true;
    }
    
    // Remove footer from text: last lines containing address
    const textLines = text.split('\n');
    const newLines = [];
    let skipFooter = false;
    for (let i = textLines.length - 1; i >= 0; i--) {
      const line = textLines[i];
      if (line.includes('Gianluigi Plantone') || line.includes('Rauhe Hardt') || line.includes('Iserlohn')) {
        skipFooter = true;
        continue;
      }
      if (skipFooter && line.trim() === '') {
        continue;
      }
      if (skipFooter && !line.includes('Gianluigi') && !line.includes('Rauhe') && !line.includes('Iserlohn')) {
        skipFooter = false;
      }
      if (!skipFooter) {
        newLines.unshift(line);
      }
    }
    const newText = newLines.join('\n').trim();
    
    if (newText !== text.trim()) {
      text = newText;
      changed = true;
    }
    
    if (changed) {
      await sql`UPDATE email_templates SET body_html = ${html}, body_text = ${text} WHERE id = ${tmpl.id}`;
      console.log(`  ✓ Removed footer from "${tmpl.name}"`);
    } else {
      console.log(`  – No footer found in "${tmpl.name}"`);
    }
  }
  
  console.log('\nDone!');
  await sql.end();
}

removeFooters().catch((e) => { console.error(e); process.exit(1); });