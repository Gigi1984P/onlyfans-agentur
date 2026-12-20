"use client";

/**
 * Übersetzt API-Fehlermeldungen (die vom Backend als String kommen)
 * in die aktuelle UI-Sprache.
 *
 * Da API-Routen keine React-Komponenten sind und keinen Zugriff auf
 * useI18n() haben, übersetzen wir die Fehler im Client über ein
 * statisches Mapping.
 */

const errorMappings: Record<string, { de: string; en: string; it: string }> = {
  // Auth & Tenant
  "No tenant": { de: "Kein Tenant", en: "No tenant", it: "Nessun tenant" },
  "No tenant assigned": { de: "Kein Tenant zugewiesen", en: "No tenant assigned", it: "Nessun tenant assegnato" },
  "Unauthorized": { de: "Nicht autorisiert", en: "Unauthorized", it: "Non autorizzato" },
  "Not authenticated": { de: "Nicht authentifiziert", en: "Not authenticated", it: "Non autenticato" },
  "User not found": { de: "User nicht gefunden", en: "User not found", it: "Utente non trovato" },
  "Invalid token": { de: "Ungültiger Token", en: "Invalid token", it: "Token non valido" },
  "Invalid code": { de: "Ungültiger Code", en: "Invalid code", it: "Codice non valido" },
  "Code expired": { de: "Code abgelaufen", en: "Code expired", it: "Codice scaduto" },
  "2FA not enabled": { de: "2FA nicht aktiviert", en: "2FA not enabled", it: "2FA non abilitato" },
  "enabled must be boolean": { de: "enabled muss boolean sein", en: "enabled must be boolean", it: "enabled deve essere booleano" },

  // Generic CRUD
  "Server error": { de: "Server-Fehler", en: "Server error", it: "Errore del server" },
  "Server-Fehler": { de: "Server-Fehler", en: "Server error", it: "Errore del server" },
  "Internal error": { de: "Interner Fehler", en: "Internal error", it: "Errore interno" },
  "Missing required fields": { de: "Pflichtfelder fehlen", en: "Missing required fields", it: "Campi obbligatori mancanti" },
  "Not found": { de: "Nicht gefunden", en: "Not found", it: "Non trovato" },
  "Failed to delete": { de: "Löschen fehlgeschlagen", en: "Failed to delete", it: "Eliminazione fallita" },
  "ID is required": { de: "ID ist erforderlich", en: "ID is required", it: "ID è obbligatorio" },
  "ID ist erforderlich": { de: "ID ist erforderlich", en: "ID is required", it: "ID è obbligatorio" },
  "ID required": { de: "ID erforderlich", en: "ID required", it: "ID obbligatorio" },
  "ID must be a number": { de: "ID muss eine Zahl sein", en: "ID must be a number", it: "ID deve essere un numero" },
  "ID muss eine Zahl sein": { de: "ID muss eine Zahl sein", en: "ID must be a number", it: "ID deve essere un numero" },
  "ID and status required": { de: "ID und Status sind erforderlich", en: "ID and status required", it: "ID e stato sono obbligatori" },

  // Creators
  "Creator not found": { de: "Creator nicht gefunden", en: "Creator not found", it: "Creator non trovato" },
  "Creator nicht gefunden": { de: "Creator nicht gefunden", en: "Creator not found", it: "Creator non trovato" },
  "creatorId is required": { de: "creatorId ist erforderlich", en: "creatorId is required", it: "creatorId è obbligatorio" },
  "creatorId ist erforderlich": { de: "creatorId ist erforderlich", en: "creatorId is required", it: "creatorId è obbligatorio" },
  "creatorId must be a number": { de: "creatorId muss eine Zahl sein", en: "creatorId must be a number", it: "creatorId deve essere un numero" },
  "creatorId muss eine Zahl sein": { de: "creatorId muss eine Zahl sein", en: "creatorId must be a number", it: "creatorId deve essere un numero" },

  // Tenant
  "Tenant not found": { de: "Tenant nicht gefunden", en: "Tenant not found", it: "Tenant non trovato" },
  "Name is required": { de: "Name ist erforderlich", en: "Name is required", it: "Il nome è obbligatorio" },
  "Name ist erforderlich": { de: "Name ist erforderlich", en: "Name is required", it: "Il nome è obbligatorio" },
  "Name cannot be empty": { de: "Name darf nicht leer sein", en: "Name cannot be empty", it: "Il nome non può essere vuoto" },
  "Name darf nicht leer sein": { de: "Name darf nicht leer sein", en: "Name cannot be empty", it: "Il nome non può essere vuoto" },
  "Slug is required": { de: "Slug ist erforderlich", en: "Slug is required", it: "Slug è obbligatorio" },
  "Slug ist erforderlich": { de: "Slug ist erforderlich", en: "Slug is required", it: "Slug è obbligatorio" },
  "Slug must be at least 2 characters": { de: "Slug muss mindestens 2 Zeichen haben", en: "Slug must be at least 2 characters", it: "Slug deve avere almeno 2 caratteri" },
  "Slug muss mindestens 2 Zeichen haben": { de: "Slug muss mindestens 2 Zeichen haben", en: "Slug must be at least 2 characters", it: "Slug deve avere almeno 2 caratteri" },
  "Domain required": { de: "Domain ist erforderlich", en: "Domain required", it: "Dominio obbligatorio" },

  // Tasks
  "Title is required": { de: "Titel ist erforderlich", en: "Title is required", it: "Il titolo è obbligatorio" },
  "Titel ist erforderlich": { de: "Titel ist erforderlich", en: "Title is required", it: "Il titolo è obbligatorio" },
  "Task not found or no access": { de: "Task nicht gefunden", en: "Task not found or no access", it: "Task non trovato o nessun accesso" },
  "Task nicht gefunden oder kein Zugriff": { de: "Task nicht gefunden", en: "Task not found or no access", it: "Task non trovato o nessun accesso" },
  "No permission": { de: "Keine Berechtigung", en: "No permission", it: "Nessun permesso" },
  "Keine Berechtigung": { de: "Keine Berechtigung", en: "No permission", it: "Nessun permesso" },
  "Invalid priority. Allowed: low, medium, high": { de: "Ungültige Priorität", en: "Invalid priority", it: "Priorità non valida" },
  "taskId required": { de: "taskId ist erforderlich", en: "taskId required", it: "taskId è obbligatorio" },

  // Calendar
  "Invalid date format": { de: "Ungültiges Datumsformat", en: "Invalid date format", it: "Formato data non valido" },
  "scheduledFor is required": { de: "scheduledFor ist erforderlich", en: "scheduledFor is required", it: "scheduledFor è obbligatorio" },
  "scheduledFor (Datum) ist erforderlich": { de: "scheduledFor ist erforderlich", en: "scheduledFor is required", it: "scheduledFor è obbligatorio" },
  "Calendar entry not found": { de: "Kalendereintrag nicht gefunden", en: "Calendar entry not found", it: "Voce calendario non trovata" },
  "Kalendereintrag nicht gefunden": { de: "Kalendereintrag nicht gefunden", en: "Calendar entry not found", it: "Voce calendario non trovata" },
  "Entry not found": { de: "Eintrag nicht gefunden", en: "Entry not found", it: "Voce non trovata" },
  "Eintrag nicht gefunden": { de: "Eintrag nicht gefunden", en: "Entry not found", it: "Voce non trovata" },

  // Chat
  "Chat session not found": { de: "Chat-Session nicht gefunden", en: "Chat session not found", it: "Chat session non trovata" },
  "Chat-Session nicht gefunden": { de: "Chat-Session nicht gefunden", en: "Chat session not found", it: "Chat session non trovata" },
  "creatorId and fanIdentifier are required": { de: "creatorId und fanIdentifier sind erforderlich", en: "creatorId and fanIdentifier are required", it: "creatorId e fanIdentifier sono obbligatori" },
  "creatorId und fanIdentifier sind erforderlich": { de: "creatorId und fanIdentifier sind erforderlich", en: "creatorId and fanIdentifier are required", it: "creatorId e fanIdentifier sono obbligatori" },
  "Session ID is required": { de: "Session-ID ist erforderlich", en: "Session ID is required", it: "ID sessione obbligatorio" },
  "Session-ID erforderlich": { de: "Session-ID ist erforderlich", en: "Session ID is required", it: "ID sessione obbligatorio" },
  "fanMessage is required": { de: "fanMessage ist erforderlich", en: "fanMessage is required", it: "fanMessage è obbligatorio" },
  "fanMessage ist erforderlich": { de: "fanMessage ist erforderlich", en: "fanMessage is required", it: "fanMessage è obbligatorio" },
  "Message is required": { de: "Nachricht ist erforderlich", en: "Message is required", it: "Messaggio obbligatorio" },
  "Nachricht erforderlich": { de: "Nachricht ist erforderlich", en: "Message is required", it: "Messaggio obbligatorio" },

  // Revenue
  "Revenue entry not found": { de: "Revenue-Eintrag nicht gefunden", en: "Revenue entry not found", it: "Voce revenue non trovata" },
  "Revenue-Eintrag nicht gefunden": { de: "Revenue-Eintrag nicht gefunden", en: "Revenue entry not found", it: "Voce revenue non trovata" },
  "Payout not found": { de: "Payout nicht gefunden", en: "Payout not found", it: "Payout non trovato" },
  "Payout nicht gefunden": { de: "Payout nicht gefunden", en: "Payout not found", it: "Payout non trovato" },
  "revenueId or payoutId is required": { de: "revenueId oder payoutId ist erforderlich", en: "revenueId or payoutId is required", it: "revenueId o payoutId è obbligatorio" },
  "revenueId oder payoutId erforderlich": { de: "revenueId oder payoutId ist erforderlich", en: "revenueId or payoutId is required", it: "revenueId o payoutId è obbligatorio" },

  // AI
  "OpenAI API Key not configured": { de: "OpenAI API Key nicht konfiguriert", en: "OpenAI API Key not configured", it: "OpenAI API Key non configurato" },
  "OpenAI API Key nicht konfiguriert": { de: "OpenAI API Key nicht konfiguriert", en: "OpenAI API Key not configured", it: "OpenAI API Key non configurato" },
  "AI error": { de: "KI-Fehler", en: "AI error", it: "Errore AI" },
  "KI-Fehler": { de: "KI-Fehler", en: "AI error", it: "Errore AI" },

  // Stripe
  "No Stripe customer found": { de: "Kein Stripe Customer gefunden", en: "No Stripe customer found", it: "Nessun cliente Stripe trovato" },
  "Kein Stripe Customer gefunden": { de: "Kein Stripe Customer gefunden", en: "No Stripe customer found", it: "Nessun cliente Stripe trovato" },
  "No checkout URL received": { de: "Keine Checkout-URL erhalten", en: "No checkout URL received", it: "Nessun URL checkout ricevuto" },
  "Keine Checkout-URL erhalten": { de: "Keine Checkout-URL erhalten", en: "No checkout URL received", it: "Nessun URL checkout ricevuto" },
  "No portal URL received": { de: "Keine Portal-URL erhalten", en: "No portal URL received", it: "Nessun URL portale ricevuto" },
  "Keine Portal-URL erhalten": { de: "Keine Portal-URL erhalten", en: "No portal URL received", it: "Nessun URL portale ricevuto" },
  "Invalid plan": { de: "Ungültiger Plan", en: "Invalid plan", it: "Piano non valido" },
  "Invalid signature": { de: "Ungültige Signatur", en: "Invalid signature", it: "Firma non valida" },

  // Onboarding / Demo
  "Onboarding already exists": { de: "Onboarding existiert bereits", en: "Onboarding already exists", it: "Onboarding esiste già" },
  "Onboarding existiert bereits": { de: "Onboarding existiert bereits", en: "Onboarding already exists", it: "Onboarding esiste già" },
  "Name and email are required": { de: "Name und E-Mail sind erforderlich", en: "Name and email are required", it: "Nome e email sono obbligatori" },
  "Name und E-Mail sind erforderlich": { de: "Name und E-Mail sind erforderlich", en: "Name and email are required", it: "Nome e email sono obbligatori" },
  "Valid email is required": { de: "Gültige E-Mail ist erforderlich", en: "Valid email is required", it: "Email valida è obbligatoria" },

  // DB
  "DATABASE_URL not set": { de: "DATABASE_URL nicht gesetzt", en: "DATABASE_URL not set", it: "DATABASE_URL non configurato" },
};

export type SupportedLang = "de" | "en" | "it";

export function translateApiError(
  error: string | undefined,
  lang: SupportedLang
): string {
  if (!error) return error || "";

  const mapping = errorMappings[error];
  if (mapping) {
    return mapping[lang];
  }

  // Versuche den deutschen String zu matchen (falls er ein Präfix/Suffix hat)
  for (const [key, value] of Object.entries(errorMappings)) {
    if (error.includes(key) || key.includes(error)) {
      return value[lang];
    }
  }

  // Fallback: Original zurückgeben
  return error;
}

/**
 * Kurzform die direkt den Fehlertext übersetzt.
 * Verwendet den error-String als Lookup-Key.
 */
export function getApiErrorMessage(errorText: string | undefined, lang: SupportedLang): string {
  return translateApiError(errorText, lang);
}
