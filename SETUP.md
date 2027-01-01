# Basket V1 — setup guide

## What this starter currently does
- Installs as an iPhone Home Screen web app.
- Has a custom logo and a two-second opening screen.
- Provides a product-search interface, basket quantities, estimated totals and saved lists.
- Can use Supabase email/password authentication once configured.
- Opens the Coles website for checkout.

## Important limitations
This is a working PWA starter, not a live Coles integration. It does not currently contain Coles catalogue data and does not place orders. Coles does not provide a generally available public checkout API for this independent app. Do not scrape Coles pages or automate purchases by storing Emma's Coles password or card details. Product catalogue access must be through a provider whose terms explicitly permit the intended use. A backend must normalise provider results into the JSON shape below.

## 1. Publish on GitHub from your iPhone
1. Download and unzip `basket-v1.zip` in the iPhone Files app.
2. Sign in at https://github.com/ and create a new **public** repository named `basket-v1`.
3. Open the repository, choose **Add file → Upload files**.
4. Upload every file from the unzipped folder, including `logo.svg`, `manifest.webmanifest`, `app.js`, `styles.css` and `index.html`.
5. Commit the files.
6. Open **Settings → Pages**.
7. Under Build and deployment, select **Deploy from a branch**.
8. Select branch `main` and folder `/ (root)`, then Save.
9. Wait for GitHub to publish the site. The address will look like `https://YOUR-GITHUB-USERNAME.github.io/basket-v1/`.

## 2. Add it to Mum's iPhone
1. Open the published GitHub Pages address in **Safari** on her iPhone.
2. Tap the Share icon (square with an upward arrow).
3. Scroll down and tap **Add to Home Screen**.
4. Keep the name as Basket and tap **Add**.
5. Open Basket from the Home Screen.

## 3. Enable real secure login
1. Create a project at https://supabase.com/.
2. In Supabase, open Project Settings → API. Copy the Project URL and the **anon/public** key.
3. Open `app.js` in the GitHub repository editor.
4. Replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_KEY` in the CONFIG block.
5. In Supabase Authentication, enable Email provider and create Emma's user with her email address and a unique password.
6. Save the file and commit. Never put a Supabase service-role key in browser code.
7. For production, configure Supabase Auth URL settings with your GitHub Pages site URL and redirect URL.

Until configured, the app shows a local preview without authentication. Do not use it for real private information before setup.

## 4. Connect a real product catalogue
You need a permitted catalogue data provider and a small server-side endpoint. Do not place provider secrets in `app.js`.

Set `catalogueEndpoint` in the CONFIG block to your HTTPS backend endpoint. The endpoint should accept `?q=search+term` and return JSON like:

```json
{
  "products": [
    {
      "id": "provider-product-id",
      "name": "Exact product name from provider",
      "brand": "Brand",
      "size": "Pack size",
      "price": 5.25,
      "imageUrl": "https://provider.example/product-image.jpg"
    }
  ]
}
```

The app expects `price` to be a number in AUD. If the provider does not return a current price, omit it. Use product image URLs that the provider permits you to display. The endpoint must enforce provider terms, rate limits and CORS for your app's origin.

## 5. Cloud-saved lists
The current starter stores basket and saved lists in the browser's local storage. Supabase login is included as a starting point, but list syncing is not yet wired up. Before storing real family shopping history, add a Supabase table with row-level security and connect list reads/writes to the signed-in user's ID. Never disable row-level security or expose service-role credentials.

## 6. Ordering
The checkout button opens https://www.coles.com.au/. It does not automatically copy the basket into Coles or purchase it. Emma should check products, substitutions, delivery address, fees and final total on Coles and complete payment there herself.
