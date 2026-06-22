# UserMenu New UI

Frontend สำหรับ User Menu ของโปรเจกต์ Luv Town (FiveM NUI) พัฒนาด้วย Vue 3 + Vite

## Tech Stack

- **Vue 3** — Composition API
- **Vite 6** — Build tool & dev server
- **Pinia** — State management
- **Vue Router** — Hash-based routing
- **Tailwind CSS** — Styling
- **Radix Vue / Reka UI** — UI primitives
- **Lucide Vue** — Icons

## โครงสร้างโปรเจกต์

```
src/
├── components/
│   ├── UserMenuNew/     # หน้าหลัก User Menu
│   ├── Dialog/          # Dialog ต่างๆ (Redeem, MailBox, Setting, InviteFriend)
│   ├── Element/         # UI elements ร่วม
│   └── ui/              # shadcn-style components
├── views/               # Page views
├── stores/              # Pinia stores
├── helpers/             # Utility helpers
├── composables/         # Vue composables
├── utils/               # Shared utilities
├── assets/              # Images, fonts, styles
├── api.js               # API / NUI communication
└── _dev.js              # Mock data สำหรับพัฒนาใน browser
```

## การติดตั้ง

ต้องใช้ [pnpm](https://pnpm.io/) (แนะนำ v10+)

```sh
pnpm install
```

## การพัฒนา

รัน dev server สำหรับพัฒนาใน browser (ใช้ mock data จาก `_dev.js`):

```sh
pnpm dev
```

เปิด [http://localhost:5173](http://localhost:5173) ในเบราว์เซอร์

## Build สำหรับ Production

Build ไฟล์ไปที่โฟลเดอร์ `../build` เพื่อใช้ร่วมกับ FiveM resource:

```sh
pnpm build
```

## Scripts อื่นๆ

```sh
pnpm preview   # Preview production build
pnpm lint      # ESLint + auto-fix
pnpm format    # Prettier format
```

## IDE ที่แนะนำ

[VS Code](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (ปิด Vetur ถ้ามี)

## หมายเหตุ

- โปรเจกต์นี้เป็น **ส่วนหน้าบ้าน (Frontend/NUI)** เท่านั้น ไม่รวม Lua client/server
- Build output จะถูกส่งไปที่ `broken_usermenu/build/` สำหรับใช้งานใน FiveM
- ในโหมด development สามารถใช้ `_dev.js` เพื่อ mock ข้อมูลจากเกมได้

## License

Private — สำหรับใช้งานภายในโปรเจกต์ Luv Town
