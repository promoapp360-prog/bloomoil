# Agenda estesa

## Comportamento

- Agenda desktop ampia: il menu è nascosto inizialmente e riappare avvicinando il puntatore al bordo sinistro. Il pulsante menu in alto ripristina la disposizione normale; su smartphone resta il Menu della barra inferiore.
- Sette pulsanti data consentono di scegliere rapidamente i giorni. Sono mantenuti calendario, viste giorno/settimana/mese, scala e scorciatoie.
- Il filtro settimanale include Tutto lo staff. Origine online in rosso, inserimento salone in blu, con legenda e descrizione accessibile; stato e pagamento mantengono le proprie indicazioni.
- Riprogramma permette di scegliere un punto dell’agenda oppure usare il modulo data/orario. Modifica durata nel dettaglio offre l’alternativa al ridimensionamento trascinato, anche su touch.
- La durata complessiva modifica il servizio che termina per ultimo, senza eliminare gli altri servizi o accorciare i tempi di posa.
- Blocchi operatore: Pausa, Ferie, Uscita, Pranzo, Riunione, Tempo libero e descrizione personalizzata. Restano disponibili i blocchi multipli.
- Ricorrenza: intervallo settimanale e data finale inclusiva, fino a 52 appuntamenti. Le date non disponibili vengono saltate e segnalate. Errori inattesi fanno annullare il gruppo della richiesta.
- Proprietario e Reception possono selezionare esplicitamente Consenti fuori turno, con avviso. L’opzione supera soltanto apertura/turno: non supera assenze, pause o appuntamenti. Individuale non può forzare il turno, neppure chiamando direttamente l’API.

## Verifica eseguita

```
env -u TEST_DATABASE_URL RUN_WAITLIST_DB_TEST=1 npm test
RUN_APPOINTMENT_UI_TEST=1 RUN_AGENDA_UI_TEST=1 node --experimental-websocket scripts/check-appointment-ui.js
```

- 51 test superati, un vecchio test distruttivo intenzionalmente escluso senza TEST_DATABASE_URL.
- Browser autenticato desktop e touch: menu, giorni rapidi, colori, creazione con ricorrenza fino alla data, modifica durata senza trascinamento, blocchi multipli, lista attesa e regressioni cassa.
- Forzatura fuori turno verificata via API: creazione e spostamento; rifiuto di sovrapposizioni e assenze anche se viene trasmesso il vecchio parametro ignore_absences; rifiuto per Individuale.
- Spostamento condiviso in conflitto: versioni, orari e righe originali rimangono invariati.
- Solo dati sintetici isolati in transazione, annullati al termine. Nessun invio email o pagamento reale.
- Avvio del servizio e pagina di accesso verificati. L’area autenticata è stata verificata dal collaudo browser, non dalla cattura pubblica dell’anteprima.

## Rilascio

Nessuna dipendenza, migrazione o costo ricorrente aggiuntivo. Non pubblicato automaticamente. L’invio degli inviti email resta subordinato alla configurazione del salone, fuori da questo intervento.
