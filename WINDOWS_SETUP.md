# Run SpendWise on Windows 11

SpendWise is a complete React application built with TanStack Start and Vite. It uses HTML, CSS and TypeScript (JavaScript with types) and Chart.js. You can use it local-only in your browser, or sign in to sync spending, budget, savings goal, preferences and profile across devices.

## 1. Get the project

Download or clone the complete project into a folder such as `C:\Projects\SpendWise`. Keep the project’s folder structure intact; you do not need to create or move individual files.

## 2. Install the tools

Install Node.js LTS from https://nodejs.org. Open PowerShell and install Bun using the official Windows installer:

```powershell
powershell -c "irm bun.sh/install.ps1 | iex"
```

Close and reopen PowerShell after installation.

## 3. Start the website

```powershell
cd C:\Projects\SpendWise
bun install
bun run dev --host 0.0.0.0 --port 8080
```

Open `http://localhost:8080` in your browser. Keep PowerShell open while using the app. Press Ctrl+C to stop it.

## Project folders

- `src/routes/`: dashboard, transactions, analytics, budget, savings and settings pages.
- `src/components/spendwise/`: navigation, forms, charts, planning views and shared saved state.
- `src/components/ui/`: reusable controls.
- `src/lib/finance.ts`: transaction validation and financial calculations.
- `src/styles.css`: colors, typography and responsive layouts.
- `src/lib/finance.test.ts`: financial rule tests.

## Tests

```powershell
bun run test
```

## Your data

Sample transactions appear on your first visit. Add, edit or delete transactions from the Transactions page. Refreshing preserves your changes on the same browser and origin. Local-only records stay in that browser. Signed-in records sync across devices; use Settings → Import local data to copy local records into an account. Settings → Clear transaction data removes transactions permanently. Currency changes relabel values; they do not convert amounts. Savings are the nonnegative lifetime income-minus-expenses surplus. The monthly budget limit applies independently to each calendar month.

For a production build, use `bun run build`. Production hosting must support TanStack Start’s server runtime; opening a source HTML file directly will not run this application.
