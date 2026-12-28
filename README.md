# Bookly

[Open the live bookstore](https://peacelogeswaran007.github.io/Bookly/shop/)

Bookly is a responsive bookstore demo built with HTML, CSS and JavaScript. Search the catalogue by title, filter by category, sort by price and open a book to read its description. Save books to a wishlist or adjust quantities in the cart to see the subtotal in rupees.

![Bookly catalogue](screenshots/catalogue.png)

The cart and wishlist use browser local storage. The account forms demonstrate validation only. Use sample data. Bookly does not create accounts, process payments or place orders.

## Run locally

Install Node.js LTS with npm, then run these commands.

```sh
git clone https://github.com/peacelogeswaran007/Bookly.git
cd Bookly
npm start
```

Open [localhost on port 8000](http://127.0.0.1:8000/). The Node.js server serves the four files in `shop/`, including the catalogue in `books.json`. Press Ctrl+C to stop it.

## Test the store

```sh
npm ci
npx playwright install chromium
npm test
```

The Playwright suite starts its own server and runs 24 browser checks covering desktop and mobile layouts, search, sorting, cart updates, saved books, form validation and error handling. Set `CHROME` to use a specific Chromium executable.

New screenshots go into `captures/`. See [the previous test run](tests.txt) and [reference screenshots](screenshots/) for comparison.
