# Event Management

A REST API and web app for managing events and the people registered for them.

| Project | What it is |
| --- | --- |
| `src/EventManagement.WebApi` | ASP.NET Core API (.NET 10) |
| `src/EventManagement.Web` | Vue 3 and TypeScript single-page app (Vite) |
| `test/EventManagement.WebApi.Tests` | NUnit tests that call the API over HTTP |

## Run it locally

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and [Node.js](https://nodejs.org) 22.12 or later, or 24.

1. Start the API from the repository root:

   ```bash
   dotnet run --project src/EventManagement.WebApi
   ```

2. Start the web app in a second terminal:

   ```bash
   cd src/EventManagement.Web
   npm ci
   npm run dev
   ```

3. Open <http://localhost:5173>. The API's Swagger page is at <http://localhost:5080/swagger>.

The web app's development server forwards `/api` to the API, so start both.

## Run the tests

API, from the repository root:

```bash
dotnet test
```

Web app, from `src/EventManagement.Web`:

```bash
npm run test:install   # once, to download the Chromium build that the tests use
npm test
```

Vitest runs `*.spec.ts` files in Node, and `*.browser.ts` files in a real, headless Chromium through Playwright.

## Other checks

| Where | Command | Checks |
| --- | --- | --- |
| Root | `dotnet build -c Release` | Analyzer warnings, which fail a release build |
| Root | `dotnet format --verify-no-changes` | C# formatting |
| `src/EventManagement.Web` | `npm run type-check` | TypeScript types |
| `src/EventManagement.Web` | `npm run lint` | ESLint rules |
| `src/EventManagement.Web` | `npm run format:check` | Prettier formatting |
