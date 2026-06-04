# Offline Smart Receipt & Invoice Maker

## Project Overview

Offline-first mobile app for Myanmar small businesses and online sellers to create, save, and share receipts — no internet required. Built with Expo SDK 56 + React Native for Android. **Design language: iOS-inspired premium (glassmorphism, haptics, bottom sheets) while supporting Android.**

---

## 1. Target Audience & Localization

### Primary Users

- **Small retail shops** (grocery, clothing, electronics) currently using paper or no receipts
- **Online shop operators** (Facebook / Instagram sellers) who screenshot receipts and share via Viber / Messenger
- **Freelancers and service providers** (delivery drivers, food vendors, tutors)

### Myanmar-Specific Requirements

| Area                     | Requirement                                                                                                                        |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| **Currency**             | Myanmar Kyat (MMK), symbol `Ks`, display `1,500,000 Ks` (integer only, no decimals, comma thousands separator). Never show `$`.    |
| **UI Language**          | Bilingual: Unicode Burmese + English with in-app toggle. Simple local i18n map (no library). Invoice content may mix both.         |
| **Phone format**         | Myanmar mobile: `09-XXX-XXX-XXX` (9–11 digits). Validate + auto-format on input.                                                   |
| **Payment methods**      | Cash, KBZPay (KPay), WavePay (Wave Money), Bank Transfer (KBZ / AYA / CB / Yoma). Capture method + optional reference per invoice. |
| **Business identifiers** | Optional company registration number for formal invoices. Most small shops have no VAT/TIN.                                        |
| **Date format**          | `DD/MM/YYYY` (Myanmar convention, not US `MM/DD/YYYY`).                                                                            |
| **Numerals**             | Arabic numerals only (1, 2, 3). No Burmese numeral toggle.                                                                         |

### Design Principles

- Minimal, high-contrast UI suitable for budget Android screens in bright sunlight
- Large tap targets, bottom-sheet menus where possible
- No login / signup flow — launch directly into the invoice list
- Strictly offline: no server calls, no analytics SDK, no crash reporting requiring internet

---

## 2. Technical Stack

| Layer              | Choice                                                 | Rationale                                                                                  |
| ------------------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Framework          | **Expo SDK 56 + Expo Router v56**                      | File-based routing, `typedRoutes` experiment                                               |
| Language           | **TypeScript (strict)**                                | Type safety for financial data                                                             |
| Styling            | **NativeWind v4** (Tailwind v3-based)                  | `className` on RN components. **Tailwind v4 is NOT compatible** — stay on tailwindcss ^3.4 |
| Storage            | **`react-native-mmkv`**                                | ~30x faster than AsyncStorage, encrypted, synchronous API                                  |
| State              | **`zustand`** + MMKV persist middleware                | Minimal boilerplate, direct MMKV sync, built-in `persist` middleware                       |
| Icons              | **`lucide-react-native`** + `react-native-svg`         | Lightweight, tree-shakable; stroke width 2–2.5 for SF Symbols feel                         |
| Receipt capture    | **`react-native-view-shot`**                           | Render a `<View>` as PNG for instant sharing                                               |
| Share sheet        | **`expo-sharing`**                                     | Native Android share sheet (Viber, Messenger, Gallery)                                     |
| Image picker       | **`expo-image-picker`**                                | Business logo upload                                                                       |
| File export/import | **`expo-file-system`**                                 | Backup JSON files for export/restore                                                       |
| **Haptics**        | **`expo-haptics`**                                     | Subtle iOS-style feedback for taps, toggles, destructive actions                           |
| **Translucency**   | **`expo-blur`**                                        | Glassmorphic navigation headers and tab bars (with opaque fallback for low-end devices)    |
| **Bottom sheets**  | **`@gorhom/bottom-sheet`**                             | Payment methods, filters, item search — no center-screen modals                            |
| **Gestures**       | **`react-native-gesture-handler`** (already installed) | Swipe-to-delete, drag-to-dismiss                                                           |
| PDF (v1.1)         | `expo-print`                                           | Built-in, no native build needed                                                           |

### Why this stack

- **No cloud layer** = no backend, no auth, no billing
- **MMKV over AsyncStorage**: synchronous (no `await`), multi-get support, designed for many small KV reads per list render
- **Zustand over Redux Toolkit**: less boilerplate, first-class persist middleware, tiny bundle
- **Image export (not PDF) for MVP**: image sharing is the dominant workflow in Myanmar (Viber/Messenger); PDF adds pagination complexity, deferred to v1.1

---

## 3. Data Model (TypeScript Interfaces)

```ts
interface Customer {
  id: string; // generateId() — timestamp+random (ulid was Hermes-incompatible)
  name: string;
  phone: string; // Myanmar format (validated)
  address?: string;
  createdAt: string; // ISO 8601
  isArchived: boolean;
}

type PaymentMethod = "cash" | "kpay" | "wavepay" | "bank_transfer";

interface InvoiceItem {
  id: string; // generateId() — timestamp+random (ulid was Hermes-incompatible)
  description: string; // e.g., "တီရှပ် အဖြူ (M)"
  quantity: number;
  unitPrice: number; // integer MMK
  amount: number; // quantity * unitPrice (derived)
}

interface Invoice {
  id: string; // generateId() — timestamp+random (ulid was Hermes-incompatible)
  invoiceNumber: string; // "INV-0001" (auto-increment, per-device counter)
  customerId: string | null;
  customerSnapshot: {
    // frozen at invoice creation time; survives customer edits
    name: string;
    phone: string;
    address?: string;
  };
  items: InvoiceItem[];
  subtotal: number; // sum of item.amount
  discount: number; // flat MMK discount
  total: number; // subtotal - discount
  paymentMethod: PaymentMethod;
  paymentReference?: string; // e.g., KBZPay last 4 digits or bank transfer ref
  notes?: string;
  issuedAt: string; // ISO 8601
  status: "paid" | "unpaid" | "cancelled";
}

interface BusinessProfile {
  name: string;
  phone: string;
  address?: string;
  logoUri?: string; // local file URI
  socialMedia?: string; // e.g., Facebook page URL
}
```

**All monetary values are integers (MMK). Never use floats for money — rounding errors compound.**

---

## 4. Offline-First Architecture

### Single Source of Truth

All data lives in MMKV as a JSON blob, persisted via Zustand's `persist` middleware:

```ts
import { createMMKV } from "react-native-mmkv";

const storage = createMMKV();

// Zustand persist adapter (MMKV v4 API)
const mmkvStorage: StateStorage = {
  setItem: (name, value) => storage.set(name, value),
  getItem: (name) => storage.getString(name) ?? null,
  removeItem: (name) => storage.remove(name),
};
```

### Schema Versioning

Every persisted slice has a `version` field. On hydrate, migrations run to upgrade old data:

```ts
persist(
  (set) => ({ ... }),
  {
    name: 'invoice-store',
    storage: createJSONStorage(() => mmkvStorage),
    version: 1,
    migrate: (persistedState: any, version: number) => {
      if (version < 1) {
        // v0 -> v1: add paymentMethod field with default 'cash'
        persistedState.invoices = persistedState.invoices.map((inv: any) => ({
          ...inv,
          paymentMethod: inv.paymentMethod ?? 'cash',
        }));
      }
      return persistedState;
    },
  }
);
```

### Backup / Restore

- **Export**: serialize Zustand stores to JSON via `expo-file-system`, share via `expo-sharing`
- **Import**: read JSON, validate schema version, run migrations, merge (or replace) MMKV
- No automatic cloud sync — user-initiated only

### Performance Budget

- Invoice list must render in < 500ms with 500+ invoices
- MMKV bulk load on app cold start (single `getItem` per store, not per invoice)
- Use memo + virtualized `<FlatList>` for invoice history

---

## 5. UI/UX Design Rules (iOS-style)

NativeWind styling must follow these rules to maintain an Apple-like feel across Android:

| Rule                   | Detail                                                                                                                                                    |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Background**         | App background: `#F2F2F7` (iOS grouped gray). Cards / settings rows: `#FFFFFF` with subtle soft shadow.                                                   |
| **Border radii**       | Squircle-like curves: `rounded-2xl` or `rounded-3xl` for cards, buttons, bottom sheets. No sharp corners.                                                 |
| **Typography**         | Large, bold, high-contrast titles (34–40pt equivalent → `text-4xl font-bold tracking-tight`).                                                             |
| **Iconography**        | `lucide-react-native` at stroke width 2–2.5 for SF Symbols feel.                                                                                          |
| **Translucency**       | Glassmorphic `BlurView` from `expo-blur` on navigation headers. **Always fall back to opaque background** when blur is unsupported or causes perf issues. |
| **Bottom sheets**      | `@gorhom/bottom-sheet` for any picker (payment method, invoice status, item search). No center-screen modals.                                             |
| **List actions**       | Swipe left to reveal red trash icon → tap to delete. No long-press delete.                                                                                |
| **Segmented controls** | Pill-shaped toggles ("Paid"/"Unpaid") for status selection.                                                                                               |
| **Settings lists**     | iOS grouped-list pattern: white rows in a rounded block on gray bg, with right-facing `ChevronRight` icons.                                               |
| **Navigation**         | Sticky header + scroll-aware hide. Back chevron in iOS style (`<` not hamburger).                                                                         |
| **Dark mode (v1.1)**   | Pure black `#000` and `#1C1C1E` surfaces (iOS dark mode).                                                                                                 |

---

## 6. Feature Roadmap (Prioritized)

### MVP — v1.0 (Core Value)

1. Business profile setup (name, phone, address, logo via image picker)
2. Create invoice with customer info + dynamic line items
3. Auto-calculate subtotal, discount, total (MMK integer arithmetic)
4. Payment method selection via **bottom sheet** (Cash / KPay / WavePay / Bank Transfer)
5. **Paid / Unpaid segmented control** (pill toggle)
6. Receipt preview (clean print-like layout)
7. Share as PNG via native share sheet
8. Save receipt to Gallery
9. Invoice history list with **swipe-left to delete**
10. Search by customer name or invoice number
11. Burmese/English UI language toggle
12. Backup export as JSON file
13. Restore from backup JSON
14. Haptics on every FAB tap, UI toggle, save, and delete confirmation

### v1.1 — Quality of Life

- Recurring customers (autocomplete from saved list)
- Edit saved invoices (with "edited" audit note on receipt)
- 2–3 receipt templates (classic / modern / minimal)
- Sales summary dashboard (daily / weekly / monthly totals)
- PDF export via `expo-print`
- Dark mode (pure black + `#1C1C1E`)

### v2.0 — Growth

- Inventory-lite: saved items with preset prices
- Customer statements (all invoices for one customer as single export)
- CSV / Excel export
- Monthly recurring invoices

---

## 7. Screen & Navigation Flow

```
App Launch
   │
   ▼
Home (Invoice List) ◄── FAB: New Invoice
   │                        │
   │                        ▼
   │                  Create Invoice (form)
   │                        │
   │                        ▼
   │                  Receipt Preview ──► Share / Save to Gallery
   │                        │
   │                        └── Save & return Home
   │
   ├──► Invoice Detail (tap any row)
   │
   └──► Settings
         ├── Business Profile
         ├── Language (Burmese / English)
         └── Backup / Restore
```

Expo Router file structure under `src/app/`:

- `_layout.tsx` — root layout, `<GestureHandlerRootView>`, `global.css` import
- `index.tsx` — home (invoice list)
- `invoice/new.tsx` — create invoice form
- `invoice/[id].tsx` — invoice detail / receipt preview
- `settings/index.tsx` — settings hub (iOS grouped list)
- `settings/profile.tsx` — business profile editor
- `settings/backup.tsx` — backup export / import

---

## 8. Development Phases

### Phase 0 — Foundation ✓ Done

- [x] Expo SDK 56 + Expo Router scaffolded
- [x] NativeWind v4 configured (babel + metro + tailwind)
- [x] TypeScript strict mode enabled
- [x] `global.css` imported in `_layout.tsx`
- [x] `AGENTS.md` created

### Phase 1 — Dependencies, Data Layer & Design System Primitives ✓ Done

- [x] Removed dead-weight `expo-glass-effect` (iOS-only, iOS 26+ — irrelevant for Android-first app)
- [x] Installed `react-native-mmkv` (v4.3.1 + `react-native-nitro-modules` peer dep), `zustand` (v5.0.14), `react-native-view-shot` (5.1.0), `expo-sharing`, `expo-file-system`, `expo-image-picker`, `expo-haptics`, `expo-blur`, `@gorhom/bottom-sheet` (v5.2.14), `lucide-react-native` (v1.17.0), `react-native-svg` (15.15.4); custom `generateId()` in `src/lib/id.ts` (ulid was Hermes-incompatible)
- [x] `react-native-gesture-handler` (v2.31.1) present — wrapped root `_layout.tsx` with `<GestureHandlerRootView />` + `<BottomSheetModalProvider />`
- [x] TypeScript interfaces in `src/types/index.ts`: `Customer`, `Invoice`, `InvoiceItem`, `BusinessProfile`, `PaymentMethod`, `Locale`
- [x] MMKV v4 adapter for Zustand persist in `src/storage/mmkv.ts` using `createMMKV()` (not `new MMKV()`) and `storage.remove()` (not `storage.delete()`)
- [x] Zustand stores: `useInvoiceStore` (CRUD + `nextInvoiceNumber` auto-increment counter), `useCustomerStore` (CRUD + archive + search), `useBusinessStore` (profile + locale with `onRehydrateStorage` hook)
- [x] Helper functions in `src/lib/format.ts`: `formatMMK(n)` → `"1,500,000 Ks"`, `formatPhone(phone)` → `"09-XXX-XXX-XXX"`, `formatDateDDMMYYYY(iso)` → `"04/06/2026"`, `isValidMyanmarPhone(phone)` validator
- [x] Bilingual i18n map `src/lib/i18n.ts`: 60+ keys in English + Unicode Burmese, `t(key)`, `setLocale()`/`getLocale()`, `tFormatted(key, replacements)`
- [x] Haptic helpers in `src/lib/haptics.ts`: `selectionHaptic`, `lightHaptic`, `destructiveHaptic`
- [x] Design-system primitives:
  - `<BlurHeader />` — safe-area-aware glassmorphic header with `opaqueFallback` prop for low-end devices
  - `<AppBottomSheet />` — pre-configured `@gorhom/bottom-sheet` wrapper (backdrop, rounded handle, dynamic sizing)
  - `<SegmentedControl />` — iOS-style pill toggle with `selectionHaptic` on change
  - `<GroupedList />` — iOS grouped-list container + `<GroupedListRow />` with icon, label, value, `ChevronRight`
  - `<AppCard />` — squircle card (`rounded-2xl`) with shadow, optional `onPress`
  - `<SquircleButton />` — pill button (primary/secondary/destructive) with `lightHaptic`
- [x] Config updated: `app.json` (renamed "Receipt Maker"), `package.json` (renamed), `tailwind.config.js` (iOS palette design tokens)
- [x] Verified: `npx tsc --noEmit` (0 errors) + `npx expo lint` (0 errors)

### Phase 2 — Home & Invoice List ✓ Done

- [x] Search bar with live in-memory filtering (customer name + invoice number, case-insensitive)
- [x] Total summary card showing invoice count + total revenue in `formatMMK`
- [x] `InvoiceCard` component: customer name, invoice number, date (`DD/MM/YYYY`), total, paid/unpaid/cancelled badge with colored dot
- [x] Custom `SwipeableRow` using `Gesture.Pan()` + Reanimated v4 worklets — swipe left reveals red trash icon, tap triggers `destructiveHaptic()` + confirm `Alert`
- [x] `EmptyState` component with icon + text + CTA, passed as `FlatList`'s `ListEmptyComponent`
- [x] `<FlatList>` with `keyExtractor`, `RefreshControl` (pull-to-refresh re-renders from MMKV)
- [x] Floating action button (FAB) in bottom-right using `<SquircleButton variant="primary">` with `Plus` icon, `lightHaptic` on tap, navigates to `/invoice/new`
- [x] Route stubs: `src/app/invoice/new.tsx`, `src/app/invoice/[id].tsx`, `src/app/settings/index.tsx` (prevents router crashes during dev)
- [x] 3 new i18n keys: `walkInCustomer`, `totalInvoices`, `totalRevenue` (EN + MY)
- [x] SummaryCard hidden when invoice list is empty
- [x] Verified: `npx tsc --noEmit` (0 errors) + `npx expo lint` (0 errors, 0 warnings)

### Phase 3 — Create Invoice ✓ Done

- [x] Customer section: name, phone (auto-formatted Myanmar `09-XXX-XXX-XXX` on blur), optional address — all in `AppCard`
- [x] Auto-fill from saved customers via second `<AppBottomSheet>` listing `useCustomerStore` results; tap to populate
- [x] Dynamic line items: add/remove rows, default quantity `1`, numeric inputs strip non-digits (Android keyboard-safe)
- [x] Quantity × unitPrice → auto `formatMMK` amount (read-only cell, live computed via `useMemo`)
- [x] Subtotal auto-sum, optional discount field (integer only), total = subtotal − discount — all `useMemo` computed
- [x] Payment method via `<AppBottomSheet>` with 4 options: Cash, KBZPay, WavePay, Bank Transfer — each with color-coded Lucide icon, selected state with blue dot
- [x] Payment reference `TextInput` conditionally shown (hidden for Cash, visible for KPay/WavePay/Bank)
- [x] Paid/Unpaid `<SegmentedControl>` with `selectionHaptic` on toggle
- [x] Notes field (multiline, 80px min height)
- [x] Dirty-form detection via `hasChanges` boolean — back button triggers `Alert.alert(t("discardConfirm"))` confirm dialog
- [x] Validation on save: ≥1 item with description + qty > 0 + unitPrice > 0, non-empty customer name
- [x] `lightHaptic` on save, `selectionHaptic` on payment sheet open and customer select
- [x] Save builds `Invoice` object, freezes `customerSnapshot`, calls `addInvoice()`, `router.back()` to home
- [x] Replaced `ulid` (Hermes-incompatible) with built-in `generateId()` in `src/lib/id.ts` — timestamp+random based
- [x] 11 new i18n keys: `savedCustomers`, `fromSaved`, `removeItem`, `enterCustomerName`, `enterPhone`, `enterAddress`, `enterDescription`, `selectPayment`, `saveInvoice`, `noCustomers`, `emojiDelete` (EN + MY)
- [x] `_layout.tsx` updated with all route screen entries
- [x] Verified: `npx tsc --noEmit` (0 errors) + `npx expo lint` (0 errors, 0 warnings) + `npm run android` (BUILD SUCCESSFUL)

### Phase 4 — Receipt Preview & Sharing ✓ Done

- [x] `ReceiptLayout` component — white printable receipt View with `collapsable={false}`:
  - Header: business name, phone, address, logo (from `useBusinessStore`)
  - Invoice number + `DD/MM/YYYY` date + customer info section
  - Itemized table: description, qty, unit price, amount — each with column headers
  - Subtotal / discount (red `−` prefix if >0) / total rows (bold, separated by border)
  - Payment method badge with colored icon + reference + status dot (Paid=green, Unpaid=orange, Cancelled=gray)
  - Notes section (if present)
  - Footer: Burmese "ဝယ်ယူအားပေးမှုကို ကျေးဇူးတင်ပါသည်။" + English thank-you
- [x] Wrap receipt in `<ViewShot>` for PNG capture on-demand (not on mount)
- [x] "Share" button → `viewShotRef.current.capture()` → `Sharing.shareAsync("file://" + uri, { mimeType: "image/png" })` → native share sheet (Viber, Messenger, Gallery, Files)
- [x] "Save to Gallery" button → capture → copy to `FileSystem.documentDirectory` via `expo-file-system/legacy` → `MediaLibrary.saveToLibraryAsync()` → actual file save to device gallery + success alert
- [x] Both buttons trigger `lightHaptic` on press
- [x] Back action returns to home; invoice already persisted from Phase 3
- [x] `invoice/[id].tsx` loads invoice from `useInvoiceStore.getInvoiceById(id)`, shows "not found" state if missing
- [x] 4 new i18n keys: `qty`, `price`, `amt`, `noBusinessProfile` (EN + MY)
- [x] Verified: `npx tsc --noEmit` (0 errors) + `npx expo lint` (0 errors, 0 warnings) + `npm run android` (BUILD SUCCESSFUL)

### Phase 5 — Settings ✓ Done

- [x] Settings hub (`settings/index.tsx`) — 3 iOS grouped-list sections using `<GroupedList>`:
  - **Preferences**: Business Profile row (navigates to profile editor) + Language row with inline `<SegmentedControl>` (English/Burmese), `selectionHaptic` on toggle, persists to `useBusinessStore`
  - **Data**: Export Backup + Import Backup rows (navigate to backup/restore screen, Phase 6)
  - **About**: App info row (version + name)
- [x] Business profile editor (`settings/profile.tsx`):
  - Logo section: tap to pick from gallery (`launchImageLibraryAsync`) or camera (`launchCameraAsync`), aspect `[1,1]`, remove button
  - Form fields in `<AppCard>`: name, phone, address, Facebook/social — pre-populated from `useBusinessStore`
  - Save button calls `updateProfile()` + `setLogoUri()` + `lightHaptic` + `router.back()`
  - Logo URI stored directly in MMKV, displayed in `ReceiptLayout` header when present
- [x] `_layout.tsx` updated with `settings/profile` route registration
- [x] 7 new i18n keys: `tapToChangeLogo`, `enterBusinessName`, `saveProfile`, `chooseFromGallery`, `takePhoto`, `removeLogo`, `comingSoon` (EN + MY)
- [x] Verified: `npx tsc --noEmit` (0 errors) + `npx expo lint` (0 errors) + `npm run android` (BUILD SUCCESSFUL)

###         Phase 6 — Search, Backup & Restore ✓ Done

- [x] Home search bar: live in-memory filter by customer name, invoice number, **and notes** (substring, case-insensitive)
- [x] Filter chips: All / Paid / Unpaid — inline `TouchableOpacity` pills with `selectionHaptic`, filters via `useMemo`
- [x] Summary card total revenue now counts **only paid invoices** (not cancelled/unpaid)
- [x] Backup export screen (`settings/backup.tsx`):
  - Export: serializes all 3 Zustand stores (invoices + nextInvoiceNumber, customers, business profile + locale) to JSON
  - Writes to `expo-file-system` cache, shares via `expo-sharing` with `mimeType: "application/json"`
  - File named `receipt-maker-backup-YYYY-MM-DD.json`
  - Success alert after share
- [x] Restore import (same screen):
  - Uses `StorageAccessFramework.requestDirectoryPermissionsAsync()` + `readDirectoryAsync()` to find `.json` file
  - Parses JSON, validates structure (invoices + customers + business)
  - Shows confirm `Alert` with summary count, then overwrites all 3 MMKV stores via `setState()`
  - Success alert after restore
- [x] Settings rows wired: Export Backup + Import Backup both navigate to `settings/backup`
- [x] 7 new i18n keys: `exportSuccess`, `importSuccess`, `importConfirm`, `invalidBackup`, `noFileSelected`, `backupSummary` (EN + MY)
- [x] Updated `i18n.ts` with full react-i18next integration (replaced custom implementation in Phase 5)
- [x] `_layout.tsx` updated with `settings/backup` route
- [x] Verified: `npx tsc --noEmit` (0 errors) + `npx expo lint` (0 errors) + `npm run android` (BUILD SUCCESSFUL)

### Phase 7 — Polish & Ship

- [ ] Verify `formatMMK` appears everywhere — grep for `$` symbols; must be zero
- [ ] Myanmar phone validation (regex) + live format preview on every phone input
- [ ] Empty-state illustrations for invoice list + search empty state
- [ ] Haptic audit: every destructive action → `notificationAsync(Warning)`; every toggle → `selectionAsync`; every tap-save / FAB tap → `impactAsync(Light)`. No un-hapticked taps on primary actions.
- [ ] **Budget-device perf test**: confirm `expo-blur` glassmorphism doesn't jank on a Redmi / Teakno / Galaxy A0x (common in Myanmar). Add opaque-bg fallback if any blur screen drops frames. Test: run for 30 minutes, measure FPS, look for ANR reports.
- [ ] App icon + splash screen (Expo adaptive icon, squircle shape)
- [ ] EAS Build for Android APK (or internal distribution via Expo)
- [ ] Smoke test on 2–3 budget Android devices before release

---

## 9. Constraints & Conventions

| Rule                   | Detail                                                                                                                                                                                                                                                                  |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Currency**           | `formatMMK(n)` → `"1,500 Ks"`. Integer-only. Never `$`.                                                                                                                                                                                                                 |
| **Language**           | Unicode-only Burmese. Bilingual UI via local i18n map (no library).                                                                                                                                                                                                     |
| **Offline-only**       | No network calls, no analytics SDK, no crash reporting requiring internet.                                                                                                                                                                                              |
| **No auth**            | Local device only, no user accounts.                                                                                                                                                                                                                                    |
| **Path alias**         | `@/*` → `./src/*` (configured in `tsconfig.json`)                                                                                                                                                                                                                       |
| **Styling**            | `className` (NativeWind) everywhere. Avoid raw `style=` objects.                                                                                                                                                                                                        |
| **Reanimated plugin**  | Must be **last** in `babel.config.js` plugins array.                                                                                                                                                                                                                    |
| **Money arithmetic**   | Integer MMK only. No floats, ever.                                                                                                                                                                                                                                      |
| **Date format**        | `DD/MM/YYYY`. Use shared `formatDateDDMMYYYY(iso)` helper.                                                                                                                                                                                                              |
| **Feedback (haptics)** | Every destructive action (delete) → `Haptics.notificationAsync(Warning)`. Every UI toggle (language, status chip) → `Haptics.selectionAsync()`. Every tap-save / FAB tap → `Haptics.impactAsync(Light)`. Every destructive action that didn't fire haptically is a bug. |
| **Tailwind version**   | NativeWind v4 requires Tailwind v3.4. **Do not upgrade to Tailwind v4.**                                                                                                                                                                                                |
| **Cache clearing**     | After changing `babel.config.js`, `metro.config.js`, or `tailwind.config.js`, run `npx expo start --clear`.                                                                                                                                                             |
| **MMKV v4 API**        | `react-native-mmkv` v4 uses `createMMKV()` factory, not `new MMKV()`. Methods: `set()`, `getString()`, `remove()` (not `delete()`).                                                                                                                                     |

<!-- Source of truth for Offline Smart Receipt & Invoice Maker roadmap and architecture -->
<!-- C:\Users\mumu\OneDrive\Desktop\agentrouter\offline-smart-receipt-invoice-maker\plan.md -->
