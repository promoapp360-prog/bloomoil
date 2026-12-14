# Bloom Oil Hair Spa

Sito del salone, prenotazioni online e gestionale in italiano per Bloom Oil Hair Spa by Soraya (Via Marche 60, 00187 Roma).

## Vincoli del progetto

- Conservare l'applicazione Node.js così com'è: non riscriverla, non convertirla in React e non ristrutturarla.
- Conservare Node.js 20, PostgreSQL 16 e la configurazione autoscale.
- Non aggiungere dati demo e non eseguire `npm run seed:demo` sul database del salone.
- Il salone servito per impostazione predefinita è `bloom-oil` (`DEFAULT_TENANT`).
- Usare solo contatti e informazioni presi dal sito del salone o confermati dalla titolare. Non inserire recensioni, valutazioni, foto o prezzi non verificati.
- Questo progetto è dedicato a un solo salone: non devono comparire nomi o dati di altre attività (lo verifica `test/brand.test.js`).

## Avvio

- `npm install`
- `npm start` esegue `node server/index.js`.
- Richiede `DATABASE_URL`, gestito da Replit (pannello Database → PostgreSQL).
- Al primo avvio servono i Secrets `ADMIN_PASSWORD` (password dell'utente iniziale `bloom-admin`) e, per i link nelle email, `PUBLIC_BASE_URL`. Elenco completo in `.env.example`.
- In sviluppo l'applicazione applica le proprie migrazioni. In pubblicazione (`REPLIT_DEPLOYMENT=1`) lo schema è gestito da Replit Publish: l'avvio verifica in sola lettura le tabelle e le colonne necessarie, senza ripetere le migrazioni. Il salone predefinito viene inizializzato se manca.
- Sito pubblico: `/`. Prenotazione: `/prenota`. Area clienti: `/area-clienti`. Gestionale: `/admin`. Stato: `/healthz`.

## Integrazione con l'anteprima

Il servizio web (`artifacts/bloomoil`) esegue `npm start` dalla radice del progetto. Non usa Vite o React.
Il servizio API del modello iniziale non deve intercettare `/api`, che appartiene all'applicazione.

## Test

- Test senza database: `env -u TEST_DATABASE_URL npm test`.
- Non puntare `TEST_DATABASE_URL` al database normale o di produzione: `test/e2e.test.js` elimina lo schema del database di test.
- Verifiche nel browser (Chromium, solo dati sintetici con ROLLBACK): `RUN_APPOINTMENT_UI_TEST=1 RUN_AGENDA_UI_TEST=1 RUN_CUSTOMER_UI_TEST=1 node --experimental-websocket scripts/check-appointment-ui.js`.

## Regole di comportamento da conservare

- **Prenotazioni**: nessuna doppia prenotazione online (lock per operatore e controllo dei blocchi occupati). Dal gestionale i doppioni sono consentiti solo a Proprietario e Reception. La forzatura vale solo fuori turno, mai sopra ferie, pause o assenze.
- **Tempi di posa**: durante la posa l'operatore è libero; un servizio che inizia durante una posa deve finire prima della ripresa del lavoro.
- **Prezzi**: un prezzo a zero viene mostrato come “Prezzo in salone” sul sito e nella prenotazione. I prezzi per operatore sono facoltativi.
- **Ruoli**: Base vede solo l'occupazione della propria agenda; Individuale vede i propri clienti e le note tecniche; Reception gestisce agende, clienti e cassa del giorno; admin e manager rappresentano il Proprietario. I permessi si verificano sul server.
- **Cassa**: movimenti append-only, incassi idempotenti, rimborsi come registrazioni manuali (nessun denaro inviato tramite provider), ricevuta PDF non fiscale.
- **Area clienti**: separata da `/admin` per account, cookie e autorizzazioni; account creato solo dopo la verifica dell'email; prenotazione senza registrazione con codice monouso.
- **Comunicazioni**: email e WhatsApp partono solo se il provider del salone è configurato; senza provider gli invii falliscono in modo esplicito. Le comunicazioni promozionali richiedono il consenso. Promemoria 24 ore e 2 ore prima, senza invii retroattivi. Non usare “Invia prova” con destinatari reali durante i test.
- **Lista d'attesa**: gli inviti per il posto libero richiedono la conferma del cliente, senza assegnazione automatica.
- **Importazione clienti da CSV**: tutte le righe e le colonne originali vengono conservate, senza unire clienti; i consensi importati non attivano comunicazioni automaticamente.
- **Pubblicazione**: mai automatica. I contenuti di anteprima e produzione sono separati: ripubblicare il codice non trasferisce foto e impostazioni.

Dettagli: `docs/AGENDA-ESTESA.md`, `docs/AREA-CLIENTI-GMAIL.md`, `docs/INTEGRAZIONI.md`, `docs/BACKUP.md`.
