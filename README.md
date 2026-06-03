# Giochi per Imparare

Mini piattaforma educativa statica con **otto giochi offline**:

1. **Gioco delle Tabelline** — moltiplicazioni da 1 a 10
2. **Gioco di Inglese** — vocaboli semplici inglese ↔ italiano
3. **Gioco di Addizioni e Sottrazioni** — calcoli con livelli facile/medio/difficile
4. **Che ora è?** — leggere l’orologio analogico
5. **Maggiore, Minore, Uguale** — confrontare numeri con >, <, =
6. **Sequenze Numeriche** — trovare il numero mancante
7. **Memory Educativo** — trova le coppie (memoria, inglese, matematica)
8. **Problemi Facili** — piccoli problemi matematici testuali

Pensata per bambini (es. seconda elementare), utilizzabile su iPad, desktop e telefono. **Nessuna connessione internet** dopo l’installazione.

## Contenuto

| File         | Descrizione                              |
| ------------ | ---------------------------------------- |
| `index.html` | Hub e schermate degli otto giochi        |
| `style.css`  | Stili condivisi e layout responsive      |
| `script.js`  | Logica di tutti i giochi e suoni         |
| `README.md`  | Questa guida                             |

## Requisiti

- Solo HTML, CSS e JavaScript vanilla (nessun npm, nessun backend)
- Browser moderno (Safari su iPad consigliato)
- Nessuna pubblicità, nessun tracciamento, nessuna chiamata di rete

## Installazione su NAS

1. **Copia l’intera cartella** nel percorso web del NAS (`www`, `web`, `public`, ecc.). Puoi chiamarla ad esempio `giochi` o `tabelline`.

2. **Apri dal browser** l’indirizzo del NAS, ad esempio:
   ```
   http://IP_DEL_NAS/giochi/
   ```
   Sostituisci `IP_DEL_NAS` con l’indirizzo reale (es. `192.168.1.50`).

3. **Su iPad:** apri **Safari**, visita l’URL e, se vuoi, usa **Condividi → Aggiungi a Home** per un’icona sulla schermata Home.

## Schermata iniziale

All’apertura compare **“Giochi per Imparare”** con otto card in griglia a due colonne (comoda su iPad).

I giochi da 1 a 7 mantengono la logica già presente.

## Problemi Facili

- **Livelli:** Facile (add/sot fino a 20), Medio (fino a 50, due passaggi), Difficile (fino a 100, anche piccoli gruppi ripetuti)
- Problemi generati da template (frutta, figurine, caramelle, matite, ecc.)
- Quattro risposte multiple plausibili, senza duplicati
- Statistiche: corrette, sbagliate, serie positiva
- Record in `bestWordProblemsScore` (percentuale di risposte corrette)
- Pulsanti: Nuovo problema, Ricomincia, Torna alla scelta gioco

## Memory Educativo

- **Modalità:** Inglese↔Italiano, Tabellina↔Risultato, Numero↔Parola, Mista
- **Livelli:** 6 / 8 / 10 coppie
- Record in `bestMemoryScore` (meno mosse; a parità meno tempo)

## Suoni

Generati nel browser (Web Audio API), disattivabili dalla schermata di ogni gioco. Preferenza condivisa. Funzionano offline.

## Privacy

Tutti i dati restano sul dispositivo (record nel browser). Nessun dato inviato in rete.
