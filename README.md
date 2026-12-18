# D&D Player's Handbook (2024) — Traduzione Italiana per Foundry VTT

Traduzione italiana **non ufficiale** del modulo premium *Dungeons & Dragons Player's Handbook* (2024) per **Foundry VTT v14**, con **conversione automatica al sistema metrico** di distanze, gittate, velocità e pesi.

![Ultima versione](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FLoreSchaeffer%2Fdnd-players-handbook-2024-it-foundryVTT%2Freleases%2Flatest%2Fdownload%2Fmodule.json&query=version&style=for-the-badge&logo=databricks&logoColor=violet&label=Ultima%20versione&color=violet)
![Foundry minimo](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FLoreSchaeffer%2Fdnd-players-handbook-2024-it-foundryVTT%2Freleases%2Flatest%2Fdownload%2Fmodule.json&query=compatibility.minimum&style=for-the-badge&logo=foundryvirtualtabletop&label=Foundry%20minimo&color=orange)
![Foundry verificato](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fgithub.com%2FLoreSchaeffer%2Fdnd-players-handbook-2024-it-foundryVTT%2Freleases%2Flatest%2Fdownload%2Fmodule.json&query=compatibility.verified&style=for-the-badge&logo=foundryvirtualtabletop&label=Foundry%20verificato&color=orange)
![Download totali](https://img.shields.io/github/downloads/LoreSchaeffer/dnd-players-handbook-2024-it-foundryVTT/total?style=for-the-badge&logo=github&color=teal)

## Requisiti

| Componente | Versione |
| --- | --- |
| [Foundry VTT](https://foundryvtt.com/) | v14 |
| Sistema [D&D 5e](https://foundryvtt.com/packages/dnd5e/) (`dnd5e`) | ≥ 6.1.0 |
| Modulo ufficiale **Player's Handbook** (`dnd-players-handbook`) | ≥ 3.0.0 (acquistato e installato) |
| Modulo [Babele](https://foundryvtt.com/packages/babele) (`babele`) | ≥ 2.9.1 |
| *Consigliato:* [Traduzione Italiana per D&D 5e](https://github.com/LoreSchaeffer/dnd5e-it-translation-foundryVTT) (`dnd5e-it-translation`) | ≥ 3.1.0 |

> Il modulo `dnd5e-it-translation` è fortemente consigliato: fornisce la traduzione del sistema D&D 5e e la terminologia condivisa, garantendo un'esperienza completamente in italiano.

## Installazione tramite Manifest URL

Indirizzo del manifest da copiare:

```
https://github.com/LoreSchaeffer/dnd-players-handbook-2024-it-foundryVTT/releases/latest/download/module.json
```

1. Avvia Foundry VTT e apri la scheda **Moduli Aggiuntivi** (*Add-on Modules*) dalla schermata di configurazione.
2. Clicca su **Installa Modulo** (*Install Module*).
3. Incolla l'indirizzo qui sopra nel campo **URL del Manifest** in fondo alla finestra e clicca su **Installa**.
4. Assicurati di avere installati anche `dnd-players-handbook`, `babele` e (consigliato) `dnd5e-it-translation`.
5. Avvia il tuo Mondo di gioco con sistema D&D 5e, apri **Gestisci Moduli** e attiva **D&D Manuale del Giocatore (2024) — Traduzione Italiana** insieme alle sue dipendenze.
6. Imposta la lingua di Foundry su **Italiano** (*Configura Impostazioni → Lingua*) e ricarica il mondo.

Gli aggiornamenti successivi vengono rilevati automaticamente da Foundry tramite lo stesso manifest.

## Cosa è tradotto

Tutti i **9 compendi** del Player's Handbook, per un totale di **1.583 voci** e **626 pagine di manuale**:

| Compendio | Voci |
| --- | ---: |
| Manuale del Giocatore (diario: 47 capitoli, 626 pagine) | 47 |
| Classi (classi, sottoclassi e privilegi) | 534 |
| Incantesimi | 392 |
| Equipaggiamento | 258 |
| Attori | 146 |
| Origini (specie e background) | 80 |
| Talenti | 75 |
| Tabelle Casuali | 27 |
| Effetti | 24 |

Inoltre:

- **Cartelle dei compendi** tradotte.
- **Avanzamenti** di classi, sottoclassi e origini (titoli e suggerimenti).
- **Stringhe dell'interfaccia** del modulo (navigazione del diario, impostazioni, fonte "Manuale del Giocatore (2024)").
- **Conversione metrica automatica** (piedi → metri, miglia → chilometri, libbre → chilogrammi) per gittate, aree, velocità, sensi, portata e pesi:
  - con `dnd5e-it-translation` attivo, il modulo segue l'impostazione globale di conversione di quel modulo, producendo risultati identici indipendentemente dall'ordine di caricamento;
  - in **modalità standalone** (senza `dnd5e-it-translation`), è disponibile l'impostazione dedicata **Conversione Metrica Automatica** nelle impostazioni del modulo.

## Nota legale / Disclaimer

Questo è un progetto amatoriale di traduzione **non ufficiale**, realizzato da fan e **non affiliato, approvato o sponsorizzato da Wizards of the Coast** né da Foundry Gaming LLC.

*Dungeons & Dragons*, *D&D*, *Player's Handbook* e i relativi marchi sono di proprietà di Wizards of the Coast LLC.

Questo modulo **non contiene alcun contenuto originale in inglese** del manuale e **non funziona da solo**: per utilizzarlo è **necessario possedere legalmente** il modulo ufficiale `dnd-players-handbook` su Foundry VTT. Il modulo si limita a fornire le traduzioni applicate tramite Babele ai compendi ufficiali.

## Supporto

Hai trovato un errore di traduzione o un problema? [Apri una issue](https://github.com/LoreSchaeffer/dnd-players-handbook-2024-it-foundryVTT/issues) qui su GitHub.

## Sviluppo e Release

Requisiti: Node.js ≥ 22.

```bash
npm ci                    # installa le dipendenze di sviluppo
npm test                  # test unitari (non richiedono i sorgenti estratti)
npm run check:json        # verifica la sintassi di module.json, lang/*.json e compendium/*.json
npm run build:release     # genera dist/module.zip e dist/module.json
```

La pipeline di traduzione (`npm run unpack`, `npm run generate`, `npm run validate`) richiede i sorgenti estratti localmente dal modulo ufficiale nella cartella `_extracted/`, che **non viene mai pubblicata** nel repository.

Per pubblicare una nuova versione:

1. Aggiorna `"version"` e l'URL `"download"` in `module.json` (es. `1.0.1` e `.../releases/download/v1.0.1/module.zip`).
2. Esegui il commit delle modifiche.
3. Crea e pubblica il tag:

   ```bash
   git tag v1.0.1 && git push --tags
   ```

Il workflow GitHub Actions [`release.yml`](.github/workflows/release.yml) esegue test e controlli JSON, compila il pacchetto e pubblica la release allegando `module.json` e `module.zip`. È possibile avviarlo anche manualmente da **Actions → Publish Foundry release → Run workflow**, indicando il tag.
