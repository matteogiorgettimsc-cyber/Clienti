# La Spesa Sfusa per te

L'app dei clienti della bottega La Spesa Sfusa (Via Lazio 66, Montegranaro): tessera punti, barattolo, missioni e buono.
È una pagina web come Magazzino e Lavoro: si apre dal link e si aggiunge alla schermata del telefono.

## Versione 1.5.0 – i punti partono il 1° gennaio

- I punti partono da un giorno (`regole/punti` → `avvio.dal`, lo sceglie il negozio nel Magazzino 1.46.0 › Regole dei punti; se manca vale il 1° gennaio 2027, vuoto = nessuna attesa). Prima di quel giorno le spese con la tessera si registrano ma danno 0 punti e non contano per le missioni; il benvenuto e «Porta un'amica» arrivano nel barattolo il giorno di partenza (`punti.js`).
- Le tessere di prova (scheda con `prova: true`, le segna il negozio) prendono i punti da subito. L'app lo sa dalla sua scheda, senza vedere i codici delle altre tessere.
- Fino alla partenza: avviso «I punti partono il 1° gennaio» in «Per te», nel benvenuto, nell'iscrizione, nelle Missioni e nelle Promozioni; le spese di prima hanno 0 punti con la data di partenza; niente «ti mancano…».
- Prove automatiche: `node --test prove/*.test.js` (15, di cui 4 sulla partenza).

## Versione 1.4.0 – il negozio conta le app installate

- Quando l'app è aperta dalla sua icona, scrive una volta sola nella scheda della tessera `installata: true` e la data (`installataIl`). Il Magazzino 1.40.0 conta iscritti e installati. Serve la regola nuova di Firestore (in `firestore.rules`: si possono cambiare solo quei due campi, e solo a vero); finché non c'è, l'app riprova a ogni apertura senza dare errori.

## Versione 1.3.0 – «Installa l'app» dal benvenuto

- Nel benvenuto, prima dell'iscrizione, il pulsante «Installa l'app» (e «Sulla schermata» nella Tessera): spariscono quando l'app è già aperta dalla sua icona. Su Android con Chrome apre la finestra di installazione; su iPhone Apple non lascia installare un sito da solo, quindi spiega i passi di iOS 26 (tre puntini › Condividi › Aggiungi alla schermata Home › Apri come app web › Aggiungi) e consiglia di installare prima di iscriversi, perché l'app dall'icona non vede i dati di Safari.

## Versione 1.2.0 – regole dei punti dal Magazzino

- Le regole dei punti (punti per euro, giorni di «Salvali tu» e degli ultimi giorni, buono, punti regalo, missioni, avviso) arrivano da Firebase (`regole/punti`), dove le salva il Magazzino 1.38.0 (Impostazioni › Regole dei punti, con PIN). Si rileggono a ogni lettura completa (all'apertura e ogni minuto) e restano sul telefono per quando manca internet.
- Ogni cambio vale da quando è salvato: le spese già fatte restano con le regole di prima (`punti.js`, regole a versioni).
- I numeri scritti nell'app (punti per euro, giorni, valore del buono, spesa minima, punti tolti) seguono le regole; ogni buono mostra il valore che aveva quando è stato guadagnato. Le Promozioni usano le stesse fasce di giorni.

## Versione 1.1.0 – sempre aggiornata

- Mentre l'app è aperta e davanti, ogni 3 secondi legge solo la scheda della tessera (`clienti/{codice}`, una lettura): quando il Magazzino (dalla 1.37.0) manda o corregge una spesa ci scrive `aggiornato`, e l'app rilegge le spese. I punti compaiono pochi secondi dopo «Fine spesa». Le spese si rileggono comunque ogni minuto (anche con un Magazzino più vecchio), la vetrina ogni 15 secondi; dopo 10 minuti davanti i controlli scendono a uno ogni 30 secondi, e con l'app chiusa o dietro non si legge niente.
- Promozioni ricalcolate per la data di oggi: i giorni si contano dalla data di scadenza (`scade`, dal Magazzino 1.37.0; per le vetrine vecchie dai giorni meno i giorni passati), così un prodotto scaduto sparisce e uno di «Salvali tu» passa negli ultimi giorni anche se il Magazzino non ha ripubblicato. Il prodotto della settimana vale solo nella sua settimana, il dolce nel suo mese.
- Benvenuto: 10 punti (dal 1/12/2026, prima 20).

## Versione 1.0.0 – ufficiale, per i clienti veri

- Tolta la parte di prova: niente barra blu «Versione di prova», niente pagina `#prova` con i clienti finti, la data finta e la spesa d'esempio, niente vetrina finta; le tessere dei clienti di prova (per esempio LSS FAM2 9QX4) non si aprono più.
- Un telefono che aveva un cliente di prova caricato torna da solo alla sua tessera vera (o al benvenuto, se non ne ha una).
- Il numero di versione è in fondo alla scheda «Tessera».
- I clienti della scheda per Anita restano solo per le prove automatiche, in `prove/scenari.js`.

## Versione 0.4.0 – Promozioni

- In «Per te», sotto il barattolo, le pubblicità a scorrimento dei prodotti che danno punti in più; in basso la nuova scheda «Promozioni»: missioni del mese con i loro prodotti (prodotto della settimana +20, dolce del mese +10, pane +20), ultimi giorni ×4, «Salvali tu» ×3, «Fatto in bottega» ×2, con il prezzo di oggi (senza prezzo barrato e senza la parola «sconto») e «fino a esaurimento».
- La vetrina la pubblica il Magazzino (dalla 1.35.0) in `vetrina/oggi`; le foto, caricate dalla scheda prodotto del Magazzino, stanno in `vetrinaFoto/{id}` e restano sul telefono (Cache Storage) finché non cambiano.
- In «Missioni» compaiono i prodotti di questa settimana e di questo mese. I clienti di prova hanno una vetrina di prova.

## Versione 0.3.0 – passo 2: collegata a Firebase e al Magazzino

- La tessera vera sta su Firebase in `clienti/{codice}`: l'app la crea all'iscrizione (una volta, senza punti) e la rilegge all'avvio, quando torna davanti e ogni minuto. Le spese le scrive il Magazzino (dalla 1.34.0) in `clienti/{codice}/spese/{id}` quando al Banco si scansiona la tessera e si chiude la spesa.
- Iscrizione con 20 punti (10 dal 1/12/2026), codice di un'amica (20 punti a lei e 30 a chi l'ha invitata alla prima spesa, li scrive il Magazzino), «Ho già la tessera» (cerca la scheda su Firebase).
- Tessera con QR e codice a barre (Code 128), stampabile in formato carta di credito.
- Barattolo verso i 200 punti, avviso dal 25 del mese, buono da 5 € su una spesa di almeno 40 €.
- Missioni del mese: prodotto della settimana (+20), pane della settimana (+20), dolce del mese (+10).
- Barra blu «apri la prova»: la tessera di questo telefono, i tre clienti di prova della scheda per Anita (dati finti, non toccano Firebase), il giorno della prova.
- Regole di Firestore: `firestore.rules` (si incollano nella console di Firebase). Senza password si legge solo la scheda di una tessera conoscendone il codice; il magazzino resta solo del negozio.

Fuori da questa versione: notifiche (passo 4), vetrina «Salvali tu», notizie e acquisti in app.

## Le regole dei punti (approvate da Matteo il 17 e il 19/11/2026)

| Il cliente compra | Punti per euro |
| --- | --- |
| Qualsiasi prodotto | 1 |
| Fatto in bottega | 2 |
| «Salvali tu»: scade tra 30 e 11 giorni | 3 |
| Scade tra 10 giorni o meno | 4 |

Per ogni riga prezzo × punti per euro, somma, un solo arrotondamento per difetto. Nella spesa con il buono si tolgono 5 punti.
200 punti nel mese = buono da 5 €, valido fino alla fine del mese dopo. Il 1° del mese punti e missioni ripartono da zero.
Il calcolo sta tutto in `punti.js`, che dal passo 3 userà anche il Magazzino.

## File

| File | Cosa fa |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | l'app |
| `punti.js` | il calcolo dei punti, dei buoni e delle missioni |
| `codici.js` | codice della tessera, codice a barre e QR |
| `prova.js` | i clienti di prova |
| `qrcode.js` | libreria per il QR (qrcode-generator 1.5.2 di Kazuhiko Arase, licenza MIT) |
| `fonts/` | caratteri Zilla Slab, IBM Plex Sans e Mono, Caveat (licenza SIL OFL 1.1, testi nella cartella) |
| `sw.js`, `manifest.webmanifest`, `icons/` | app sulla schermata e funzionamento senza internet |
| `prove/punti.test.js` | prove automatiche del calcolo |
| `firestore.rules` | regole di Firestore (copia di quelle della console) |

## Prove

Con Node.js 18 o più recente: `node --test prove/punti.test.js`.
Controllano l'esempio del riepilogo (49 punti) e i tre clienti della scheda per Anita (famiglia 287 punti con buono il 18, cliente fedele 219 con l'avviso «ti mancano 22 punti», cliente del pane 164 senza buono).

## Pubblicazione

GitHub Pages dal ramo `main`, cartella principale. A ogni nuova versione cambiano `VERSIONE` in `app.js` e `CACHE` in `sw.js`.
