# Liquid Glass Kit

A website look you can reuse: near-black page, see-through glass, one bold color, and motion that lands softly.

Two files, no build step, no libraries.

![The top of the demo page on a laptop](screenshots/laptop-top.png)

| Phone | Phone, cards | Violet |
| --- | --- | --- |
| ![Top of the page on a phone](screenshots/phone-top.png) | ![Cards on a phone](screenshots/phone-parts.png) | ![The same page in violet](screenshots/phone-violet.png) |

## Use it

1. Download this repo (green **Code** button, then **Download ZIP**).
2. Open `index.html` in your browser to see everything.
3. Open `starter.html` in an editor and build your page from there.

To add it to a page you already have, put this in the `<head>`:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter+Tight:ital,wght@0,600;1,800&family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="glass.css">
<script src="glass.js" defer></script>
```

Then put `class="g"` on `<body>`. Every class starts with `g-`, so it won't fight with your own.

## Set your color

Change the first three lines in `glass.css`:

```css
--g-brand: #e60000;   /* your main color */
--g-hot: #ff4a1c;     /* a brighter neighbor of it */
--g-on-brand: #fff;   /* text on top of your main color */
```

Buttons, glows, the big name and the line waves all follow. The demo page has a color picker that writes these lines for you.

## The parts

| Part | How |
| --- | --- |
| Glass on anything | `class="g-glass"` |
| Main button, glass button | `g-btn g-btn--brand`, `g-btn g-glass` |
| Floating bar and phone menu | `g-nav`, `g-sheet` |
| Loading card | `g-loader` |
| Line waves | `<canvas class="g-wave" data-g-wave>` |
| Big name that always fits | `g-name` with `g-name__t` inside |
| Section that stays put while steps take turns | `g-show` + `data-g-show`, one `g-step` per step |
| How a step comes in | `data-in="drop"`, `spin`, `slide` or `flip` |
| Same, two cards at a time | add `g-show--pairs`, two `g-card` per step |
| Small facts | `g-facts`, `g-fact` |
| Photo tiles | `g-tiles`, `g-tile` |
| Pop-up | `<dialog class="g-dialog" id="x">` and a button with `data-g-open="#x"` |
| Moving row of logos | `g-marquee` + `data-g-marquee` |
| Closing panel with color behind it | `g-cta`, `g-blobs`, `g-panel` |
| Footer name that fills with color | `g-mark` + `data-g-mark` |
| Rise in on scroll, words rise in | `data-g-in`, `data-g-split` |

Copy the markup for any of them from `index.html`.

## Good to know

- **Scrolling.** On a page with a `g-show`, the script handles the mouse wheel so that one click or flick is exactly one step. To leave the wheel alone, use `<html data-g-wheel="off">`.
- **Less motion.** People who turn on "reduce motion" get a plain, still page with everything showing.
- **No script.** The page still shows all of its content.
- **Printing.** Dark on screen, white on paper.
- **Dark only.** There is no light version.
- **Browsers.** Made for current Chrome, Edge, Safari and Firefox. Tested in Chrome.
- **Changing colors from a script.** Call `LiquidGlass.recolor()` after, so the waves follow.

## The rules behind the look

They are in [STYLE-GUIDE.md](STYLE-GUIDE.md). If you build with an AI assistant, tell it to read that file first.

## License

[MIT](LICENSE). Use it for anything, paid work included.
