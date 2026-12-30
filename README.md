<div align="center">
  <a href="https://mak-alex.github.io/en/"><img src="assets/almaty.png" width="320" alt="An old monitor, books and a cup of tea in the evening light of Almaty"></a>
  <h1>Hi, I’m Alex</h1>
  <p><strong>English</strong> · <a href="README.ru.md">Русский</a> · <a href="README.kk.md">Қазақша</a></p>
  <p><a href="https://mak-alex.github.io/en/">Visit my home page</a></p>
</div>

I’m an engineer from Almaty. A ZX Spectrum got me into programming. These days I build things for fellow readers.

- [Foliowake](https://mak-alex.github.io/foliowake/) turns your folders and archives into a home library that can read aloud.
- [FolioInk](https://mak-alex.github.io/folioink/) is firmware for the BOOX Picco and Xteink X4. There’s even a game based on Gogol’s *Viy*.

What was the last book that kept you up till 3 a.m.? [Tell me about it.](mailto:alex-m.a.k@yandex.kz)

## A little about the screen

Press the power button to watch the CRT warm up again. Pause the animations or switch to E-Ink for a still page. Open either footnote to read it in place. For a little surprise, click the monitor in the illustration.

The [home page](https://mak-alex.github.io/) remembers the language you choose. Without JavaScript, you can still read the static pages and follow the links.

<details>
<summary>Behind the screen · preview and editing</summary>

### Local preview

From the repository root, run

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000/).

### Editing the site

Edit the text in [en.json](content/en.json), [ru.json](content/ru.json) or [kk.json](content/kk.json). In `intro` and `story`, enclose one word or phrase in square brackets to link it to a footnote. The three languages share [one HTML template](tools/page.html).

Rebuild the pages, then check that they match the sources.

```sh
node tools/build.mjs
node tools/build.mjs --check
```

The build uses only Node.js. No `npm install` or third-party libraries are needed. GitHub Pages serves the generated HTML from the repository root and the `en/`, `ru/` and `kk/` directories. The `.nojekyll` file skips Jekyll processing.

</details>
