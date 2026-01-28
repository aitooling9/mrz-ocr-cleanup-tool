# MRZ OCR error corrector (runs in your browser)

OCR reads an O where a zero should be. The MRZ layout says which positions can only hold digits, so the mistake can be fixed without guessing.

## Getting started

Open `index.html` through any static server. ES modules do not load from `file://`, so from the repository folder:

```bash
cd mrz-ocr-cleanup-tool
python -m http.server 8000
# then open http://localhost:8000
```

Everything runs in the browser and nothing is uploaded. To host it, publish the repo with GitHub Pages (Settings, Pages, deploy from the main branch).

## Usage

The logic lives in `src/core.js` and has no DOM dependency, so you can import it into your own page or bundler too:

```js
import { correctMrz } from "./src/core.js";

const result = correctMrz(
  "P<UT0ERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<\nL898902C36UT074O8I22F1204159ZE184226B<<<<<10",
);
console.log(result);
```

## Under the hood

- Works out the layout (TD1, TD2 or TD3) from the line lengths.
- Marks each position as letters only, digits only or free (document number and optional data).
- Swaps the usual look-alikes: O, Q, D to 0; I, L to 1; Z to 2; S to 5; G to 6; B to 8 in digit fields, and the reverse in letter fields.
- Leaves the free fields alone, since a letter or a digit can both be right there, and lists every change with its line and column.

## What it does not do

- Only the look-alike pairs above are handled. A missing or extra character is not repaired.
- Run the corrected text through an MRZ parser. A corrected line that still fails its check digits was misread somewhere this pass cannot see.
- The sex field is left as read.

## Running the tests

`node --test` runs the test suite. Every case is a small input and the output it must produce, kept in `test/cases.json`.

## Beyond this repo

If OCR quality is the bottleneck, FaceOnLive's ID document recognition SDK reads the MRZ together with the barcode and the printed fields and cross-checks them.

[FaceOnLive](https://faceonlive.com) · [GitHub](https://github.com/FaceOnLive)

## License

MIT, see [LICENSE](LICENSE).
