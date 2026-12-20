/**
 * Sevdesk API Client
 * Dokumentation: https://my.sevdesk.de/api/v1/
 *
 * Sevdesk ist ein deutsches Cloud-Accounting-Tool.
 * Wir nutzen es für:
 * - Kontakte (Creators als Kunden anlegen)
 * - Buchungssätze (Revenue als Einnahmen buchen)
 * - Ausgaben (Payouts als Ausgaben buchen)
 */

const BASE_URL = 'https://my.sevdesk.de/api/v1';
const API_KEY = process.env.SEVDESK_API_KEY;

export interface SevdeskVoucher {
  id: string;
  voucherNumber?: string;
  objectName?: string;
}

export function isConfigured(): boolean {
  return !!API_KEY;
}

async function sevdeskFetch(endpoint: string, options: RequestInit = {}) {
  if (!API_KEY) throw new Error('SEVDESK_API_KEY fehlt');

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: API_KEY,
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Sevdesk Error ${res.status}: ${text}`);
  }

  return res.json();
}

// ─── Kontakte ───────────────────────────────────────

export interface SevdeskContact {
  id: string;
  name: string;
  email: string;
  category: {
    id: number;
    objectName: string;
  };
}

export async function findContactByEmail(email: string): Promise<SevdeskContact | null> {
  const data = await sevdeskFetch(`/Contact?email=${encodeURIComponent(email)}`);
  const contacts = data.objects || [];
  return contacts[0] || null;
}

export async function createContact(args: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}): Promise<SevdeskContact> {
  const body = {
    category: { id: 3, objectName: 'Category' }, // 3 = Kunde
    name: args.name,
    description: 'Creator aus Influencer-Agentur',
    ...(args.email && { email: args.email }),
    ...(args.phone && { phone: args.phone }),
    ...(args.address && { address: args.address }),
  };

  const data = await sevdeskFetch('/Contact', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  return data.objects;
}

// ─── Buchungssätze (Voucher) ─────────────────────────

export interface CreateVoucherArgs {
  creatorName: string;
  creatorEmail: string;
  amount: number; // in Cent
  description: string;
  date: string; // YYYY-MM-DD
  type: 'income' | 'expense';
}

export async function createVoucher(args: CreateVoucherArgs): Promise<SevdeskVoucher> {
  // Zuerst Kontakt finden oder anlegen
  let contact = await findContactByEmail(args.creatorEmail);
  if (!contact) {
    contact = await createContact({
      name: args.creatorName,
      email: args.creatorEmail,
    });
  }

  const voucherBody = {
    voucher: {
      objectName: 'Voucher',
      mapAll: true,
      voucherDate: args.date,
      description: args.description,
      payee: { id: contact.id, objectName: 'Contact' },
      status: 100, // 100 = offen
    },
    voucherPos: [
      {
        objectName: 'VoucherPos',
        mapAll: true,
        accountingType: {
          id: args.type === 'income' ? 27 : 33, // 27 = Einnahmen, 33 = Ausgaben (kann angepasst werden)
          objectName: 'AccountingType',
        },
        taxRate: 19, // 19% MwSt (kann angepasst werden)
        net: (args.amount / 100).toFixed(2),
        isGross: false,
      },
    ],
  };

  const data = await sevdeskFetch('/Voucher/Factory/saveVoucher', {
    method: 'POST',
    body: JSON.stringify(voucherBody),
  });

  return data.objects as SevdeskVoucher;
}

// ─── Rechnungen (Invoice) ────────────────────────────

export async function createInvoice(args: {
  creatorName: string;
  creatorEmail: string;
  amount: number; // in Cent
  description: string;
  date: string;
}): Promise<SevdeskVoucher> {
  let contact = await findContactByEmail(args.creatorEmail);
  if (!contact) {
    contact = await createContact({
      name: args.creatorName,
      email: args.creatorEmail,
    });
  }

  const invoiceBody = {
    invoice: {
      objectName: 'Invoice',
      mapAll: true,
      invoiceDate: args.date,
      header: args.description,
      contact: { id: contact.id, objectName: 'Contact' },
      status: 100,
    },
    invoicePos: [
      {
        objectName: 'InvoicePos',
        mapAll: true,
        partName: args.description,
        taxRate: 19,
        net: (args.amount / 100).toFixed(2),
        isGross: false,
      },
    ],
  };

  const data = await sevdeskFetch('/Invoice/Factory/saveInvoice', {
    method: 'POST',
    body: JSON.stringify(invoiceBody),
  });

  return data.objects as SevdeskVoucher;
}
