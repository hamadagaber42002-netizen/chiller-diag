# Chiller diagnostics app (preview, NOT tested on real hardware)
Static Arabic RTL PWA. Open index.html. Demo mode shows simulated data under a red banner. Real mode talks to the ESP32 bridge in firmware/ (uncompiled, untested).
READ ONLY: the bridge does Modbus functions 02/03/04 only. There is no write function anywhere.

## Sections and sources
| Section | What it has | Source |
|---|---|---|
| Daikin MicroTech | 25 live points + 96 extra read-only points (Tables 5-8) + 273 alarm codes | Daikin ED 15121-13 (manufacturer) |
| York YV | 110 live points, fault/operation/warning codes | Johnson Controls York manual (manufacturer) |
| Carel uChiller | 115 live points, 88 alarm flags, 275 read-only parameters, 87 alarm codes | Carel +0300053EN rel 2.4 (manufacturer) |
| Trane RTAF | 166 diagnostics, by NAME (the manual has no numeric codes), no live read | RTAF-SVX001P-EN (manufacturer) |
| Trane RTAC | 205 diagnostics by Hex code, no live read | RTAC IOM (manufacturer) |
| Trane RTAC live map | live read | THIRD PARTY (easymodbus.com), UNVERIFIED, labeled in the app |
| Carrier 30XA | 168 alarm codes (prefix.suffix) with causes, no live read | Carrier 30XA-7T (manufacturer) |
| Carrier 30HXA/HXC | 96 alarm/alert codes with causes, no live read | Carrier 30G_H-11T (manufacturer) |
| Generic screw | no built-in registers; user loads a map from the manual | n/a |
Carrier ComfortLink uses CCN; no native Modbus RTU is documented in these manuals. Danfoss: the guide collected has no register list, so no section.

## Known limits
- Tables were extracted from PDFs automatically. Spot-check critical codes against the manual page. Some rows are flagged inside the text.
- All register reads, serial settings, scaling, alarm lookup, OCR on a nameplate and the ESP32 firmware are untested on real equipment.
- Photo-to-model uses Tesseract.js from a CDN (internet needed the first time).
- Nothing is published or pushed anywhere.
