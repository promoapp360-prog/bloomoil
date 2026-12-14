# Bloom Oil Hair Spa · sito, prenotazioni online e gestionale

Sito pubblico, prenotazioni online e gestionale completo per **Bloom Oil Hair Spa by Soraya**, Via Marche 60, 00187 Roma.
Colori ad olio e trattamenti botanici per capelli. Sito attuale del salone: https://www.bloomoil.it

Software PromoApp dedicato a questo salone: brand, servizi, utenti, dati e dominio sono solo suoi.

---

## Accesso al gestionale

| | |
|---|---|
| Indirizzo | `https://<dominio>/admin` |
| Accesso | Solo password, impostata con il Secret `ADMIN_PASSWORD` |

Utente iniziale: `bloom-admin` (basta la password). Per il solo account iniziale `bloom-admin`, prima di qualsiasi
accesso riuscito, la password del Secret può ripristinare quella salvata al primo
login. Il recupero è transazionale e registrato nello storico; non funziona per
account disattivati, bloccati o già utilizzati. Dopo il primo accesso, cambiare
`ADMIN_PASSWORD` non sostituisce la password scelta dal pannello.
Gli spazi nella password vengono preservati, sia al login sia al cambio password.

> Non usare password appartenenti ad altri saloni. Dopo l’accesso, la password si può aggiornare da **Cambia password**; con 8 tentativi errati l’account si blocca per 15 minuti.

---

## Avvio su Replit

1. Su Replit: **Create Repl → Import from GitHub** → `promoapp360-prog/bloomoil`.
2. Apri il pannello **Database** e crea un database **PostgreSQL**: Replit imposta da solo il Secret `DATABASE_URL`.
3. In **Secrets** imposta `ADMIN_PASSWORD` (obbligatorio: è la password del primo accesso). Facoltativi: i valori di `.env.example` (es. `PUBLIC_BASE_URL`, `CRON_SECRET`, chiavi email/WhatsApp).
4. Premi **Run**. Al primo avvio il server crea le tabelle (migrazioni) e carica i dati reali del salone.
5. **Per aprire le prenotazioni online serve l'email del salone**: finché non è collegata, il sito mostra servizi e orari liberi ma non conferma la prenotazione. In **Secrets** imposta `GMAIL_ENABLED=true`, `GMAIL_USER` (casella Gmail del salone), `GMAIL_APP_PASSWORD` (password per app di Google, non quella normale) e `PUBLIC_BASE_URL` (indirizzo https pubblico del sito). Dettagli in `docs/AREA-CLIENTI-GMAIL.md`.
6. (Facoltativo) Per provare il gestionale con dati finti: nella Shell `npm run seed:demo`. Si eliminano poi da **Impostazioni → Dati e backup**.
7. Pubblica con **Deploy → Autoscale** (configurato in `.replit`). Collega il dominio da Deployments → Settings → Custom domain e inseriscilo anche in **Impostazioni → Dominio**.

### Automazioni con Autoscale
Con Autoscale il server può “addormentarsi” quando non ci sono visite. Promemoria, richieste di recensione e auguri vengono eseguiti:
- ogni 5 minuti mentre il server è attivo;
- **oppure** da un cron esterno gratuito (es. cron-job.org) che ogni 10 minuti chiama
  `https://<dominio>/api/cron/tick?key=<CRON_SECRET>`.

In alternativa usare un deployment **Reserved VM** (sempre acceso, costo mensile maggiore).

---

## Cosa c'è

**Sito pubblico** (generato lato server, ottimizzato SEO con dati strutturati `HairSalon`): home con copertina, trattamenti, listino aggiornato dal gestionale, chi siamo, team, galleria, promozioni, pacchetti, recensioni, post Instagram autorizzati, valutazione Google, mappa Google, telefono, social, pulsante **Prenota ora**, pagine privacy/cookie/condizioni, barra mobile e installazione PWA.

**PWA**: il sito clienti apre la home e il gestionale apre l'agenda; entrambi sono installabili su dispositivi compatibili. La versione offline conserva solo pagine pubbliche e risorse statiche: prenotazioni, accesso e dati del gestionale richiedono la rete.

**Prenotazione online**: categoria → servizi multipli (prezzo e durata totale) → operatore preferito o “primo disponibile” → solo orari realmente liberi → dati e consensi → conferma. Link personale per spostare/annullare entro le regole del salone. Lista d'attesa automatica quando non ci sono posti.

**Motore prenotazioni** (`server/lib/booking.js`)
- servizi consecutivi con lo stesso operatore;
- **tempi di posa**: durante la posa l'operatore è libero e può servire un altro cliente;
- pause/pulizia dopo il servizio, orari salone ∩ turni operatore, ferie, assenze, ritardi, chiusure straordinarie;
- assegnazione automatica all'operatore meno carico;
- **nessuna doppia prenotazione**, anche con conferme simultanee: lock transazionale per operatore + vincolo di esclusione PostgreSQL (`busy_blocks`). Collaudato con due prenotazioni contemporanee sullo stesso orario: una sola riesce.

**Gestionale** (`/admin`, PWA installabile sullo smartphone)
- **Dashboard**: prenotazioni di oggi/settimana, da confermare, clienti in salone, incassi giorno/mese con confronto, clienti nuovi/abituali, cancellazioni, assenze, servizi più richiesti, operatori più impegnati, scontrino medio, prodotti più venduti, grafico incassi; filtri per date, operatore, categoria. Tutti i valori sono calcolati dai dati registrati.
- **Agenda**: vista giorno (colonne per operatore), settimana, mese; colori per operatore; **drag & drop** e ridimensionamento della durata; inserimento rapido cliccando sull'orario; ricerca; note; stati (da confermare, confermato, arrivato, in lavorazione, completato, cancellato, non presentato); appuntamenti ricorrenti; orari chiusi e assenze evidenziati; aggiornamento in tempo reale tra più dispositivi (SSE) con **controllo di versione** (nessuna sovrascrittura silenziosa).
- **Clienti / CRM**: scheda completa, storico appuntamenti e acquisti, frequenza visite, preferenze, **schede tecniche e formule colore**, foto prima/dopo (solo con consenso), pacchetti, gift card, punti, consensi privacy/marketing/foto; filtri inattivi, mai venuti, nuovi, compleanni; unione duplicati; export CSV; **GDPR**: export dati e anonimizzazione.
- **Staff e turni**: profilo, foto, colore, servizi abilitati, turni settimanali, ferie/assenze/chiusure, provvigioni.
- **Cassa**: apertura/chiusura cassa con quadratura contanti, conto da appuntamento, servizi e prodotti, sconti, promozioni e coupon, punti fedeltà, gift card, pacchetti prepagati, pagamenti misti, storno completo, storico.
- **Magazzino**: prodotti, categorie, fornitori, costi e prezzi, giacenze, scorta minima con avvisi, carico/scarico/uso nei trattamenti, vendita al banco, movimenti, valore magazzino, più venduti.
- **Promo e fedeltà**: promozioni a tempo, % o importo fisso, su singoli servizi, coupon, promo compleanno, pacchetti/abbonamenti a sedute, gift card digitali, programma punti configurabile, campagne a segmenti (inattivi, donna, uomo…).
- **Messaggi**: conferma, promemoria, modifica, cancellazione, recensione, compleanno, lista d'attesa, campagne. Testi modificabili, registro invii con esiti ed errori, consensi rispettati. Pulsante WhatsApp manuale sempre disponibile.
- **Report**: incassi per giorno, servizio, operatore (con provvigioni), metodo di pagamento, tipologia, spese, risultato, chiusure di cassa, export CSV.
- **Impostazioni**: dati salone, orari, regole di prenotazione, moduli attivabili/disattivabili, utenti e ruoli, domini, dati demo, registro attività. Logo, colori, font e contenuti del sito da **Sito pubblico**.

**Ruoli**: Amministratore · Responsabile salone · Receptionist · Operatore (vede l'agenda, gestisce lo stato dei *propri* appuntamenti e le schede tecniche; nessun accesso a cassa e report). I permessi sono verificati **sul server**.

---

## Architettura

```
server/
  index.js            server HTTP (Node.js, senza framework), sicurezza, routing
  lib/db.js           PostgreSQL (driver pg), transazioni, migrazioni automatiche
  lib/booking.js      motore disponibilità e prenotazioni
  lib/auth.js         password scrypt, sessioni su DB, ruoli e permessi
  lib/tenant.js       multi-tenant: risoluzione per dominio, impostazioni predefinite
  lib/notifications.js email (Resend/Brevo) e WhatsApp Cloud API
  lib/scheduler.js    promemoria, recensioni, compleanni
  routes/             API pubbliche, gestionale, sito SSR
  migrations/         schema SQL versionato
public/
  assets/             CSS/JS del sito e della prenotazione
  admin/              gestionale (SPA a moduli ES, nessun build necessario)
test/e2e.test.js      test end-to-end su PostgreSQL reale
```

- **Unica dipendenza**: `pg`. Nessun passaggio di build: su Replit basta `npm install` e `npm start`.
- **Multi-tenant**: tutte le tabelle hanno `tenant_id` e ogni query filtra per tenant; le sessioni valgono solo per il tenant in cui sono state create. Tenant risolto dal dominio (tabella `domains`) o da `DEFAULT_TENANT`. Predisposto per più sedi (`locations`).
- **Immagini** caricate dal gestionale salvate nel database (persistono anche su Autoscale), ridimensionate nel browser e verificate lato server; le foto dei clienti sono private.
- **Sicurezza**: password con scrypt + salt, cookie di sessione HttpOnly/SameSite/Secure, blocco dopo tentativi falliti, rate limiting su login e prenotazioni, protezione CSRF (origin + header), CSP restrittiva, validazione di tutti gli input, prevenzione CSV injection, honeypot anti-spam, registro attività.
- **Dati demo** separati (`is_demo`) ed eliminabili con un clic; le automazioni non inviano mai messaggi ai clienti demo.

## Test

```bash
TEST_DATABASE_URL=postgres://... npm test   # ATTENZIONE: svuota il database indicato
```
I test coprono: disponibilità e orari, prenotazione simultanea (anti doppia prenotazione), posa, privacy obbligatoria, spostamento/annullamento cliente, login e password, CSRF, agenda con controllo di versione, cassa con pagamento misto/magazzino/punti, gift card, dashboard e report, ruoli, GDPR, pagine pubbliche.

## Da completare / verificare con il salone

I dati iniziali vengono dal sito attuale del salone (bloomoil.it). Tutto si modifica dal gestionale.

- **Prezzi**: il sito non pubblica un listino. I trattamenti sono caricati con prezzo a zero, che sul sito e in prenotazione appare come “Prezzo in salone”. Impostarli da **Servizi e listino**.
- **Durate e tempi di posa**: sono indicative (45–120 minuti), da confermare con Soraya prima di aprire le prenotazioni al pubblico. Mancano i servizi di base (taglio, piega): aggiungerli se il salone li offre.
- **Orari**: dal sito, tutti i giorni 09:00–20:00 su appuntamento. Verificare giorni di chiusura e pause in **Impostazioni → Orari**.
- **Staff**: è presente solo Soraya. Aggiungere eventuali collaboratori da **Staff e turni**.
- **Foto**: nessuna foto è stata copiata dal sito (quelle presenti sono immagini di repertorio o materiali di fornitori). Copertina, foto “Chi siamo” e galleria si caricano da **Sito pubblico**; finché mancano, la home usa uno sfondo neutro con il logo.
- **Recensioni e Google**: nessuna recensione o valutazione è inserita. Il riquadro Google compare solo dopo aver indicato valutazione, numero di recensioni e link reali in **Sito pubblico**.
- **Social**: sul sito attuale i link Facebook e Instagram non portano a un profilo: da inserire in **Impostazioni → Salone**.
- **Dati legali, privacy e condizioni di prenotazione**: ragione sociale, P.IVA e testi vanno confermati dalla titolare o dal suo consulente prima della pubblicazione.
- **Email e WhatsApp**: nessun invio è attivo finché non si collega la casella del salone (vedi docs/INTEGRAZIONI.md).

Integrazioni che richiedono account esterni: vedi [docs/INTEGRAZIONI.md](docs/INTEGRAZIONI.md). Backup: [docs/BACKUP.md](docs/BACKUP.md).

---
Realizzato da **PromoApp** – software gestionali personalizzati.
