# BDL Purchases

Version 3.7, built 31 December 2026.

One place for every order: it comes in from the shop's email, a person approves it, and it goes on the purchase sheet.

## The pages

| Page | What it does |
|---|---|
| Overview | Spend and targets |
| Action list | What needs doing |
| Approve | New orders, waiting for a yes |
| Sheet | Every line on the purchase sheet |
| To list | What still has to go on Amazon, one at a time |
| China orders | All five costs of an order, then the full cost each |
| Money back | Refunds and cancellations |
| Sub & Save | When to add, check and expect each account's Sub & Save. Jack only |
| Risk | Orders where Amazon declined the card, and the day it cancels them. Jack only |
| Invoices | Which lines still need an invoice, the words to copy and send, and which Amazon account to run next |
| Expenses | Orders that are not stock, and the receipts for every business payment |
| Gated brands | Units bought against the number Amazon wants |
| Activity | Who changed what |
| Settings | People, links and backups |

## Putting a new version online

1. If the folder has a Supabase file with it, run that first.
2. On GitHub press Add file, then Upload files.
3. Drag in everything from the upload folder: this file, `index.html`, `css` and `js`.
4. Press Commit changes, wait 2 minutes and refresh the app.
5. The version number is at the bottom of the side bar.

Always upload the whole folder. The page checks every file, and will not open with an old one mixed in.

## The files

| File | What is in it |
|---|---|
| `index.html` | The page itself |
| `css/theme.css` | Colours |
| `css/app.css` | Layout |
| `js/rules.js` | SKUs, prices and sums |
| `js/connect.js` | Signing in, loading and saving |
| `js/pages.js` | The main pages |
| `js/popups.js` | Pop-ups and settings |
| `js/invoices.js` | Invoices |
| `js/sorting.js` | To sort, on the Invoices page |
| `js/china.js` | China orders and Gated brands |
| `js/tolist.js` | The To list page |
| `js/receipts.js` | Expense receipts |
| `js/buying.js` | Sub & Save and Risk |
| `js/buyinglook.js` | The colours of those two pages |
| `js/clicks.js` | What happens when you press something |

## Keep it safe

This folder is public. Never put a password, key, order, name or sheet link in any of these files. They belong in the app's Settings or in the database.
