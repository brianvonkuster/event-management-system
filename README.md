# Event Management

A REST API and web app for managing events and the people registered for them.

| Project | What it is |
| --- | --- |
| `src/EventManagement.WebApi` | ASP.NET Core API (.NET 10) |
| `src/EventManagement.Web` | Vue 3 and TypeScript single-page app (Vite) |
| `test/EventManagement.WebApi.Tests` | NUnit tests for the API |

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

3. Open <http://localhost:5173>.

The web app's development server forwards `/api` to the API, so start both.

### Try the API on its own

Open <http://localhost:5080/swagger> while the API is running. Starting `EventManagement.WebApi` from your IDE opens it for you. Choose an endpoint, then **Try it out** and **Execute**: the example requests work as they are.

### Sample data

In development, the API starts with five sample events: one that has passed, one that is full, one with a single place left, one with room, and one that nobody has registered for. To start with none, set `LoadSampleData` to `false` in `src/EventManagement.WebApi/appsettings.Development.json`.

Data is kept in memory, so restarting the API brings back the sample events and discards any changes.

## How the API is organized

Each operation is a vertical slice: one folder with its endpoint, request, validation and business rules. For example, `Registrations/RegisterAttendee` holds everything about registering someone, and its tests are in the folder of the same name in the test project.

- `Data` is the only state the slices share: an in-memory `EventStore` that validators and handlers inject and use directly, as they would a database context.
- A slice's validator holds its business rules, such as "this event is full". Its handler only finds the event, saves and responds.
- `ExclusiveStoreFilter` lets one `/api` request at a time run its validator and handler, so what the validator checked still holds when the handler saves. Simultaneous requests can't overfill an event.
- `EventRules` holds the few rules that creating and updating an event have in common.
- `*ValidatorTests` test the business rules directly. `*ApiTests` send real HTTP requests.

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
