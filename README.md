# Kyle Santos | Systems, AI & Electronics Engineer

BS Electronics Engineering graduate from Marikina Polytechnic College and founder of Appearo. I build web platforms, AI assistants, board review apps, mobile tools, and computer vision hardware.

Live portfolio: [kylesantos0411.github.io/portfolio](https://kylesantos0411.github.io/portfolio/)

## Projects (7 Builds)

1. **Appearo** ([appearoph.online](https://appearoph.online)) - Multi-tenant business systems platform combining the Appearo studio, Appearo OS control center, matte-black NTAG216 Smart NFC cards, and AIRE (`/chatbot.js`), a sub-350ms streaming SSE AI assistant.
2. **Pegfuffins Order System** - QR and NFC table ordering web app with Maya and counter payment verification before kitchen release, a live Kitchen Display System (KDS), and a shared iPad staff workspace (`Next.js 15`, `React 19`, `Supabase Realtime`).
3. **MICROTECT** ([GitHub](https://github.com/kylesantos0411/MICROTECT) · [Research Paper](https://kylesantos0411.github.io/portfolio/assets/papers/microtect-research-paper-may-2026.pdf)) - 1st Place at the 2026 Engineering Capstone Project Exhibit (Marikina Polytechnic College). Automated Raspberry Pi 5 + HQ Camera + YOLOv11 optical detector for microplastics in rock salt (`69.71%` mean consistency, `0.814 mAP@50`).
4. **TopNotchRN** ([topnotchrn.vercel.app](https://topnotchrn.vercel.app)) - Offline-capable PNLE and NCLEX-RN mock board PWA with 1,438 clinical items, 14 timed ZipGrade mock boards, 156 PRC TOS mastery gates, and an Appearo AI Tutor.
5. **ECEBoardPal** - PRC Electronics Engineering (ECE) review PWA covering 11 GEAS and EST subjects, 150-question timed A to E mock boards, 149 procedural formula mastery sets, KaTeX guides, PDF exam generation, and Casio fx-991 coaching.
6. **HerCare** ([GitHub](https://github.com/kylesantos0411/HerCare)) - Android personal care companion (`React 19`, `TypeScript`, `Capacitor`, `Supabase`) for shift schedules, hydration and sleep logs, and partner check-ins.
7. **Log Pose TCG** ([GitHub](https://github.com/kylesantos0411/log-pose-tcg)) - Flutter and Riverpod mobile app indexing 82 One Piece TCG sets (including 1999 to 2001 Vintage Carddass) with live 5-market PHP pricing across Yuyu-tei, Cardmarket, eBay, SNKRDUNK, and PSA 10.

## Stack & Structure

Static HTML, CSS, and vanilla ESM JavaScript with a strict Content Security Policy (`default-src 'self'`). No build step required.

- `index.html` - Main collage portfolio (interactive `KYLE` peel intro, 3D work ribbon, file-folder capabilities, oldest-first journey, 53-week GitHub contribution calendar, interactive basalt stack wall with bidirectional yarn strings, credentials, research, and drafting-mat contact section).
- `projects.html` - Searchable and filterable 7-project archive.
- `data/projects.json` - Normalized metadata, galleries, and case study details for all 7 projects.
- `data/github-activity.json` - GitHub contribution snapshot across public and private repositories.
- `tests/project-data.test.mjs` - Node test suite checking project normalization, search/filter logic, and local asset integrity.

## Run Locally & Test

```powershell
python -m http.server 8090 --bind 127.0.0.1
node --test tests/project-data.test.mjs
```

## Contact

- Email: [kylesantos0411@gmail.com](mailto:kylesantos0411@gmail.com)
- Phone: [0919 485 0794](tel:+639194850794)
- LinkedIn: [linkedin.com/in/kyle-nero-santos-14287b349](https://www.linkedin.com/in/kyle-nero-santos-14287b349/)
- GitHub: [github.com/kylesantos0411](https://github.com/kylesantos0411)
