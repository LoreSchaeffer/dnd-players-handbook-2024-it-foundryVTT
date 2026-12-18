# PHB 2024 Italian Translation Guide & Authoritative Glossary

This document is the single source of truth for translating the official **Dungeons & Dragons Player's Handbook (2024)** (`dnd-players-handbook` 3.0.0 / `dnd5e` 6.1.0 / Foundry VTT v14) into Italian for `dnd-players-handbook-it`.

All terminology is aligned with the official Italian ***Manuale del Giocatore 2024*** (Wizards of the Coast). Where `example/dnd5e-it-translation-foundryVTT/` (built primarily on 2014 SRD conventions and partial 2024 drafts) diverges or is internally inconsistent, the reconciled 2024 decision is explicitly marked in the **Reconciliation Notes**.

---

## 1. Core Rules & D&D 2024 Terminology

### 1.1 Foundational 2024 Concepts

| English | Italian (Official PHB 2024) | Notes / Usage |
| --- | --- | --- |
| D20 Test | Test del d20 | Umbrella term for ability checks, attack rolls, and saving throws. (`example/content24.json` uses *Test del D20*; lowercase `d20` in prose.) |
| Ability Check | Prova di caratteristica | Lowercase in prose (`prova di Forza`, `prova di Destrezza (Furtività)`). |
| Attack Roll | Tiro per colpire | Never *"tiro d'attacco"*. |
| Saving Throw / Save | Tiro salvezza / TS | Never *"tiro di salvezza"*. |
| Difficulty Class (DC) | Classe Difficoltà (CD) | Always `CD` (never `DC`). |
| Armor Class (AC) | Classe Armatura (CA) | Always `CA` (never `AC`, including `effects` pack names: `AC +1` -> `CA +1`). |
| Hit Points (HP) | Punti Ferita (PF) | Singular: *Punto Ferita*. |
| Temporary Hit Points | Punti Ferita Temporanei | — |
| Hit Point Dice / Hit Dice | Dadi Vita (sing. Dado Vita) | PHB 2024 renames *Hit Dice* to *Hit Point Dice*. |
| Heroic Inspiration | Ispirazione Eroica | PHB 2024 replacement for *Inspiration* (reroll any die). |
| Proficiency / Proficiency Bonus | Competenza / Bonus di Competenza | Invariable in plural (*Bonus di Competenza*). |
| Expertise | Maestria | Doubles Proficiency Bonus on a skill check. |
| Advantage / Disadvantage | Vantaggio / Svantaggio | `ha Vantaggio a...`, `subisce Svantaggio a...` (lowercase in prose unless emphasized as rule term). |
| Short Rest / Long Rest | Riposo Breve / Riposo Lungo | — |
| Initiative | Iniziativa | — |
| Opportunity Attack | Attacco di Opportunità | — |
| Unarmed Strike | Colpo senz'armi | Covers Damage, Grapple, and Shove options in 2024. |
| Improvised Weapon | Arma improvvisata | — |
| Action / Bonus Action / Reaction | Azione / Azione Bonus / Reazione | Never *"azione aggiuntiva"* for Bonus Action. |
| Free / Object Interaction | Interazione con un oggetto | — |
| Concentration | Concentrazione | — |
| Ritual | Rituale | — |
| Cantrip | Trucchetto | — |
| Spell Slot | Slot incantesimo | Invariable: *uno slot incantesimo*, *due slot incantesimo*. |
| Spellcasting Focus | Focus da incantatore | — |
| Attunement | Sintonia | `entrare in sintonia con`, `richiede sintonia`. |
| Difficult Terrain | Terreno difficile | — |
| Cover (Half / Three-Quarters / Total) | Copertura (a metà / tre quarti / totale) | — |
| Lightly Obscured / Heavily Obscured | Leggermente oscurato / Pesantemente oscurato | — |
| Bright Light / Dim Light / Darkness | Luce intensa / Luce fioca / Oscurità | — |
| Resistance / Immunity / Vulnerability | Resistenza / Immunità / Vulnerabilità | — |
| Damage Threshold | Soglia di danno | Used on vehicles and objects. |
| Challenge Rating (CR) | Grado di Sfida (GS) | — |
| Experience Points (XP) | Punti Esperienza (PE) | — |
| Stat Block | Blocco delle statistiche | — |
| Attitude (Friendly / Indifferent / Hostile) | Atteggiamento (Amichevole / Indifferente / Ostile) | Used by the *Influence* action. |
| Nonplayer Character (NPC) | Personaggio Non Giocante (PNG) | — |
| Player Character (PC) | Personaggio Giocante (PG) | — |
| Dungeon Master (DM) / Game Master (GM) | Dungeon Master (DM) / Game Master (GM) | Match source abbreviation (`DM` -> `DM`, `GM` -> `GM`). |

---

### 1.2 Character Origins, Species & Feat Categories (2024)

| English | Italian (Official PHB 2024) | Notes / Reconciliation |
| --- | --- | --- |
| Origin | Origine | Encompasses Background + Species. |
| Species | Specie | Replaces 2014 *Race* (*Razza*). Never use *Razza* for 2024 rules. |
| Lineage / Legacy | Lignaggio / Retaggio | *Elven Lineage* = *Lignaggio Elfico*; *Gnomish Lineage* = *Lignaggio Gnomesco*; *Fiendish Legacy* = *Retaggio Immondo*; *Giant Ancestry* = *Discendenza Gigantica*; *Draconic Ancestry* = *Discendenza Draconica*. |
| Background | Background | Kept as *Background* in official Italian PHB 2024. |
| Feat | Talento | — |
| Origin Feat | Talento di Origine | New 2024 category (granted by Background / Human *Versatile*). |
| General Feat | Talento Generale | New 2024 category (level 4+). |
| Fighting Style Feat | Talento di Stile di Combattimento | New 2024 category (previously class-only features). |
| Epic Boon Feat | Talento di Dono Epico | New 2024 category (level 19+). Individual feats: *Dono di/del/della ...*. |
| Armor Training | Addestramento nelle Armature | PHB 2024 renames *Armor Proficiency* to *Armor Training*. |
| Weapon Mastery | Padronanza delle Armi | Core 2024 martial feature and weapon property system (reserve *Maestria* strictly for *Expertise*). |

#### PHB 2024 Species (`origins` pack)

| English | Italian |
| --- | --- |
| Aasimar | Aasimar |
| Dragonborn | Dragonide |
| Dwarf | Nano |
| Elf (Drow / High Elf / Wood Elf) | Elfo (Drow / Elfo Alto / Elfo dei Boschi) |
| Gnome (Forest Gnome / Rock Gnome) | Gnomo (Gnomo delle Foreste / Gnomo delle Rocce) |
| Goliath | Goliath |
| Halfling | Halfling |
| Human | Umano |
| Orc | Orco |
| Tiefling (Abyssal / Chthonic / Infernal) | Tiefling (Abissale / Ctonio / Infernale) |

#### PHB 2024 Backgrounds (`origins` pack)

| English | Italian | English | Italian |
| --- | --- | --- | --- |
| Acolyte | Accolito | Hermit | Eremita |
| Artisan | Artigiano | Merchant | Mercante |
| Charlatan | Ciarlatano | Noble | Nobile |
| Criminal | Criminale | Sage | Sapiente *(reconciled: see note)* |
| Entertainer | Intrattenitore | Sailor | Marinaio |
| Farmer | Contadino | Scribe | Scriba |
| Guard | Guardia | Soldier | Soldato |
| Guide | Guida | Wayfarer | Viandante |

> **Reconciliation (`Sage`)**: `example/dnd5e.origins24.json` uses *Saggio*, while `example/dnd5e.content24.json` alternates between *Saggio* and *Sapiente*. Official Italian PHB (2014 & 2024) uses **Sapiente** (distinguishing it from *Saggezza* / Wisdom). Use **Sapiente** consistently across all packs.

#### PHB 2024 Classes & Subclasses (`classes` pack)

| Class (EN -> IT) | Subclasses (EN -> IT) |
| --- | --- |
| **Barbarian -> Barbaro** | Path of the Berserker -> *Cammino del Berserker*; Path of the Wild Heart -> *Cammino del Cuore Selvaggio*; Path of the World Tree -> *Cammino dell'Albero del Mondo*; Path of the Zealot -> *Cammino dello Zelota* |
| **Bard -> Bardo** | College of Dance -> *Collegio della Danza*; College of Glamour -> *Collegio dell'Incanto*; College of Lore -> *Collegio della Sapienza*; College of Valor -> *Collegio del Valore* |
| **Cleric -> Chierico** | Life Domain -> *Dominio della Vita*; Light Domain -> *Dominio della Luce*; Trickery Domain -> *Dominio dell'Inganno*; War Domain -> *Dominio della Guerra* |
| **Druid -> Druido** | Circle of the Land -> *Circolo della Terra*; Circle of the Moon -> *Circolo della Luna*; Circle of the Sea -> *Circolo del Mare*; Circle of the Stars -> *Circolo delle Stelle* |
| **Fighter -> Guerriero** | Battle Master -> *Maestro di Battaglia*; Champion -> *Campione*; Eldritch Knight -> *Cavaliere Mistico*; Psi Warrior -> *Guerriero Psi* |
| **Monk -> Monaco** | Warrior of Mercy -> *Guerriero della Misericordia*; Warrior of Shadow -> *Guerriero dell'Ombra*; Warrior of the Elements -> *Guerriero degli Elementi*; Warrior of the Open Hand -> *Guerriero della Mano Aperta* |
| **Paladin -> Paladino** | Oath of Devotion -> *Giuramento di Devozione*; Oath of Glory -> *Giuramento di Gloria*; Oath of the Ancients -> *Giuramento degli Antichi*; Oath of Vengeance -> *Giuramento di Vendetta* |
| **Ranger -> Ranger** | Beast Master -> *Signore delle Bestie*; Fey Wanderer -> *Vagabondo Fatato*; Gloom Stalker -> *Cacciatore delle Tenebre*; Hunter -> *Cacciatore* |
| **Rogue -> Ladro** | Arcane Trickster -> *Mistificatore Arcano*; Assassin -> *Assassino*; Soulknife -> *Lama dell'Anima*; Thief -> *Furfante* |
| **Sorcerer -> Stregone** | Aberrant Sorcery -> *Stregoneria Aberrante*; Clockwork Sorcery -> *Stregoneria Meccanica*; Draconic Sorcery -> *Stregoneria Draconica*; Wild Magic Sorcery -> *Stregoneria della Magia Selvaggia* |
| **Warlock -> Warlock** | Archfey Patron -> *Patrono Arcifata*; Celestial Patron -> *Patrono Celestiale*; Fiend Patron -> *Patrono Immondo*; Great Old One Patron -> *Patrono Grande Antico* |
| **Wizard -> Mago** | Abjurer -> *Abiuratore*; Diviner -> *Divinatore*; Evoker -> *Invocatore*; Illusionist -> *Illusionista* |

---

### 1.3 Weapon Mastery Properties — *Proprietà di Padronanza* (2024)

> **Terminology Rule**: Use **Padronanza delle Armi** (*Weapon Mastery*) and **Proprietà di Padronanza** (*Weapon Mastery Properties*) everywhere, reserving **Maestria** strictly for *Expertise* so the two mechanics never collide.

| English | Italian (Official PHB 2024) | `example/` (`dnd5e-it-translation`) | Reconciliation Note |
| --- | --- | --- | --- |
| **Cleave** | **Fendente** | Fendente | Aligned. |
| **Graze** | **Sfiorare** | Sfiorare | Aligned (some community drafts use *Colpo di Striscio*; *Sfiorare* matches Foundry UI). |
| **Nick** | **Graffio** | Taglio Leggero | Official PHB 2024 uses concise single-word term **Graffio** (not multi-word *Taglio Leggero*). |
| **Push** | **Spinta** | Spinta | Aligned. |
| **Sap** | **Fiaccare** | Stordire *(erroneous)* | **Critical fix**: `example/` used *Stordire*, colliding with condition `Stunned = Stordito`. Use **Fiaccare**. |
| **Slow** | **Lentezza** | Rallentare | Official Italian PHB 2024 errata uses **Lentezza** (distinguished from the verb *rallentare*). |
| **Topple** | **Sbilanciare** | Rovesciare | Official Italian PHB 2024 uses **Sbilanciare** (makes target *Prono*). |
| **Vex** | **Incalzare** | Irritare | Official Italian PHB 2024 uses **Incalzare** (grants Advantage on next attack; avoids comedic *Irritare*). |

---

### 1.4 The 12 Standard Actions (2024)

| English | Italian (Official PHB 2024) | Usage in Prose | `example/` Note |
| --- | --- | --- | --- |
| **Attack** | **Attacco** | `azione di Attacco` | Aligned. |
| **Dash** | **Scatto** | `azione di Scatto` | Aligned. |
| **Disengage** | **Disimpegno** | `azione di Disimpegno` | Aligned. |
| **Dodge** | **Schivata** | `azione di Schivata` | Aligned. |
| **Help** | **Aiuto** | `azione di Aiuto` | `example/content24.json` used *Aiutare*; official Italian PHB uses **Aiuto**. |
| **Hide** | **Nascondersi** | `azione di Nascondersi` | Aligned. |
| **Influence** | **Influenzare** | `azione di Influenzare` | New 2024 action. Aligned. |
| **Magic** | **Magia** | `azione di Magia` | New 2024 action (replaces *Cast a Spell* / magic item activation). Aligned. |
| **Ready** | **Prepararsi** | `azione di Prepararsi` | `example/glossary.json` verified **Prepararsi** (`content24.json` had *Preparare*). |
| **Search** | **Cercare** | `azione di Cercare` | Aligned (avoid mixing with *Ricerca* in prose). |
| **Study** | **Studiare** | `azione di Studiare` | New 2024 action. Aligned. |
| **Utilize** | **Utilizzare** | `azione di Utilizzare` | New 2024 action (replaces *Use an Object*). Aligned. |

---

### 1.5 Areas of Effect (2024)

| English | Italian | Technical Enum (Never Translate) |
| --- | --- | --- |
| **Cone** | **Cono** | `cone` |
| **Cube** | **Cubo** | `cube` |
| **Cylinder** | **Cilindro** | `cylinder` |
| **Emanation** | **Emanazione** | `emanation` *(New 2024 AoE)* |
| **Line** | **Linea** | `line` |
| **Sphere** | **Sfera** | `sphere` |

---

### 1.6 Conditions & Statuses (2024)

Agree gender and number with the subject (`una creatura Accecata`, `il bersaglio è Prono`).

| English | Italian (Official PHB 2024) | Technical Enum | Reconciliation Note |
| --- | --- | --- | --- |
| **Blinded** | **Accecato** | `blinded` | Aligned. |
| **Bloodied** *(2024 state)* | **Sanguinante** | `bloodied` | Reconciled: `example/lang/it.json` conflicted (*Sanguinante* vs *Ferito Gravemente*). Use **Sanguinante**. |
| **Charmed** | **Affascinato** | `charmed` | Aligned. |
| **Deafened** | **Assordato** | `deafened` | Aligned. |
| **Exhaustion** | **Indebolimento** *(state: Indebolito)* | `exhaustion` | Reconciled: `example/lang/it.json` had *Esausto*; official Italian PHB (2014 & 2024) uses **Indebolimento** (levels 1–6 in 2024). |
| **Frightened** | **Spaventato** | `frightened` | Aligned. |
| **Grappled** | **Afferrato** | `grappled` | Aligned. |
| **Incapacitated** | **Incapacitato** | `incapacitated` | Aligned. |
| **Invisible** | **Invisibile** | `invisible` | Aligned. |
| **Paralyzed** | **Paralizzato** | `paralyzed` | Aligned. |
| **Petrified** | **Pietrificato** | `petrified` | Aligned. |
| **Poisoned** | **Avvelenato** | `poisoned` | Aligned. |
| **Prone** | **Prono** | `prone` | Aligned. |
| **Restrained** | **Trattenuto** | `restrained` | Aligned. |
| **Stunned** | **Stordito** | `stunned` | Aligned. |
| **Unconscious** | **Privo di Sensi** | `unconscious` | Aligned. |

#### Hazards (PHB 2024 Rules Glossary)

| English | Italian |
| --- | --- |
| Burning | In fiamme *(hazard: Ustione / Bruciatura; state: in fiamme)* |
| Dehydration | Disidratazione |
| Falling | Caduta |
| Malnutrition | Malnutrizione |
| Suffocation | Soffocamento |

---

### 1.7 Abilities, Skills & Senses

#### Abilities

| English | Italian | Abbr. (IT Prose) | Technical Enum |
| --- | --- | --- | --- |
| Strength | Forza | FOR | `str` |
| Dexterity | Destrezza | DES | `dex` |
| Constitution | Costituzione | COS | `con` |
| Intelligence | Intelligenza | INT | `int` |
| Wisdom | Saggezza | SAG | `wis` |
| Charisma | Carisma | CAR | `cha` |

#### Skills (All 18)

| English | Italian | Ability | Enum |
| --- | --- | --- | --- |
| Acrobatics | Acrobazia | Destrezza | `acr` |
| Animal Handling | Addestrare Animali | Saggezza | `ani` |
| Arcana | Arcano | Intelligenza | `arc` |
| Athletics | Atletica | Forza | `ath` |
| Deception | Inganno | Carisma | `dec` |
| History | Storia | Intelligenza | `his` |
| Insight | Intuizione | Saggezza | `ins` |
| Intimidation | Intimidire | Carisma | `itm` |
| Investigation | Indagare | Intelligenza | `inv` |
| Medicine | Medicina | Saggezza | `med` |
| Nature | Natura | Intelligenza | `nat` |
| Perception | Percezione | Saggezza | `prc` |
| Performance | Intrattenere | Carisma | `prf` |
| Persuasion | Persuasione | Carisma | `per` |
| Religion | Religione | Intelligenza | `rel` |
| Sleight of Hand | Rapidità di Mano | Destrezza | `slt` |
| Stealth | Furtività | Destrezza | `ste` |
| Survival | Sopravvivenza | Saggezza | `sur` |

#### Senses & Movement Types

| English | Italian | Reconciliation Note |
| --- | --- | --- |
| Blindsight | Vista Cieca | — |
| Darkvision | Scurovisione | — |
| Tremorsense | Percezione Tellurica *(or Senso del Tremore)* | Official Italian PHB uses **Percezione Tellurica** (note `example/main.js` had *Senso del Tremore*). |
| Truesight | Visione del Vero | **Reconciled**: `example/dnd5e.feats24.json` erroneously used *Vista Pura*. Use **Visione del Vero** everywhere (including *Dono della Visione del Vero*). |
| Walk / Speed | Velocità (sul terreno) | — |
| Burrow Speed | Velocità di scavo | — |
| Climb Speed | Velocità di scalata | — |
| Fly Speed | Velocità di volo | — |
| Swim Speed | Velocità di nuoto | — |
| Hover | Fluttuare | — |

---

### 1.8 Damage Types (All 13)

Always use plural *danni* in damage formulas (`subisce 2d6 danni da fuoco`, `infligge 1d8 danni taglienti`).

| English | Italian (Standalone) | In Phrase ("X damage") | Enum |
| --- | --- | --- | --- |
| Acid | Acido | danni da acido | `acid` |
| Bludgeoning | Contundente | danni contundenti | `bludgeoning` |
| Cold | Freddo | danni da freddo | `cold` |
| Fire | Fuoco | danni da fuoco | `fire` |
| Force | Forza | danni da forza | `force` |
| Lightning | Fulmine | danni da fulmine | `lightning` |
| Necrotic | Necrotico | danni necrotici | `necrotic` |
| Piercing | Perforante | danni perforanti | `piercing` |
| Poison | Veleno | danni da veleno | `poison` |
| Psychic | Psichico | danni psichici | `psychic` |
| Radiant | Radioso | danni radiosi | `radiant` |
| Slashing | Tagliente | danni taglienti | `slashing` |
| Thunder | Tuono | danni da tuono | `thunder` |

---

### 1.9 Spell Schools (All 8)

| English | Italian | Enum |
| --- | --- | --- |
| Abjuration | Abiurazione | `abj` |
| Conjuration | Evocazione | `con` *(Do NOT confuse with Invocazione)* |
| Divination | Divinazione | `div` |
| Enchantment | Ammaliamento | `enc` |
| Evocation | Invocazione | `evo` *(Do NOT confuse with Evocazione)* |
| Illusion | Illusione | `ill` |
| Necromancy | Necromanzia | `nec` |
| Transmutation | Trasmutazione | `trs` |

---

### 1.10 Creature Types, Sizes & Alignments

#### Creature Types (All 14)

| English | Italian (Sing. / Pl.) | Enum | Reconciliation Note |
| --- | --- | --- | --- |
| Aberration | Aberrazione / Aberrazioni | `aberration` | — |
| Beast | Bestia / Bestie | `beast` | — |
| Celestial | Celestiale / Celestiali | `celestial` | — |
| Construct | Costrutto / Costrutti | `construct` | — |
| Dragon | Drago / Draghi | `dragon` | — |
| Elemental | Elementale / Elementali | `elemental` | — |
| Fey | Folletto / Folletti *(or Fata / Fate)* | `fey` | Official Italian PHB uses **Folletto** (creature type) and *Fatato* (adjective: *Retaggio Fatato*, *Vagabondo Fatato*, *Selva Fatata*). Note `example/` uses *Fata*. |
| Fiend | **Immondo / Immondi** | `fiend` | **Critical fix**: `example/lang/it.json` and `main.js` wrongly used *Demone* (which is *Demon*). Official Italian PHB uses **Immondo** (*Demon* = *Demone*, *Devil* = *Diavolo*). |
| Giant | Gigante / Giganti | `giant` | — |
| Humanoid | Umanoide / Umanoidi | `humanoid` | — |
| Monstrosity | Mostruosità / Mostruosità | `monstrosity` | — |
| Ooze | Melma / Melme | `ooze` | — |
| Plant | Vegetale / Vegetali *(or Pianta / Piante)* | `plant` | Official Italian PHB uses **Vegetale** for creature type (*Pianta* for literal plants). |
| Undead | Non Morto / Non Morti | `undead` | Two words, no hyphen. |

#### Sizes (All 6)

| English | Italian (f. sing., agrees with *creatura*) | Enum | Reconciliation Note |
| --- | --- | --- | --- |
| Tiny | Minuscola | `tiny` | — |
| Small | Piccola | `sm` | — |
| Medium | Media | `med` | — |
| Large | Grande | `lg` | — |
| Huge | Enorme | `huge` | — |
| Gargantuan | **Mastodontica** | `grg` | **Reconciled**: `example/lang/it.json` had *Gargantuesca* (and typo *Garganuesca*). Official Italian PHB & `example/glossary.json` use **Mastodontica**. |

#### Alignments

| English | Italian |
| --- | --- |
| Lawful Good / Neutral / Evil | Legale Buono / Legale Neutrale / Legale Malvagio |
| Neutral Good / Neutral / Neutral Evil | Neutrale Buono / Neutrale / Neutrale Malvagio |
| Chaotic Good / Neutral / Evil | Caotico Buono / Caotico Neutrale / Caotico Malvagio |
| Unaligned | Senza Allineamento |

---

### 1.11 Armor, Weapon & Equipment Properties + Currency

#### Weapon Properties

| English | Italian | Enum |
| --- | --- | --- |
| Ammunition | Munizioni | `amm` |
| Finesse | Accurata | `fin` |
| Heavy | Pesante | `hvy` |
| Light | Leggera | `lgt` |
| Loading | Ricarica | `lod` |
| Range | Gittata | — |
| Reach | Portata | `rch` |
| Thrown | Da lancio | `thr` |
| Two-Handed | A due mani | `two` |
| Versatile | Versatile | `ver` |
| Simple / Martial Weapons | Armi Semplici / Armi da Guerra | — |
| Melee / Ranged Weapons | Armi da Mischia / Armi a Distanza | — |

#### Armor Categories & Shields

| English | Italian |
| --- | --- |
| Light / Medium / Heavy Armor | Armature Leggere / Medie / Pesanti |
| Padded / Leather / Studded Leather | Imbottita / Cuoio / Cuoio Borchiato |
| Hide / Chain Shirt / Scale Mail / Breastplate / Half Plate | Pelle / Giaco di Maglia / Corazza di Scaglie / Corazza di Piastre / Mezza Armatura |
| Ring Mail / Chain Mail / Splint / Plate | Corazza ad Anelli / Cotta di Maglia / Corazza a Strisce / Armatura Completa |
| Shield | Scudo |

#### Currency (Italian Official Abbreviations)

| English | Italian (Full) | Abbr. (EN -> IT) |
| --- | --- | --- |
| Copper Piece | Moneta di Rame | CP -> MR |
| Silver Piece | Moneta d'Argento | SP -> MA |
| Electrum Piece | Moneta d'Electrum | EP -> ME |
| Gold Piece | Moneta d'Oro | GP -> MO |
| Platinum Piece | Moneta di Platino | PP -> MP |

---

### 1.12 PHB 2024 Pack-Specific Quick Reference

#### `effects` Pack (24 Entries — First Batch)

| English | Italian |
| --- | --- |
| AC +1 .. AC +12 | CA +1 .. CA +12 |
| Acid Breath Weapon | Soffio di Acido |
| Cold Breath Weapon | Soffio di Freddo |
| Fire Breath Weapon | Soffio di Fuoco |
| Lightning Breath Weapon | Soffio di Fulmine |
| Poison Breath Weapon | Soffio di Veleno |
| Aura of Life | Aura di Vita |
| Aura of Purity | Aura di Purezza |
| Circle's Power | Potere del Cerchio |
| Crusader's Mantle | Manto del Crociato |
| Flying Steed | Destriero Volante |
| Senses Overwhelmed | Sensi Sopraffatti |
| Silenced | Silenziato |

#### Selected Key Feats (`feats` pack — 2024 Additions & Canonical Names)

| Category | English -> Italian |
| --- | --- |
| **Origin Feats** | Alert -> *Allerta*; Crafter -> *Artigiano Esperto* *(distinguish from Background Artigiano)*; Healer -> *Guaritore*; Lucky -> *Fortunato*; Magic Initiate -> *Iniziato alla Magia*; Musician -> *Musicista*; Savage Attacker -> *Aggressore Selvaggio*; Skilled -> *Abile*; Tavern Brawler -> *Lottatore da Taverna*; Tough -> *Robusto* |
| **Fighting Styles** | Archery -> *Tiro*; Blind Fighting -> *Combattere alla Cieca*; Defense -> *Difesa*; Dueling -> *Duellare*; Great Weapon Fighting -> *Combattere con Armi Possenti*; Interception -> *Intercettazione*; Protection -> *Protezione*; Thrown Weapon Fighting -> *Combattere con Armi da Lancio*; Two-Weapon Fighting -> *Combattere con Due Armi*; Unarmed Fighting -> *Combattere Senz'Armi* |
| **Epic Boons** | Boon of Combat Prowess -> *Dono della Prodezza in Combattimento*; Boon of Dimensional Travel -> *Dono del Viaggio Dimensionale*; Boon of Energy Resistance -> *Dono della Resistenza Energetica*; Boon of Fate -> *Dono del Fato*; Boon of Fortitude -> *Dono della Tempra*; Boon of Irresistible Offense -> *Dono dell'Offensiva Irresistibile*; Boon of Recovery -> *Dono del Recupero*; Boon of Skill -> *Dono della Competenza*; Boon of Speed -> *Dono della Velocità*; Boon of Spell Recall -> *Dono del Richiamo degli Incantesimi*; Boon of the Night Spirit -> *Dono dello Spirito Notturno*; Boon of Truesight -> *Dono della Visione del Vero* |

---

## 2. Prose Imperial-to-Metric Conversion Rules

All **visible Italian prose** (descriptions, journal pages, roll tables, chat flavor, material components, tooltips) MUST convert imperial measurements into Italian tabletop metric units using the **Italian decimal comma** (`,`), never a decimal point (`.`).

### 2.1 Official Italian Tabletop Conversion Table

| Imperial | Metric (Italian) | Factor / Formula | Common Values |
| --- | --- | --- | --- |
| **1 inch** | **2,5 cm** | `× 2,5` | `1 in` = `2,5 cm`; `6 in` = `15 cm`; `12 in` = `30 cm` |
| **5 feet** | **1,5 m** (1 quadretto) | `× 0,3` | Standard grid square & melee reach |
| **10 feet** | **3 m** | `× 0,3` | Reach weapon, *Push*, *Slow* |
| **15 feet** | **4,5 m** | `× 0,3` | *Burning Hands* cone |
| **20 feet** | **6 m** | `× 0,3` | *Fireball* radius |
| **30 feet** | **9 m** | `× 0,3` | Standard speed, *Misty Step* |
| **60 feet** | **18 m** | `× 0,3` | Standard *Darkvision* |
| **90 feet** | **27 m** | `× 0,3` | — |
| **120 feet** | **36 m** | `× 0,3` | Superior *Darkvision* |
| **150 feet** | **45 m** | `× 0,3` | *Fireball* range |
| **300 feet** | **90 m** | `× 0,3` | — |
| **500 feet** | **150 m** | `× 0,3` | *Dimension Door* |
| **1 mile** | **1,5 km** | `× 1,5` | `1 mi` = `1,5 km`; `2 mi` = `3 km`; `10 mi` = `15 km` |
| **1 pound (lb)** | **0,5 kg** | `× 0,5` | `1 lb` = `0,5 kg`; `10 lb` = `5 kg`; `500 lb` = `250 kg` |
| **1 ounce (oz)** | **30 g** | `× 30` | Tabletop rounding for potions/reagents |
| **1 gallon** | **4 litri** | `× 4` | Tabletop rounding (`1 pint` = `0,5 litri`) |
| **1 ton** | **1 tonnellata** (or `900 kg`) | `× 1` | Vehicle cargo capacity |
| **1 mph** | **1,5 km/h** | `× 1,5` | Vehicle travel speed (e.g., `2 1/2 mph` -> `3,75 km/h` or `3,5 km/h`) |

### 2.2 Prose Formatting Rules for Measurements

- **Decimal separator**: Always use comma in Italian prose (`1,5 metri`, `4,5 m`, `0,5 kg`), never dot (`1.5 metri`).
- **Full words vs abbreviations**:
  - In narrative rules prose, write **`metri`** / **`metro`** (`entro 9 metri da te`, `un cono di 4,5 metri`, `un cubo con spigolo di 3 metri`).
  - In compact tables and stat-block headers, `m`, `km`, `cm`, `kg` are acceptable (`9 m`, `1,5 km`, `2,5 kg`).
- **Preserve geometry**: Never turn a linear cube/sphere measurement into volume (`10-foot cube` -> `cubo con spigolo di 3 metri`, NEVER `3 m³`; `20-foot-radius sphere` -> `sfera del raggio di 6 metri`).
- **Do not over-convert idioms**: Expressions like *crowbar* -> *piede di porco*, *on foot* -> *a piedi*, *at your feet* -> *ai tuoi piedi* are idioms, not imperial units.
- **Zero residual imperial units**: `scripts/validate.mjs` blocks leftover `piedi`, `piede` (as measurement), `libbre`, `libbra`, `miglia`, `miglio`, `pollici`, `pollice`, `ft`, `lb`, `lbs`, `miles` in translated prose.

### 2.3 When NOT to Convert Manually (Handled by JS Runtime)

Structured numeric/unit fields in Foundry documents are converted **automatically and idempotently at runtime** by `scripts/metric-conversion.mjs` via the `babele.translateDocumentData` hook:
- Item `system.range` (`value`, `long`, `reach`, `units`), `system.target.template` (`size`, `width`, `height`, `units`), `system.weight`, `system.capacity.weight`, `system.movement`, `system.senses`
- Activity `range`, `target.template`, `teleport`
- Actor `system.attributes.movement` (including `speeds`), `system.attributes.senses` (including `ranges`), `prototypeToken.sight.range`, `system.traits.weight`, vehicle `system.traits.keel`/`beam`, and `system.traits.languages.communication.*`

Never hardcode converted numbers inside Foundry formulas, roll enrichers (`[[/...]]`), or JSON numeric fields — only convert measurements in **translatable prose strings**.

---

## 3. Style & Tone Guidelines

### 3.1 Official PHB 2024 Register
- **Address the player in second person singular (`tu`)** in player-facing rules, class features, feats, spells, and species traits, matching the English PHB 2024 (`You gain...` -> `Ottieni...`; `When you hit a creature...` -> `Quando colpisci una creatura...`). Italian rule text MUST consistently use **second-person singular** (*tu* / *ti trovi* / *il tuo turno*) or impersonal phrasing—**never** second-person plural (*voi* / *vi trovate* / *il vostro turno*) carried over from older SRD translations.
- **Third person** for monster stat blocks, creature traits, and general rules statements (`The creature makes...` -> `La creatura effettua...`, `Il bersaglio subisce...`).
- **Indicative present tense** for standard mechanical rules (`Ottieni Resistenza ai danni da fuoco`, `Il bersaglio deve superare un tiro salvezza su Costituzione`).
- **Imperative** only where the English uses direct procedural instructions (`Scegli due abilità`, `Tira 1d6`).

### 3.2 Normative Precision (Never Shift Rule Semantics)
- `must` -> **`deve` / `devi`** (mandatory obligation)
- `can` / `may` -> **`può` / `puoi`** (optional choice)
- `if` / `when` -> **`se` / `quando`** (preserve exact trigger timing: *when* = simultaneous trigger; *after* = *dopo che*; *before* = *prima che*; *at the start/end of your turn* = *all'inizio/alla fine del tuo turno*)
- `up to` -> **`fino a`** (never drop the upper bound)
- `at least` -> **`almeno`**
- `once per turn` -> **`una volta per turno`** (distinct from `una volta per round`!)
- `until the start/end of your next turn` -> **`fino all'inizio/alla fine del tuo turno successivo`**

### 3.3 Capitalization Conventions
- **Title / Heading capitalization**: Capitalize principal nouns and adjectives in entry names, spell names, feat names, class/subclass names, and table headings (*Palla di Fuoco*, *Attacco di Opportunità*, *Talento di Origine*, *Padronanza delle Armi*).
- **Prose capitalization**:
  - **Capitalize**: Abilities (*Forza*, *Destrezza*), Skills (*Furtività*, *Percezione*), Conditions (*Accecato*, *Prono*, *Sanguinante*), Actions when named as game actions (*azione di Attacco*, *azione di Disimpegno*), Creature Types (*Immondo*, *Non Morto*), Sizes (*Grande*, *Mastodontica*), proper names, and official terms highlighted as game keywords (*Bonus di Competenza*, *Vantaggio*, *Svantaggio*, *Ispirazione Eroica*, *Riposo Breve*, *Riposo Lungo*, *Classe Armatura*, *Punti Ferita*).
  - **Lowercase**: Generic words in prose (*azione*, *azione bonus*, *reazione*, *tiro salvezza*, *prova di caratteristica*, *tiro per colpire*, *danni da fuoco*, *incantesimo*, *slot incantesimo*, *arma*, *armatura*, *turno*, *round*).
- **Typography**: Use standard Italian curly apostrophes or straight apostrophes consistently (both valid in JSON), `è` / `È` (never `e'` or `E'`), and Italian guillemets or curly quotes matching the source structure.

---

## 4. Foundry VTT Syntax Protection Rules

Every translation file is checked by `scripts/validate.mjs` (`compareInvariants` + `detectCrossModuleUuidLeaks`). Any structural violation is **blocking**.

### 4.1 `@UUID`, `@Compendium`, `@Embed`, `@Check`, `@Save`, `@Damage`, `@Template`, `@Condition`

- **Target inside `[...]` is 100% IMMUTABLE** (count, order, casing, IDs, options like `inline`, `caption=false`).
- **Display label inside `{...}` SHOULD be translated** into natural Italian matching the glossary.

| Syntax | DO (Correct) | DON'T (Blocking Error) |
| --- | --- | --- |
| `@UUID` | `@UUID[Compendium.dnd-players-handbook.spells.Item.phbsplFireball00]{Palla di Fuoco}` | `@UUID[Compendium.dnd5e.spells24.Item.phbsplFireball00]{Palla di Fuoco}` *(cross-module UUID leak!)* |
| `@UUID` relative | `@UUID[.phbAppendixCRule.JournalEntryPage.xyz]{Sanguinante}` | `@UUID[.phbAppendixCRule.PaginaDiario.xyz]{Sanguinante}` *(altered target!)* |
| `@Embed` | `@Embed[Compendium.dnd-players-handbook.content.JournalEntry.phbAppendixCRule.JournalEntryPage.EjR3KL7KLTwjWBS0 inline]` | `@Embed[... in linea]` *(translated keyword!)* |

### 4.2 `&Reference[...]` (and `&amp;Reference[...]`)

- **Key inside `[...]` is 100% IMMUTABLE** — Foundry's `dnd5e` system resolves the localized tooltip and link from the English rule slug.
- Keep `&amp;` entity encoding exactly as in the source (`&amp;Reference[Attack]` stays `&amp;Reference[Attack]`, `&Reference[poisoned]` stays `&Reference[poisoned]`).
- You MAY attach or translate an optional `{label}` if Italian grammar requires inflection (e.g., `&amp;Reference[Prone]{Prona}` or `&amp;Reference[Attack]{Attacco}`), because `foundry-tokens.mjs` preserves the `[target]` while allowing `{label}`.

| DO (Correct) | DON'T (Blocking Error) |
| --- | --- |
| `&amp;Reference[Attack]` or `&amp;Reference[Prone]{Prona}` | `&amp;Reference[Attacco]` or `&amp;Reference[Prono]` *(breaks rule lookup!)* |
| `&Reference[poisoned]` | `&Reference[avvelenato]` *(breaks condition lookup!)* |

### 4.3 Inline Enrichers (`[[/check]]`, `[[/save]]`, `[[/damage]]`, `[[/attack]]`, `[[/healing]]`, `[[/item]]`, `[[/r]]`)

- **Everything inside `[[...]]` MUST remain byte-for-byte identical** to the English source — including `ability=`, `skill=`, `dc=`, `type=`, `format=long`, dice expressions, `@attributes.spell.dc`, and item names inside `[[/item ...]]`.
- **Never translate** `type=fire`, `ability=con`, `skill=inv`, or `[[/item Reckless Attack]]`.
- If a display label appears **after** `]]` in `{...}` (e.g., `[[/damage 2d6 type=fire]]{2d6 danni da fuoco}`), only `{...}` may be translated.

| DO (Correct) | DON'T (Blocking Error) |
| --- | --- |
| `Effettua un [[/save ability=wis dc=@attributes.spell.dc format=long]].` | `Effettua un [[/save ability=sag dc=@attributes.spell.dc format=long]].` |
| `Subisce [[/damage 1d8 type=necrotic]] danni necrotici.` | `Subisce [[/damage 1d8 type=necrotici]].` |
| `Usa [[/item Reckless Attack]].` | `Usa [[/item Attacco Irruento]].` |
| `Tira [[/r 1d4]] e somma il risultato.` | `Tira [[/r 1d4]]` *(if source had two rolls, count must match!)* |

### 4.4 HTML Structure, Classes, Attributes & Placeholders

- **Exact tag sequence and nesting**: Every opening, closing, and self-closing HTML tag (`<p>`, `<ul>`, `<li>`, `<table>`, `<thead>`, `<tbody>`, `<tr>`, `<th>`, `<td>`, `<aside>`, `<section>`, `<div>`, `<span>`, `<strong>`, `<em>`, `<br>`, `<hr>`) must match the source in exact order and count.
- **Exact attributes**: Preserve every `class`, `id`, `style`, `colspan`, `rowspan`, `src`, `href`, `data-*`, and `aria-*` verbatim. Examples seen in PHB 2024:
  - `class="notable"`, `class="secret"`, `class="hide-in-embed"`, `class="phb-meta"`, `class="fvtt advice"`, `class="Core-Styles_Core-Bulleted"`, `class="columns-two"`, `class="dm-entry"`, `class="player-entry"`, `class="social-callouts"`, `class="item-entry-details"`, `class="item-entry-tag"`.
- **Never swap tags**: Keep `<strong>` as `<strong>` (not `<b>`), `<em>` as `<em>` (not `<i>`).
- **Handlebars & Data References**: Preserve `{{...}}`, `{{{...}}}`, `${...}`, and `@data.paths` (`@mod`, `@prof`, `@item.level`, `@attributes.spell.dc`, `@scaling`) untouched.

### 4.5 Zero `Compendium.dnd5e.*` Leaks

- PHB 2024 documents reference `Compendium.dnd-players-handbook.<pack>.*`.
- When adapting or reviewing any translation seeded from `example/dnd5e-it-translation-foundryVTT/`, **NEVER allow a `Compendium.dnd5e.*` UUID to leak** into a field whose English PHB source uses `Compendium.dnd-players-handbook.*`.
- Only retain a `Compendium.dnd5e.*` UUID if the exact same `Compendium.dnd5e.*` UUID literally appears in the English PHB source document.
- Always run `npm run validate -- --pack <pack>` after every batch to enforce zero blocking invariants, zero cross-module UUID leaks, and zero residual imperial units or untranslated English.
