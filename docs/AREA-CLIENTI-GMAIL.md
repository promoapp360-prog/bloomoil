# Area clienti reale e Gmail

## Stato

La demo senza password è stata rimossa. `/area-clienti` gestisce account reali e accessi ospite; `/admin` rimane l'accesso riservato allo staff, con identità, permessi e cookie indipendenti.

Gmail è configurato e abilitato nell’anteprima usando la casella del salone e il Secret dedicato alla password per app. Il nome mittente è sempre **Bloom Oil Hair Spa**. Una singola email di prova autorizzata è stata accettata dal server SMTP Google; resta da confermare la ricezione nella casella. L’ambiente pubblicato riceve la configurazione al prossimo Publish. Non sono stati collegati account di PromoApp o di altri clienti.

## Flussi disponibili

- Registrazione autonoma con nome, cognome, email, password e consenso privacy. Il numero è facoltativo nell'account; il modulo di prenotazione continua a richiederlo.
- L'account nasce solo dopo la verifica dell'email tramite codice monouso. Una nuova richiesta di registrazione non modifica un account già verificato.
- Accesso con email/password e recupero password via codice email. Il recupero revoca le precedenti sessioni cliente, senza intervenire sull'amministrazione.
- Prenotazione senza account in `/prenota`: email obbligatoria, riferimento prenotazione e codice inviato via email. Il codice autorizza soltanto quell'appuntamento.
- Le prenotazioni effettuate mentre si è connessi vengono associate all'account verificato. Un appuntamento ospite si può aggiungere al proprio account verificando il codice inviato **alla stessa email**.
- Lo staff autorizzato usa **Invia accesso cliente** nel dettaglio di un appuntamento, anche preesistente. Conferma il destinatario prima dell'invio. Un cambio destinatario richiede un'ulteriore conferma e revoca precedenti codici, sessioni ospite, associazione all'account e vecchi link.
- Non vengono attribuiti appuntamenti storici confrontando nome o telefono e non si convertono automaticamente le schede importate in account.
- Il modulo pubblico non aggiorna di nascosto i recapiti delle schede importate. Riutilizza soltanto una corrispondenza univoca completa; altrimenti crea la scheda della nuova prenotazione.
- Consultazione, spostamento e annullamento rispettano disponibilità, conflitti, versione, stati finali e anticipo minimo già previsti dal gestionale. Per gli appuntamenti con assegnazioni complesse a più operatori si mantiene la regola esistente: lo spostamento si richiede al salone. Consultazione e annullamento autorizzato restano disponibili.
- I precedenti link `/prenotazione/:token` rimangono compatibili. Le nuove prenotazioni non ricevono un link che permetta di saltare la verifica email.

## Attivazione successiva

Usare **esclusivamente una casella Gmail o Google Workspace appartenente al salone**, abilitata all'invio SMTP. Non usare la normale password dell'account Google nel gestionale.

Configurare con gli strumenti Secrets/variabili di Replit, senza inserire valori in codice, chat o file:

| Chiave | Funzione |
| --- | --- |
| `GMAIL_USER` | Indirizzo effettivo della casella del salone |
| `GMAIL_APP_PASSWORD` | Password per le app Google, se disponibile sull'account |
| `PUBLIC_BASE_URL` | Origine HTTPS pubblica verificata del salone |
| `GMAIL_ENABLED` | Impostare `true` soltanto dopo aver confermato titolarità e configurazione |
| `SESSION_SECRET` | Secret di sessione del progetto, già previsto dall'app |

Le password per le app dipendono dalle impostazioni di sicurezza Google e possono non essere disponibili per tutti gli account. In quel caso valutare il collegamento OAuth della casella del salone prima di attivare gli invii; non abbassare la sicurezza Google e non riutilizzare un collegamento di titolarità sconosciuta.

Il trasporto predisposto usa `smtp.gmail.com:465`, TLS verificato, timeout e mittente corrispondente alla casella configurata. Non apre processi persistenti o servizi esterni aggiuntivi. L'invio rimane soggetto ai limiti e alle condizioni della casella Google. Non sono stati attivati abbonamenti.

Con Gmail abilitato anche conferme, promemoria e documenti già supportati usano il nuovo trasporto. I provider precedenti restano compatibili con il codice esistente, ma non sono usati come ripiego quando è selezionato Gmail.

Nell’anteprima sono attive le email operative del salone: conferme/richieste di prenotazione, spostamenti, annullamenti e promemoria, oltre agli avvisi al salone per nuove prenotazioni online. Sono stati attivati soltanto i sei modelli email operativi; impostazioni promozionali, auguri e relativi consensi restano invariati. Nei flussi amministrativi rimane valida la scelta dello staff “Avvisa cliente”.

Gli inviti della lista d’attesa sono attivi nell’anteprima con Gmail, priorità FIFO e scadenza **120 minuti (2 ore)**, confermata dal titolare. Il cliente deve confermare esplicitamente l’invito: non viene prenotato automaticamente un posto. Questa configurazione non trasferisce in produzione le impostazioni salvate nel database di sviluppo; il gestionale pubblicato richiede una verifica e un’attivazione separate.

## Errori e sicurezza

- Senza configurazione completa non si creano account né nuove prenotazioni pubbliche che richiederebbero un codice non consegnabile. Il sito mostra il motivo; gli account già verificati possono ancora accedere.
- Se SMTP fallisce **dopo** il salvataggio dell'appuntamento, la risposta distingue chiaramente prenotazione registrata e invio fallito. Non invita a riprenotare. Il medesimo invio del modulo non crea un secondo appuntamento.
- “Inviato” significa accettato da Gmail, non prova della consegna in posta in arrivo. Controllare anche spam e i limiti della casella durante il collaudo reale.
- Codici di otto cifre, validi 15 minuti, massimo cinque tentativi salvati e verificati lato server. Nuovi codici invalidano quelli precedenti per lo stesso scopo.
- Codici e cookie non sono conservati in chiaro nel database né nel registro notifiche. Non registrare mai contenuti delle email di sicurezza o risposte SMTP complete.
- Cookie cliente HttpOnly, SameSite Lax e Secure in produzione. Token casuali salvati come hash; nessun riutilizzo delle sessioni amministrative.
- API e pagina privata senza cache; nessuna memorizzazione dei dati cliente nel service worker.
- Nessuna nota interna, scheda tecnica o esportazione anagrafica viene restituita all'area clienti.
- L'anonimizzazione di una scheda revoca le autorizzazioni ospite dei suoi appuntamenti. Gli account sono identità email autonome: non vanno cancellati automaticamente in base al recapito condiviso di una scheda importata.

## Database e pubblicazione

`009_customer_access.sql` è additiva: nessun reset o trasferimento di clienti e nessuna modifica di appuntamenti preesistenti. Le vecchie tabelle della demo non vengono eliminate né più utilizzate dai percorsi web. Lo sviluppo applica la migrazione; la produzione riceve lo schema soltanto con Publish e verifica i nuovi campi prima dell'avvio.

Non pubblicare automaticamente. Prima del rilascio abilitato al pubblico: configurare la casella del salone, autorizzare un destinatario di prova, verificare una consegna reale e provare da due browser separati account/ospite e staff.

## Verifiche ripetibili

```sh
env -u TEST_DATABASE_URL RUN_WAITLIST_DB_TEST=1 npm test
RUN_APPOINTMENT_UI_TEST=1 RUN_AGENDA_UI_TEST=1 RUN_CUSTOMER_UI_TEST=1 \
  node --experimental-websocket scripts/check-appointment-ui.js
```

La prova browser usa solo tenant e destinatari sintetici in transazione con ROLLBACK e intercetta il trasporto email nel solo processo di test. Non invia messaggi e non cambia credenziali reali. Le schermate sono nella directory locale `screenshots/`, esclusa da Git.
