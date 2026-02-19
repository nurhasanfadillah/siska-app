# Technical Specification: SISKA (Smart Intelligent System Keuangan Asisten)

## 1. Vision & Concept
SISKA is a premium business financial management platform. It is designed to be a "Financial Command Center" that feels both powerful and intuitive.

### Design Language
- **Base Theme**: Soft Dark Gray (`#121212`, `#1E1E1E`).
- **Primary Accent**: Electric Blue Gradient (`linear-gradient(135deg, #007AFF 0%, #00C6FF 100%)`).
- **Surface**: Glassmorphic panels with subtle borders (`rgba(255, 255, 255, 0.05)`).
- **Typography**: Inter / Outfit (Modern, high readability).

---

## 2. Core Features
| Feature | Description | Priority |
| :--- | :--- | :--- |
| **Transaction Hub** | Log income/expenses with date, amount, category, and notes. | P0 |
| **All Transactions Page** | Comprehensive ledger view with search, multi-filter, and sorting. | P0 |
| **Category Master** | Create, edit, and organize transaction categories with icons. | P0 |
| **Stats Dashboard** | Visual summaries (Pie chart for categories, Area chart for trends). | P1 |
| **Proof of Record** | Upload receipt images or PDFs directly to a transaction. | P1 |
| **Activity Audit** | Track who did what and when (user activity logs). | P2 |
| **Hyper-Export** | Export filtered reports to PDF/Excel/CSV with custom periods. | P2 |

---

## 3. Technology Stack
- **Frontend**: Next.js 15 (App Router), TypeScript.
- **Styling**: Vanilla CSS (CSS Modules) + Framer Motion.
- **State**: Zustand (Persisted for offline-first).
- **Local Database**: IndexedDB (via Dexie.js).
- **Production Backend**: Supabase (PostgreSQL, Auth, Storage).
- **Validation**: Zod + React Hook Form.

---

## 4. System Architecture Update: Data Management

To support the "All Transactions" page, the Repository Pattern is enhanced to handle complex queries.

### Enhanced Navigation & Flow
1. **Dashboard** -> **"Lihat Semua" Link** -> **All Transactions Page**.
2. **All Transactions** -> **Filter Sidebar/Drawer** (Mobile optimization).
3. **All Transactions** -> **Transaction Detail Modal** -> **Edit/Delete/Download Action**.

### Interface Definition (Updated)
```typescript
interface IFinanceProvider {
  getTransactions(params: QueryParams): Promise<{
    data: Transaction[];
    totalCount: number;
    summary: { income: number; expense: number; balance: number };
  }>;
  // ... rest of the interface
}
```

---

## 5. All Transactions Page Blueprint

### UI/UX Design Elements
- **Filter Bar**: Horizontal scrollable chips on mobile, sidebar on desktop.
- **Transaction Table/List**:
  - **Mobile**: Card-based stack with swipe actions.
  - **Desktop**: Compact row-based table with clear visual indicators for `INCOME` (Cyan/Success) vs `EXPENSE` (Rose/Danger).
- **Action Menu**: Contextual menu (triple-dot) for each row.
- **Pagination**: Infinite scroll for mobile, discrete pagination for desktop.

---

## 6. Database Schema (Entities & Relations)
No structural change to the core schema is required, but we optimize the `transactions` indexes for:
- `user_id` + `date` (Quick range queries)
- `category_id` (Filter by category)
- `amount` (Filter by range)

---

## 5. Database Schema (Entity-Relationship)

### `profiles`
- `id`: uuid (PK)
- `email`: string
- `full_name`: string
- `settings`: jsonb (currency, language, theme)

### `categories`
- `id`: uuid (PK)
- `name`: string
- `type`: enum ('INCOME', 'EXPENSE')
- `color`: string
- `icon`: string
- `description`: text (optional)
- `isActive`: boolean (default true)
- `is_system`: boolean (default categories)

### Category Management Rules
1. **Dependency Check**: Categories cannot be deleted if they have associated transactions.
2. **Reassignment**: When attempting to delete a category with transactions, the user must reassign those transactions to another category of the same type.
3. **Type Isolation**: Categorization must be strictly isolated (Income categories only for income transactions).
4. **Status Control**: Deactivating a category hides it from the "New Transaction" form but keeps it in reports for historical data.

### `transactions`
- `id`: uuid (PK)
- `user_id`: uuid (FK)
- `category_id`: uuid (FK)
- `type`: enum ('INCOME', 'EXPENSE')
- `amount`: numeric
- `date`: timestamp
- `note`: text
- `evidence_url`: string (optional)

### `activity_logs`
- `id`: uuid (PK)
- `user_id`: uuid (FK)
- `action`: string
- `description`: text
- `timestamp`: timestamp

---

## 6. Project Structure
```text
/src
  /app           # Next.js App Router (Pages & Layouts)
  /components    # UI Components (Atomic Design)
    /ui          # Base components (Button, Input, Card)
    /finance     # Feature-specific components
    /charts      # Statistical visuals
  /hooks         # Shared hooks (useTransactions, useAuth)
  /services      # Data Abstraction Layer
    /providers   # LocalProvider.ts, SupabaseProvider.ts
    types.ts     # Global interfaces
  /store         # Zustand state definitions
  /styles        # Global CSS, Tokens, Animations
  /utils         # Helpers (Formatters, Exporters)
  /constants     # Config, Enums
```

---

## 7. Security & Validation
- **Input Sanitization**: Use Zod for all form inputs.
- **Data Integrity**: Enforce foreign key relations in IndexedDB/Supabase.
- **Storage**: Use Supabase RLS (Row Level Security) when migrating to cloud.
- **Error Handling**: Standardized `AppError` class with user-friendly messages for UI.
