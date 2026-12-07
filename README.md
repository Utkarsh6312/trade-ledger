# Trade Ledger

A static Indian cash-equity calculator for Groww, Zerodha, Angel One, Upstox, Paytm Money, and Dhan. Compare the same Delivery or Intraday trade across brokers, see effective costs and proceeds, and calculate the lowest break-even sell price at the chosen tick.

## Run locally

Use Node.js 22 and npm to match the GitHub Pages workflow.

```sh
npm ci
npm run dev
```

Run `npm run build` to create the static site in `dist/`, then use `npm run preview` to serve that build locally.

## Run tests

`npm test` runs the unit tests. Playwright tests serve the production build, so run the build before testing in Chromium.

```sh
npx playwright install chromium
npm run build
npm run test:e2e
```

## Files in Git

Commit source code, assets in `public/`, tests, project configuration, and `package-lock.json`. The `.gitignore` rules cover generated dependencies (`node_modules/`), build output (`dist/`), test artifacts (`test-results/`, `playwright-report/`, and `coverage/`), caches, logs, and local editor and OS files. Local `.env` files are ignored, with an exception for `.env.example` if you add a sample configuration.

## Publish on GitHub Pages

Push the project to a GitHub repository with a `main` branch. In the repository, open **Settings → Pages** and select **GitHub Actions** as the source. The included workflow runs the unit tests, builds `dist/`, and publishes that output on pushes to `main`. Relative asset paths support repository subpaths.

If the published page loads without styles, check the Pages source. Publishing from the repository branch serves Vite’s source HTML, which references the TypeScript entry point directly. After switching the source to **GitHub Actions**, open **Actions → Deploy Trade Ledger → Run workflow** on `main`. The workflow creates `dist/` from a clean checkout, so you can delete the local build folder at any time and regenerate it with `npm run build`.

## Market quotes

For a short intraday trade, select **Intraday · Sell first** and enter the sell entry and buy exit prices. Net profit is the sell proceeds after fees minus the buy exit cost including fees. The break-even buy price is the highest exit price at the selected tick that avoids a loss. The percentage shown uses the gross sell entry value.

Enter the buy and sell prices per share to estimate the total buy cost, net sell proceeds, and profit or loss. Leave the sell price blank to use the buy price automatically, or click **Same as buy** to copy the current buy price into the sell field. Use **Swap prices** to exchange two entered prices. The manual timestamp records when the buy price was last updated.

## Install the app

Open the deployed site and select **Install app** when your browser offers it. On iPhone or iPad, open Safari’s **Share** menu and choose **Add to Home Screen**.

## Calculation scope

- Standard resident retail cash-equity estimates for one buy and one sell order in the same mode and exchange. No ETF, debt, F&O, MTF, or account-level fees. Closing the position normally is assumed.
- Groww waives its broker component of delivery DP fees below ₹100. Groww and Zerodha pass through a ₹0.25 pre-GST reduction when the first demat holder is female. Select **Female holder** under **First demat holder** to apply the published reduction. The Groww estimate follows its published NSE IPFT rate, which differs from the NSE member tariff. [Groww pricing](https://groww.in/pricing), [Zerodha pricing](https://zerodha.com/charges/), [NSE cash-market circular](https://nsearchives.nseindia.com/content/circulars/FA73061.pdf)
- [Zerodha pricing](https://zerodha.com/charges/) lists zero standard delivery brokerage, the intraday order cap, and ₹15.34 standard DP including GST. [Zerodha exchange fees](https://support.zerodha.com/category/account-opening/resident-individual/ri-charges/articles/exchange-transaction-charges) include NSE IPFT.
- [Angel One pricing](https://www.angelone.in/exchange-transaction-charges), [brokerage support](https://www.angelone.in/support/charges-and-cashbacks/brokerage-charges), and [DP support](https://www.angelone.in/support/charges-and-cashbacks/dp-charges) are the sources for standard retail pricing after promotional offers. The estimate excludes Pro Plus.
- [Upstox pricing](https://upstox.com/brokerage-charges/) and the [Basic account tariff](https://assets.upstox.com/website/forms/individual-account-opening-form.pdf) apply to the Upstox estimate. The estimate excludes Upstox Plus. NSE IPFT is included in the exchange fee.
- Paytm Money uses the account-opening tariff. Delivery brokerage is 2.5% up to ₹20, intraday brokerage is 0.05% up to ₹20, and delivery sell DP is ₹20 before GST. The broker's earlier announcement quoted flat ₹20 brokerage. Account plans can differ. [Brokerage tariff](https://static.paytmmoney.com/data/forms/statements/production/D20-I20-F20-blank-aof.pdf#page=21), [DP tariff](https://static.paytmmoney.com/data/forms/statements/production/D20-I20-F20-blank-aof.pdf#page=23), [Earlier announcement](https://www.paytmmoney.com/blog/all-new-paytm-money-updates-revisions-and-more/), [NSE cash-market circular](https://nsearchives.nseindia.com/content/circulars/FA73061.pdf)
- [Dhan pricing](https://dhan.co/pricing/) sets zero equity Delivery brokerage, caps equity Intraday brokerage at the lower of ₹20 or 0.03% per order, and lists a ₹12.50 DP fee before GST for Delivery sales. The estimate follows Dhan's whole-rupee stamp duty rounding.
- The app displays the selected schedule’s verification date. Published rates are reviewed manually. Taxable turnover for STT and the resulting STT are rounded to whole rupees for each modeled side under [rule 4 of the Securities Transaction Tax Rules](https://thc.nic.in/Central%20Governmental%20Rules/Income-Tax%20Rules%2C1962%20%28Part-D%29.pdf).
- BSE estimates default to the A/B rate of 0.00375%. Enter the applicable percentage in **BSE fee (%)** when a security uses another rate. The entered rate applies on both sides and across the broker comparison. Groww's unverified BSE IPFT is excluded and marked unknown. Contract-note aggregation, account entitlements, and rounding may change actual charges. [BSE equity master circular](https://www.bseindia.com/markets/MarketInfo/DownloadAttach.aspx?attachedId=8a7fec3a-95bc-4bd2-82de-76e2a84e2915&id=20250429-51#page=46)
- Break-even uses the selected tick. Use the scrip's published tick for an orderable result. The default is ₹0.01. It is not inferred from the entered quote.
