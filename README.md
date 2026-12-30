<div align="center">
  <a href="https://mak-alex.github.io/en/"><img src="assets/almaty.png" width="320" alt="An old monitor, books and a cup of tea in the evening light of Almaty"></a>
  <h1>Hi, I’m Alex</h1>
  <p><strong>English</strong> · <a href="README.ru.md">Русский</a> · <a href="README.kk.md">Қазақша</a></p>
  <p><a href="https://mak-alex.github.io/en/">Visit my home page</a> · <a href="https://mak-alex.github.io/en/#1998">Step into 1998</a></p>
</div>

I’m an engineer from Almaty. A ZX Spectrum got me into programming. These days I build things for fellow readers.

- [Foliowake](https://mak-alex.github.io/foliowake/) turns your folders and archives into a home library that can read aloud.
- [FolioInk](https://mak-alex.github.io/folioink/) is firmware for the BOOX Picco and Xteink X4. There’s even a game based on Gogol’s *Viy*.

## Our bookshelf

I’ll go first. There are three short stories on the shelf, just enough for a cup of tea. Try [Two Teacups](https://mak-alex.github.io/en/#1998/cups). If it reminds you of someone, you can copy the link on the second page and send it their way.

What book would you put in my hands? [Drop me a line.](mailto:alex-m.a.k@yandex.kz) Just the title will do.

## A little about the screen

Click the monitor and the room fills your screen. It’s 1998, and the tea’s still hot. Try the Foliowake and FolioInk demos, give the cat a scratch or flick the lamp switch. Press **Esc** to return.

The windows on the home page and in the room share the same sky. Pick dawn, day, sunset or night, or choose **Now** to follow the sun over Almaty.

The power button replays the CRT warm-up. You can pause the animations or switch to E-Ink for a quiet, paper-like view of the whole room. Use **A−** and **A+** on the home page or in a story. The browser remembers your text size.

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

[room.json](content/room.json) holds the room’s labels and stories in all three languages.

Rebuild the pages, check that they match the sources and run the tests.

```sh
node tools/build.mjs
node tools/build.mjs --check
node --test tools/*.test.mjs
```

The build uses only Node.js. No `npm install` or third-party libraries are needed. GitHub Pages serves the generated HTML from the repository root and the `en/`, `ru/` and `kk/` directories. The `.nojekyll` file skips Jekyll processing.

</details>
