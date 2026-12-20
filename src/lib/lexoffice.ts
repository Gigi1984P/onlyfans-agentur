/**
 * Lexoffice API Client
 * Dokumentation: https://developer.lexoffice.de/
 *
 * Lexoffice ist ein deutsches Cloud-Accounting-Tool (von Haufe).
 * Wir nutzen es für:
 * - Kontakte (Creators als Kunden anlegen)
 * - Belege (Voucher) – Revenue als Einnahmen, Payouts als Ausgaben buchen
 */

const BASE_URL = 'https://api.lexoffice.de/v1';
const API_KEY = process.env.LEXOFFICE_API_KEY;

export function isConfigured(): boolean {
  return !!API_KEY;
}

async function lexofficeFetch(endpoint: string, options: RequestInit = {}) {
  if (!API_KEY) throw new Error('LEXOFFICE_API_KEY missing');

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${API_KEY}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Lexoffice Error ${res.status}: ${text}`);
  }

  return res.json();
}

// ─── Kontakte ───────────────────────────────────────

export interface LexofficeContact {
  id: string;
  version: number;
  roles: {
    customer?: { number?: number };
    vendor?: { number?: number };
  };
  company?: { name: string; contactPersons?: unknown[] };
  person?: { salutation?: string; firstName: string; lastName: string };
  addresses?: unknown;
  emailAddresses?: unknown;
  phoneNumbers?: unknown;
}

export async function findContactByEmail(email: string): Promise<LexofficeContact | null> {
  // Lexoffice hat keine direkte E-Mail-Suche; wir listen alle und filtern
  const data = await lexofficeFetch('/contacts?page=0&size=100');
  const contacts = data.content || [];
  return contacts.find((c: { emailAddresses?: { emailAddress?: string }[] }) =>
    c.emailAddresses?.find((e: { emailAddress?: string }) => e.emailAddress?.toLowerCase() === email.toLowerCase())
  ) || null;
}

export async function createContact(args: {
  name: string;
  email: string;
  phone?: string;
}): Promise<LexofficeContact> {
  const [firstName, ...lastParts] = args.name.split(' ');
  const lastName = lastParts.join(' ') || firstName;

  const body = {
    version: 0,
    roles: { customer: {} },
    person: {
      salutation: 'Mr./Ms.',
      firstName,
      lastName,
    },
    emailAddresses: args.email ? [{ type: 'WORK', emailAddress: args.email }] : undefined,
    phoneNumbers: args.phone ? [{ type: 'WORK', phoneNumber: args.phone }] : undefined,
  };

  const data = await lexofficeFetch('/contacts', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return data;
}

// ─── Belege (Voucher) ───────────────────────────────

export interface CreateVoucherArgs {
  creatorName: string;
  creatorEmail: string;
  amount: number; // in Cent
  description: string;
  date: string; // YYYY-MM-DD
  type: 'income' | 'expense';
}

export interface LexofficeVoucher {
  id: string;
}

export async function createVoucher(args: CreateVoucherArgs): Promise<LexofficeVoucher> {
  // Zuerst Kontakt finden oder anlegen
  let contact = await findContactByEmail(args.creatorEmail);
  if (!contact) {
    contact = await createContact({
      name: args.creatorName,
      email: args.creatorEmail,
    });
  }

  const net = args.amount / 100;
  const gross = net; // 0% MwSt für Creator-Einnahmen (kann angepasst werden)

  const voucherBody = {
    voucherDate: args.date,
    type: args.type === 'income' ? 'salesinvoice' : 'purchaseinvoice',
    address: {
      name: args.creatorName,
      contactId: contact.id,
    },
    lineItems: [
      {
        type: 'custom',
        name: args.description,
        quantity: 1,
        unitName: 'piece',
        unitPrice: {
          currency: 'EUR',
          netAmount: net.toFixed(2),
          grossAmount: gross.toFixed(2),
          taxRatePercentage: 0,
        },
      },
    ],
    totalPrice: {
      currency: 'EUR',
      totalNetAmount: net.toFixed(2),
      totalGrossAmount: gross.toFixed(2),
      totalTaxAmount: '0.00',
    },
  };

  const data = await lexofficeFetch('/vouchers', {
    method: 'POST',
    body: JSON.stringify(voucherBody),
  });

  return data as LexofficeVoucher;
}
