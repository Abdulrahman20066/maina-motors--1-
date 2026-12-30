# MAINA MOTORS

## Run it (VS Code)
1. Open the `maina-motors` folder.
2. Install the **Live Server** extension, right-click `index.html`, choose **Open with Live Server**.
   (Or run `python -m http.server 8000` and visit http://localhost:8000.)

Double-clicking `index.html` will not work: browsers block JavaScript modules from `file://`.
An internet connection is needed for Three.js, GSAP and fonts (loaded from CDNs).

## Before going live
- `js/vehicleData.js`: add WhatsApp, phone and email; replace the demo stock and verify every spec.
- Add real addresses in `pages/contact.html` / `js/contact.js`, and a Google Maps embed.
- Check the wording on the About page is true for the business, especially payment arrangements.
- Replace the stand-in cars with licensed GLB models (see `assets/models/README.txt`).

## How it behaves
- The built-in cars are simple stand-ins, one per body style, not replicas.
- Forms send nothing by themselves. They prepare a message the customer sends by WhatsApp/email or copies.
- Saved builds and request drafts stay in the visitor's browser.

## Files added to your structure
`js/home.js` (showroom page), `js/carModel.js` (stand-in cars), `js/contact.js`.

## Paystack later
Create the transaction and verify it on a **server** with your secret key; only mark a car as
reserved after that verification. The browser should only ever hold the public key.
