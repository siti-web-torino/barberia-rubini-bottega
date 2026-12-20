# Barberia Rubini — La Bottega

La pagina è statica. Per provarla in locale, dalla cartella del progetto avvia `python3 -m http.server 8000` e apri [la pagina iniziale](http://localhost:8000/). Non serve compilare i file.

## Contenuti

Il file `contenuti.js` contiene le informazioni pubbliche per la pagina e la demo. Usa `null` o un elenco vuoto per i dati ancora da confermare.

- In `services`, conserva gli identificatori stabili. `price` e `duration` sono stringhe già formattate con le unità di misura.
- In `team`, compila `name`, `bio`, `passion` e `quote` con testi autorizzati. Nella demo si vedono la poltrona e una domanda introduttiva. Con un nome reale la domanda scompare. Verifica anche le foto prima di pubblicare i nomi.
- In `reviews`, ogni recensione richiede `text` e `author`. La sezione compare solo con almeno una voce completa.
- In `contacts`, inserisci indirizzo, collegamento HTTPS alle indicazioni, orari come elenco di righe, telefono e collegamento HTTPS a Instagram.

## Fotografie

Le fotografie di anteprima sono illustrative. Per sostituirle, conserva la coppia `assets/nome.webp` e `assets/nome-sm.webp` con la versione piccola larga 700 pixel. Aggiorna didascalia, descrizione, punto di centratura e larghezza in `photos`. Le immagini principali di apertura, filosofia e valori sono caricate direttamente anche da `index.html`. Aggiorna i rispettivi testi alternativi e le larghezze se cambiano le foto.

L’ordine degli album si modifica in `atmosphere` e `portraits`. Se disponibile, `heroVideo` può indicare il percorso di un breve filmato della prima scena. La pagina mantiene la foto con movimento ridotto. Per i social usa `assets/condivisione.jpg` di 1200 × 630 pixel. Aggiorna le URL assolute nei metadati se cambia il dominio.

## Prenotazioni

La pagina usa una demo locale in `booking.js`. Gli orari sono esempi, i campi dei contatti sono disabilitati e la conferma non invia dati. Il collegamento dal listino passa il servizio selezionato. Quello dal profilo preseleziona la poltrona e lascia la possibilità di cambiare preferenza.

Per collegare il gestionale, mappa gli identificatori di servizi e barbieri agli ID reali. Il metodo `availability` riceve servizio, barbiere facoltativo e mese in formato `YYYY-MM`. L'interfaccia si aspetta una mappa da giorno `YYYY-MM-DD` a elenco di orari `HH:mm`. Il gestore della conferma attuale tratta solo l'esito `demo`.

Prima del passaggio alle prenotazioni reali vanno collegati la raccolta dei contatti, la verifica e la prenotazione atomica sul server, gli esiti di conferma e conflitto e la cancellazione. Mantieni credenziali e dati dei clienti sul server. L'anteprima ha il metadato `noindex`.
