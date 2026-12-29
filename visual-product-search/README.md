# [Visual product search](https://hassin-azibi.github.io/UpWork-Showcase/visual-product-search/)

Choose **Find similar** on a chair or upload a reference photo. The browser downloads TensorFlow.js and a pretrained MobileNet V2 model, computes image feature vectors and ranks the eligible catalog by cosine similarity. Scores are relative similarities, not probabilities. Features are cached in memory during the session. No training is performed.

- Try "green chair under $150". Text filtering matches names and tags with simple price expressions. The explicit price cap also applies.
- Color mode compares RGB values. The sample catalog uses curated swatches. User photos use a central crop.
- Add your own products with names, tags, prices and photos. Thumbnails and the shortlist use browser storage. Use sample data. A full browser store can prevent new saves.
- Model inference runs in the browser. The model and external sample photographs require internet access. Backgrounds and framing may influence rankings.

Run `node server.mjs` from the repository root and visit http://localhost:3000/visual-product-search/. Run `node --test logic.test.mjs` from this folder.

## Sample photography

Sample products and prices are fictional. Photos are sourced from [Unsplash](https://unsplash.com/license).

- [Arc](https://unsplash.com/photos/a-wooden-chair-on-a-white-background-iBxQvOLuKb4)
- [Cloud](https://unsplash.com/photos/white-wooden-armchair-9489sFfgk4c)
- [Olive](https://unsplash.com/photos/a-modern-sleek-olive-green-chair-on-a-brown-background-_yhw5nnyYBg)
- [Dune](https://unsplash.com/photos/a-brown-leather-chair-sitting-next-to-a-white-wall-prwSfzPJdEY)
- [Saffron](https://unsplash.com/photos/a-bright-yellow-armchair-with-a-patterned-cushion-and-ottoman--qwFJ-vf63k)
- [Ember](https://unsplash.com/photos/orange-fabric-chairs-with-black-frames-_5RxBsEN7mw)
