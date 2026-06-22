# UserMenu New UI

Frontend For User Menu Project Luv Town (FiveM NUI)

## Project Structure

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

## Install

```sh
pnpm install
```

## Developer

run dev server for browser (use mock data from `_dev.js`):

```sh
pnpm dev
```

## Build for Production


```sh
pnpm build
```

## Scripts 

```sh
pnpm preview   # Preview production build
pnpm lint      # ESLint + auto-fix
pnpm format    # Prettier format
```


- โปรเจกต์นี้เป็น **ส่วนหน้าบ้าน (Frontend/NUI)** เท่านั้น ไม่รวม Lua client/server
- Build output จะถูกส่งไปที่ `broken_usermenu/build/` สำหรับใช้งานใน FiveM
- ในโหมด development สามารถใช้ `_dev.js` เพื่อ mock ข้อมูลจากเกมได้

## License

Private — สำหรับใช้งานภายในโปรเจกต์ Luv Town
