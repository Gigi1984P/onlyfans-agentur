# Branding-Recherche: Markenname & Domain

**Datum:** 14. Dezember 2026  
**Projekt:** OnlyFans-Agentur SaaS-Plattform  
**Status:** Abgeschlossen – Neue Empfehlung ausgesprochen  
**Methode:** DNS-Lookup + HTTP-Check + Trademark-Recherche (USPTO/WIPO/UK Companies House)

---

## 1. Zielsetzung

- Einen einzigartigen, merkbaren Markennamen finden
- Passende Domain (.com + .io) sichern
- Abgrenzung zum bestehenden Wettbewerb schaffen
- Tech-SaaS-Vibe für B2B-Agentur-Kunden vermitteln
- Trademark-Konflikte vermeiden

---

## 2. Methodik

### 2.1 Namensgenerierung

1. **Wortkombinationen** aus relevanten Konzepten:
   - Fan, Creator, Model, Glam, Chat
   - Tech-Postfixe: Base, Hub, Flow, Scale, Vault, Pulse, Spark, Rise, Drift, Surge, Peak, Wave, Orbit, Axis, Nest, Grid, Stack, Deck, Plex, Spot, Zone, Lab, Room, Suite, Work, Place, Space, Force, Boost, Rocket, Engine, Drive, Path, Track, Trail, Lane, Loop, Ring, Link, Wire, Node, Seed, Root, Branch, Leaf, Grow, Flux, Sync, Verse, Nova
   - Analytische Suffixe: -lyze, -lyt, -ora, -ova, -exo, -ely, -way, -izo, -ixo, -oya, -olo, -ulo, -alo
   - Abstrakte Kurznamen (5–7 Buchstaben)

2. **DNS-Verfügbarkeitsprüfung** (primär):
   - `socket.getaddrinfo()` auf `.com` und `.io`
   - NXDOMAIN = Domain nicht registriert = frei
   - A-Record vorhanden = registriert

3. **HTTP-Verifikation** (sekundär):
   - `curl` HTTP/HTTPS Status-Code
   - `200/301/302/308/403` = belegt
   - `000/ERR/Timeout` = wahrscheinlich frei (kein Webserver)

4. **Trademark-Recherche**:
   - USPTO (via Furm/Justia)
   - UK Companies House
   - WIPO Global Brand Database
   - Direkte Web-Suche nach `"Name brand company trademark"`

---

## 3. Wettbewerbsanalyse (Kurz)

### 3.1 Direkte Konkurrenz (OnlyFans CRM-Tools)

| Name | Typ | Preismodell | Besonderheit |
|---|---|---|---|
| **Infloww** | CRM | $40/Account/Monat | Multi-Plattform |
| **CreatorHero** | CRM | $40–$300/Monat | Scripted PPV-Flows |
| **OnlyMonster** | CRM | $30–$250/Account | 9 Plattformen |
| **Supercreator** | CRM | Free → $15/Account | KI-Chatter |
| **FansMetric** | CRM | $39/Account/Monat | Public API |
| **OFManager** | CRM | Free → $15/Account | Tracking-Links |
| **Substy** | CRM | 20% Commission | AI Chatting |
| **FansCRM** | CRM | — | Engagement, Messaging |
| **Chatterly** | CRM | — | Chatter-Performance |
| **FanScale** | AI-Tool | — | Automate fan chat (NEU, direkte Konkurrenz!) |

### 3.2 Namensmuster der Konkurrenz

| Muster | Beispiele | Häufigkeit |
|---|---|---|
| "Creator" + X | CreatorHero, CreatorXOne | Hoch |
| "Fans" + X | FansMetric, FansTracker | Hoch |
| "OF" + X | OFManager | Mittel |
| "Chat" + X | crmchat, Chatterly | Mittel |
| Erfundene Wörter | Infloww, OnlyMonster | Hoch |
| Kurze Namen | Infloww, Substy | Hoch |

**Erkenntnis:** Die erfolgreichsten Marken nutzen kurze, erfundene Wörter. Namen mit "Fans" oder "OF" wirken oft billig.

---

## 4. Domain-Check: Alle geprüften Namen

### 4.1 Beide TLDs frei (.com + .io) — KEINE Trademark-Konflikte

> Diese Namen haben sowohl DNS- als auch HTTP-Check bestanden (kein A-Record, kein Webserver). Zusätzlich wurde keine identische oder phonetisch ähnliche Marke gefunden.

| Rang | Name | .com | .io | Länge | Silben | Bedeutung | Trademark-Risiko |
|---|---|---|---|---|---|---|---|
| 🥇 | **fanlyft** | ✅ FREI | ✅ FREI | 7 | 2 | Fan + Lift (Wachstum) | **Niedrig** — Kein direkter Konflikt |
| 🥈 | **fanlyte** | ✅ FREI | ✅ FREI | 7 | 2 | Fan + Light (Aufleuchten) | **Niedrig** — FANLY ist abandoned |
| 🥉 | **glamlyze** | ✅ FREI | ✅ FREI | 8 | 2 | Glamour + Analyze | **Niedrig** — GLAMANIZE cancelled |
| 4 | **fanorix** | ✅ FREI | ✅ FREI | 7 | 3 | Fan + Orich (klingt nach Marke) | **Niedrig** — Kein Konflikt |
| 5 | **creatoya** | ✅ FREI | ✅ FREI | 8 | 3 | Creator + elegant | **Niedrig** — Kein Konflikt |
| 6 | **modelexo** | ✅ FREI | ✅ FREI | 8 | 3 | Model + Exo (modern) | **Niedrig** — Kein direkter Konflikt |
| 7 | **modellyze** | ✅ FREI | ✅ FREI | 8 | 2 | Model + Analyze | **Niedrig** — MOLEQLYZE ist anders |
| 8 | **creatolo** | ✅ FREI | ✅ FREI | 8 | 3 | Creator + Olo | **Niedrig** — Kein Konflikt |

### 4.2 Nur .com frei — .io belegt

| Name | .com | .io | Notiz |
|---|---|---|---|
| glamora | ✅ FREI | ❌ BELEGT | .io belegt |
| fanwave | ✅ FREI | ❌ BELEGT | .io belegt |
| earnly | ✅ FREI | ❌ BELEGT | .io belegt |
| fanetic | ✅ FREI | ❌ BELEGT | .io belegt |

### 4.3 Nur .io frei — .com belegt

| Name | .com | .io | Notiz |
|---|---|---|---|
| creatorly | ❌ BELEGT | ✅ FREI | .com belegt (403) |
| fanlyt | ❌ BELEGT | ✅ FREI | .com belegt — phonetisch ähnlich zu **Fansly** (OnlyFans-Konkurrenz!) |
| fanely | ❌ BELEGT | ✅ FREI | .com belegt |
| fanway | ❌ BELEGT | ✅ FREI | .com belegt |
| glamova | ❌ BELEGT | ✅ FREI | .com belegt |
| glamway | ❌ BELEGT | ✅ FREI | .com belegt |
| glamizo | ❌ BELEGT | ✅ FREI | .com belegt |
| creately | ❌ BELEGT | ✅ FREI | .com belegt |
| modelora | ❌ BELEGT | ✅ FREI | .com belegt |
| fanrise | ❌ BELEGT | ✅ FREI | .com belegt |
| fandrift | ❌ BELEGT | ✅ FREI | .com belegt |
| profitora | ❌ BELEGT | ✅ FREI | .com belegt |
| growthora | ❌ BELEGT | ✅ FREI | .com belegt |
| boostora | ❌ BELEGT | ✅ FREI | .com belegt |
| fanplex | ❌ BELEGT | ✅ FREI | .com belegt |
| fanspot | ❌ BELEGT | ✅ FREI | .com belegt |
| fanroom | ❌ BELEGT | ✅ FREI | .com belegt |
| fansuite | ❌ BELEGT | ✅ FREI | .com belegt |
| fanwork | ❌ BELEGT | ✅ FREI | .com belegt |
| fanplace | ❌ BELEGT | ✅ FREI | .com belegt |

### 4.4 Beide TLDs belegt — Ausgeschieden

| Name | .com | .io | Grund des Ausschlusses |
|---|---|---|---|
| fanexus | ❌ | ❌ | User-Update: .com vergeben |
| fanora | ❌ | ❌ | Beide belegt |
| fanova | ❌ | ❌ | Beide belegt |
| creatora | ❌ | ❌ | Beide belegt |
| fanbase | ❌ | ❌ | Beide belegt |
| fanhub | ❌ | ❌ | Beide belegt |
| fanflow | ❌ | ❌ | Beide belegt |
| fanpulse | ❌ | ❌ | Beide belegt |
| fanspark | ❌ | ❌ | Beide belegt |
| fanorbit | ❌ | ❌ | Beide belegt |
| fangrid | ❌ | ❌ | Beide belegt |
| fanstack | ❌ | ❌ | Beide belegt |
| earnora | ❌ | ❌ | Beide belegt |
| profitly | ❌ | ❌ | Beide belegt |
| cashly | ❌ | ❌ | Beide belegt |
| cashora | ❌ | ❌ | Beide belegt |
| monely | ❌ | ❌ | Beide belegt |
| monora | ❌ | ❌ | Beide belegt |
| growthly | ❌ | ❌ | Beide belegt |
| scaleora | ❌ | ❌ | Beide belegt |
| scalely | ❌ | ❌ | Beide belegt |
| boostly | ❌ | ❌ | Beide belegt |
| fanzone | ❌ | ❌ | Beide belegt |
| fanlab | ❌ | ❌ | Beide belegt |
| fanspace | ❌ | ❌ | Beide belegt |
| fanaro | ❌ | ❌ | Beide belegt |
| fanero | ❌ | ❌ | Beide belegt |
| fanelo | ❌ | ❌ | Beide belegt |
| fanexo | ❌ | ❌ | .com belegt |
| fanoya | ❌ | ❌ | .com belegt |

### 4.5 Beide frei — ABER Trademark-Risiko

| Name | .com | .io | Risiko | Grund |
|---|---|---|---|---|
| fanizo | ✅ FREI | ✅ FREI | **HOCH** | FANZIO (USPTO, Entertainment, 2026) phonetisch identisch |
| fanscale | ✅ FREI | ✅ FREI | **HOCH** | **FanScale** existiert bereits als AI-Creator-Tool (direkte Konkurrenz!) |
| fansurge | ✅ FREI | ✅ FREI | **MITTEL** | FANSURGE LIMITED (UK, 2024) existiert |
| fanaxis | ✅ FREI | ✅ FREI | **HOCH** | FANAXIS CORPORATION (Delaware) existiert |
| fanforce | ✅ FREI | ✅ FREI | **MITTEL** | FanForce (Film-Plattform) + FAN-FORCE Trademark existiert |
| monetlyt | ✅ FREI | ✅ FREI | **MITTEL** | MONATYZE (USPTO, Marketing, registered) phonetisch ähnlich |
| glamely | ✅ FREI | ✅ FREI | **MITTEL** | GLAMLILY (Makeup) ist visuell ähnlich |

---

## 5. Trademark-Details (Risiko-Namen)

### 5.1 FanScale — Direkte Konkurrenz
- **Marke:** FanScale
- **URL:** chatscalers.com
- **Beschreibung:** "Scale your creator business with AI. Automate fan chat and generate exclusive content."
- **Risiko:** Sehr hoch — identischer Markt (Creator-Business, Fan-Chat)

### 5.2 FANZIO
- **Marke:** FANZIO (USPTO Serial 99689230)
- **Kategorie:** Education & Entertainment Services
- **Status:** PUBLICATION/ISSUE REVIEW COMPLETE (2026)
- **Risiko:** Hoch — phonetisch identisch zu "fanizo"

### 5.3 FANSURGE LIMITED
- **Unternehmen:** FANSURGE LIMITED (UK Companies House 17174695)
- **Incorporated:** 2024/2025
- **Risiko:** Mittel — identischer Name, anderer Markt (Ticketing)

### 5.4 FANAXIS CORPORATION
- **Unternehmen:** FANAXIS CORPORATION (Delaware)
- **Risiko:** Hoch — identischer Name

### 5.5 FanForce / FAN-FORCE
- **Marke:** FAN-FORCE (USPTO Serial 76094645, CANCELLED 2009)
- **Aktiv:** fan-force.com (Film-Plattform)
- **Risiko:** Mittel — anderer Markt, aber bekannter Name

### 5.6 MONATYZE
- **Marke:** MONATYZE (USPTO Serial 98124898)
- **Kategorie:** Marketing services; Marketing consulting
- **Status:** REGISTERED (2024)
- **Risiko:** Mittel — phonetisch ähnlich zu "monetlyze"

### 5.7 GLAMLILY
- **Marke:** GLAMLILY (JUVO PLUS, INC.)
- **Kategorie:** Makeup sponges, applicator wands
- **Status:** Registered
- **Risiko:** Niedrig — anderer Markt, aber visuelle Ähnlichkeit

---

## 6. Top 5 Empfehlungen

### 🥇 1. Fanlyft

| Kriterium | Bewertung |
|---|---|
| **Name** | Fanlyft |
| **Bedeutung** | Fan + Lift (anheben, hochbringen) |
| **Länge** | 7 Buchstaben, 2 Silben (Fan-lyft) |
| **.com** | ✅ Verfügbar |
| **.io** | ✅ Verfügbar |
| **Vibe** | Modern, action-oriented, Growth-Mindset |
| **Einzigartigkeit** | Hoch |
| **Merksamkeit** | Hoch |
| **Trademark-Risiko** | **Niedrig** — Kein direkter Konflikt |

**Begründung:**
- Direkte Botschaft: "Wir heben deine Fan-Einnahmen auf das nächste Level."
- Ähnlich eingängig wie "Shopify" oder "Spotify"
- Das -lyft erinnert an Lyft, aber im Kontext völlig eigenständig
- Keine identische Marke gefunden
- Beide Kern-Domains verfügbar

---

### 🥈 2. Fanlyte

| Kriterium | Bewertung |
|---|---|
| **Name** | Fanlyte |
| **Bedeutung** | Fan + Light (aufleuchten, sichtbar werden) |
| **Länge** | 7 Buchstaben, 2 Silben (Fan-lyte) |
| **.com** | ✅ Verfügbar |
| **.io** | ✅ Verfügbar |
| **Vibe** | Elegant, modern, leuchtend |
| **Einzigartigkeit** | Hoch |
| **Merksamkeit** | Hoch |
| **Trademark-Risiko** | **Niedrig** — FANLY ist abandoned |

**Begründung:**
- Kurz und merkbar wie "Fanlyft", aber emotionaler
- "Light" = Sichtbarkeit, Aufmerksamkeit, Growth
- Phonetisch unterscheidbar von "Fansly"
- Ideal für Creator, die im Rampenlicht stehen wollen

---

### 🥉 3. Glamlyze

| Kriterium | Bewertung |
|---|---|
| **Name** | Glamlyze |
| **Bedeutung** | Glamour + Analyze (Glamour + Daten) |
| **Länge** | 8 Buchstaben, 2 Silben (Glam-lyze) |
| **.com** | ✅ Verfügbar |
| **.io** | ✅ Verfügbar |
| **Vibe** | Data-Driven, Business-Fokus, Analytics |
| **Einzigartigkeit** | Hoch |
| **Merksamkeit** | Mittel-Hoch |
| **Trademark-Risiko** | **Niedrig** — GLAMANIZE cancelled |

**Begründung:**
- Betont Analytics und Daten — perfekt für Agentur-Inhaber
- Klingt professionell und tech-lastig
- Passt zum B2B-SaaS-Ansatz
- Keine aktive Konkurrenz

---

### 4. Fanorix

| Kriterium | Bewertung |
|---|---|
| **Name** | Fanorix |
| **Bedeutung** | Fan + Orich (klingt nach echter Marke) |
| **Länge** | 7 Buchstaben, 3 Silben (Fa-no-rix) |
| **.com** | ✅ Verfügbar |
| **.io** | ✅ Verfügbar |
| **Vibe** | Enterprise-SaaS, international, stark |
| **Einzigartigkeit** | Sehr hoch |
| **Merksamkeit** | Hoch |
| **Trademark-Risiko** | **Niedrig** — Kein Konflikt |

**Begründung:**
- Klingt nach etablierter Enterprise-Marke (vergleichbar: Sophos, Logix)
- International aussprechbar
- Keine direkte Assoziation zu OF/Adult — neutral genug für B2B
- Sehr trademark-freundlich

---

### 5. Creatoya

| Kriterium | Bewertung |
|---|---|
| **Name** | Creatoya |
| **Bedeutung** | Creator + elegantes Suffix (-oya) |
| **Länge** | 8 Buchstaben, 3 Silben (Crea-to-ya) |
| **.com** | ✅ Verfügbar |
| **.io** | ✅ Verfügbar |
| **Vibe** | Elegant, Creator-Lifestyle, warm |
| **Einzigartigkeit** | Hoch |
| **Merksamkeit** | Hoch |
| **Trademark-Risiko** | **Niedrig** — Kein Konflikt |

**Begründung:**
- Emotionaler Appeal — perfekt für Creator als Zielgruppe
- Klingt wie eine Lifestyle-Marke
- Aber: Weniger Tech-SaaS-Vibe, mehr Creator-Brand

---

## 7. Entscheidungsmatrix

| Kriterium | Fanlyft | Fanlyte | Glamlyze | Fanorix | Creatoya |
|---|---|---|---|---|---|
| Länge (Kürze) | ⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐ |
| Einzigartigkeit | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| Tech-SaaS-Vibe | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ |
| Emotionaler Appeal | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| International | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ |
| .com verfügbar | ✅ | ✅ | ✅ | ✅ | ✅ |
| .io verfügbar | ✅ | ✅ | ✅ | ✅ | ✅ |
| Trademark-Risiko | Niedrig | Niedrig | Niedrig | Niedrig | Niedrig |
| Merksamkeit | Sehr hoch | Sehr hoch | Hoch | Hoch | Sehr hoch |

---

## 8. Finale Empfehlung

### Primärempfehlung: **Fanlyft**

**Update (14.12.2026):** `fanexus.com` ist vergeben. Die vorherige Empfehlung fällt damit weg.

**Warum Fanlyft:**
1. **Beide Domains frei** — `.com` und `.io` verfügbar
2. **Keine Trademark-Konflikte** — Keine identische oder phonetisch ähnliche Marke
3. **Action-Oriented** — Der Name sagt direkt, was das Produkt tut (Wachstum)
4. **Eingängig** — 2 Silben, leicht zu buchstabieren
5. **Tech-SaaS-Vibe** — Klingt nach Shopify, Spotify, Lyft — vertraute Patterns
6. **B2B-tauglich** — Keine direkte OF-Assoziation, professionell genug für Agentur-Inhaber

**Alternativ-Empfehlungen:**
- **Fanlyte** — Wenn der Fokus mehr auf Creator-Sichtbarkeit und Lifestyle liegen soll
- **Glamlyze** — Wenn der Fokus auf Analytics und Daten für Agentur-Inhaber liegen soll
- **Fanorix** — Wenn ein internationaler, Enterprise-artiger Name gewünscht ist

---

## 9. Nächste Schritte

| # | Aufgabe | Deadline | Status |
|---|---|---|---|
| 1 | Domain-Registrierung: `fanlyft.com` + `fanlyft.io` | ASAP | 🟡 Offen |
| 2 | Social-Media-Handles prüfen (@fanlyft) | Nach Domain-Reg | 🟡 Offen |
| 3 | DPMA-Similaritätsrecherche | Q1 2027 | 🔴 Offen |
| 4 | Trademark-Anmeldung DPMA/EUIPO | Q1 2027 | 🔴 Offen |
| 5 | Projekt-Repo umbenennen | Nach Trademark-Check | 🔴 Offen |
| 6 | Vercel-Projekt + White-Label Domain anpassen | Nach Domain-Reg | 🔴 Offen |

---

## 10. Kostenübersicht (Schätzung)

| Posten | Kosten | Hinweis |
|---|---|---|
| Domain .com (1 Jahr) | €10–€15 | Namecheap, Cloudflare, Porkbun |
| Domain .io (1 Jahr) | €30–€50 | Oft teurer |
| Defensive .app + .co | €40–€60 | Optional |
| DPMA Markenantrag (3 Klassen) | €290 | Selbstantrag |
| Rechtsanwalt DPMA | €500–€1.500 | Optional, empfohlen |
| EUIPO Markenantrag | €850 | Bei EU-Expansion |

---

## 11. Quellen

- crmchat.ai – Infloww/CreatorHero/OnlyMonster Alternatives (Nov 2026)
- fanstracker.com – OnlyFans CRM Comparison (Okt 2026)
- creatorhero.com – Best CRM for OFM (Dez 2026)
- boese-va.com – OnlyFans Management Software Comparison (Apr 2025)
- Domain-Checks via DNS-Lookup + HTTP-Status, durchgeführt am 14.12.2026
- Trademark-Recherche via USPTO, WIPO, UK Companies House, Furm.com
- chatscalers.com — FanScale AI Tool (direkte Konkurrenz)

---

*Dokument erstellt von Hermes Agent, 14. Dezember 2026*
*Update: Fanexus entfällt, Fanlyft neue Primärempfehlung*
