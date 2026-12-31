# English Through Time Studio

**by Larry Dalton**

Translate between today's English and three older stages of the language, write them in period scripts, look
words up, read real texts side by side and hear them spoken. New in 1.1: Anglish, word family trees, the Great Vowel
Shift, Scots and Yola, secret slang, Australian English, spelling-reform alphabets and Basic English. Everything runs on your own Windows computer at
`http://localhost:8772/`; nothing you type leaves the machine.

![English Through Time Studio](infographics/English-Through-Time-Studio-How-It-Works.png)

| Period | Dates | Written as |
|---|---|---|
| Old English | c. 450-1150 | classical West Saxon dictionary forms (Ælfric, c. 1000), with editors' marks ā ċ ġ |
| Middle English | c. 1150-1500 | London English of the late 1300s, spelled as in the Wycliffe Bible |
| Early Modern English | c. 1500-1700 | Shakespeare and the King James Bible: thou/thee, -est and -eth, no "do" |

## New in 1.1.1: every English everywhere, and the slang to the max

- **Translate** now has every variety on its From and To buttons: Anglish, Scots, Yola, Cockney rhyming slang, back slang,
  Polari, thieves' cant, convict flash, Basic English, Shavian, Deseret, American and 1906 spelling, in any direction and
  through Old, Middle and Early Modern English (Shakespeare into Scots, Old English into Anglish)
- **Dictionary** searches the Anglish wordbook, Scots, Yola, all the slang, Australian words, Basic English and 22,000 word histories
- **Write** has Shavian and Deseret, read back exactly from SVG and from PNG and JPEG pictures
- **Examples** can show each verse in a variety too; **Pronounce** has Scots (eSpeak NG's Scottish voice), Anglish and the alphabets
- **Secret slang** now holds about 1,500 entries: the studio's lists plus four public-domain glossaries (Hotten's rhyming
  and back slang, 1874; Vaux's flash language, 1812; B. E.'s Canting Crew, c. 1698; Grose, 1811), with back slang added
  and word forms handled (wives, talking)
- Self-test: 169 checks

## New in 1.1: where English words came from, and the Englishes it nearly became

| | |
|---|---|
| ![Anglish](docs/images/anglish.png) | ![Word family tree](docs/images/tree.png) |
| ![Great Vowel Shift](docs/images/shift.png) | ![Vowel chart](docs/images/chart.png) |
| ![Scots](docs/images/scots.png) | ![Shavian](docs/images/shavian.png) |

- **Anglish**: English with only Germanic words ("government" becomes leadership, "science" lore), using the Anglish
  Moot's wordbook (attested words first, coined words if you allow them), with a before-and-after "how Germanic" meter
  and famous Anglish from William Barnes and Poul Anderson
- **Word origins**: 22,000 modern words traced through Middle and Old English, Proto-Germanic and Proto-Indo-European
  (Wiktionary etymologies), their English relatives (father, paternal) and classical cousins, Grimm's Law worked out,
  and any text coloured by where its words came from
- **The Great Vowel Shift**: any word with a long vowel shown and spoken as in 1400, 1500, 1600, 1700 and today, on a
  vowel chart
- **Scots and Yola**: a broad Lowland Scots rendering both ways (Burns included), Yola (the lost English of Wexford)
  matched to modern English through Middle English, and a note on Fingallian
- **Secret slang**: Cockney rhyming slang, Polari, thieves' cant (1567-1700s) and the convicts' flash language
  (Vaux, 1812), both ways
- **Australian English**: Aboriginal words, convict flash and colonial coinages with first-record dates
- **Alphabets**: Shavian and Deseret from each word's sounds, and back; Webster's American spelling; the Simplified
  Spelling Board's 1906 list
- **Basic English**: checks a text against Ogden's 850 words and suggests Basic ways to say the rest

Honest notes: Scots, slang, Australian words, Basic English swaps and the first-choice Anglish words are the studio's
own lists; the Yola matches go through a shared Middle English ancestor and can pick the wrong sense; the Vowel Shift
uses a simplified textbook reconstruction.

## Translate both ways

![Word by word](docs/images/words.png)

- Modern English is tagged word by word (part of speech, subject or object, tense, person); grammar words come from
  tables for each period (pronouns in every case, "the" in every gender and case, verb endings, helping verbs)
- Other words come from the Old and Middle English dictionaries, ranked by how often real translators chose them:
  12,000 Wycliffe verses, 12,000 King James verses and 1,817 Old English Gospel verses were lined up with a modern
  translation (IBM Model 1 word alignment)
- Old English nouns, verbs and adjectives are put in the right case, number and person from the dictionary's own tables of forms
- Going back to modern English, each form is found in the dictionary (heofonum: heofon "heaven", dative plural) and
  given its modern form
- Every word shows how it was chosen; words that could not be found are kept and marked, and the result is rated

### Measured accuracy

Every tenth verse of the four Gospels was kept out of everything the translator learned. The score is the word overlap
(F1, 0-100) between the studio's translation and the real translation of that verse; the baseline is copying the input unchanged.

| | To modern | baseline | From modern | baseline |
|---|---|---|---|---|
| Early Modern (King James, 338 verses) | 64.3 | 60.1 | 61.7 | 60.1 |
| Middle English (Wycliffe, 337 verses) | 50.6 | 28.2 | 48.1 | 32.9 |
| Old English (Wessex Gospels, 177 verses) | 38.2 | 6.8 | 20.5 | 6.7 |

Honest notes: this is a word-by-word translator; word order is kept and idioms are not rewritten. Old English is
measured against a manuscript of about 1175 whose late spellings differ from the classical forms the studio writes.

## Write in period scripts, and read your files back

| | |
|---|---|
| ![Insular uncial](docs/images/w-insular.png) | ![Blackletter](docs/images/w-black.png) |
| ![Early Modern print](docs/images/w-fell.png) | ![Runes](docs/images/w-runes.png) |

Modern edition, Early Modern print (long s, u/v, i/j), blackletter (thorn, yogh), insular uncial (wynn, Tironian et)
and Anglo-Saxon runes (futhorc). Text is shaped with HarfBuzz and written as letter outlines, so SVG files read
back exactly; saved PNG and JPEG files are read back by matching the letter shapes. Letters that would touch are moved
just apart, so each stays a separate shape for the reader.

## Dictionaries, examples, pronunciation

![Dictionary](docs/images/dict.png)

- 68,892 Old English and 56,670 Middle English Wiktionary entries, with every inflected form, quotations and etymology
- The New Testament verse by verse in six versions: West Saxon Gospels (c. 1175), Wycliffe (c. 1395), Tyndale (1526),
  Geneva (1599), King James (1611) and the Berean Standard Bible
- IPA for each period (Wiktionary first, then the studio's spelling rules for Old English c. 1000 and Chaucer's London
  c. 1390; Early Modern from eSpeak NG's British reading with the main reconstructed differences of c. 1600), spoken by eSpeak NG

## Checked

- Self-test page: 169 checks (50 translations, 61 for the 1.1 features, dictionary lookups, held-out accuracy recomputed live, IPA, speech,
  SVG/PNG/JPEG read-back in every script)
- `node test/tr.js`: 51 translation cases; `node test/robust.js`: 11,085 translations in every direction without an error
- `node test/exhaustive.js 20`: 100 real verses in all five scripts, 4 sizes, 4 styles, PNG and JPEG at 1x and 2x:
  SVG 100/100 exact; images 99.9% of letters (every 2x file exact; the misreads are in 1x JPEGs at the smallest size)
- The installer is tested for a fresh install, a reinstall with backup, and a failed install that restores the previous version

## Install

Download `EnglishThroughTimeStudio-Setup.exe` (version 1.1.1) from Releases and run it, or unzip `EnglishThroughTimeStudio-Package.zip`
and double-click `Install.cmd`. Installs for your Windows account only (no administrator rights), starts at sign-in
and is verified over HTTP; a failed install restores the previous version.

## Sources and licences

See [NOTICE.md](NOTICE.md). Dictionaries: English Wiktionary via kaikki.org (CC BY-SA 4.0). Bible texts: public domain.
Fonts: SIL Open Font Licence. HarfBuzz: MIT. eSpeak NG: GPL-3.0.
