# [Invoice review](https://hassin-azibi.github.io/UpWork-Showcase/invoice-reconciliation/)

Try the sample document, verify the four fields and add it to the batch. The sample exceeds the PO by $40. Export the results to CSV before saving the batch to browser history. A repeated vendor and invoice ID will be flagged on the next run.

- PDF.js reads text PDFs. Pages with very little text fall back to Tesseract.js English OCR. PNG, JPEG and plain text files also work. Maximum 10 MB and five PDF pages.
- Label patterns extract the supplier, invoice ID, USD total and approved PO amount. Missing fields remain editable. OCR confidence measures recognized text only. Independently verify the actual purchase order.
- Enter one row per invoice using vendor, ID, total and PO. Use decimals without thousands separators. Commas inside fields are unsupported.
- The app checks integer cents, detects duplicate keys across the batch and saved history, and flags amounts above twice the vendor's upper median after three saved invoices. Review exceptions manually. These rules cannot determine fraud.
- History lives in localStorage. Clearing it removes saved invoice rows from this browser. Only the latest 30 are displayed. Export the current batch before clearing. Use synthetic or redacted data.

Run `node server.mjs` from the repository root and visit http://localhost:3000/invoice-reconciliation/. Run `node --test logic.test.mjs` inside this folder. Document readers load from external CDNs.
