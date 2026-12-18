# Event Management

A REST API and web app for managing events and the people registered for them.

| Project | What it is |
| --- | --- |
| `src/EventManagement.WebApi` | ASP.NET Core API (.NET 10) |
| `src/EventManagement.Web` | Vue 3, TypeScript and PrimeVue single-page app (Vite) |
| `test/EventManagement.WebApi.Tests` | NUnit tests for the API |

## What it does

- **Events:** create, list, open, edit and delete an event, with a title, an optional description, a date and time, and a maximum capacity. The list shows upcoming and past events separately.
- **Registrations:** register someone for an event with their name and email address, see who is registered, and unregister them.
- **Rules:** nobody can register for an event that has started or is full, and the same email address can't be registered twice for one event. When two people take the last place at the same moment, only one of them gets it.

Data is kept in memory, as the exercise asks.

## Run it locally

You need the [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0) and [Node.js](https://nodejs.org) 22 (22.13 or later), 24, or 26 or later.

Run `EventManagement.WebApi` from your IDE, or from the repository root:

```bash
dotnet run --project src/EventManagement.WebApi
```

This starts the API and the web app. Your IDE opens the browser by itself. After `dotnet run`, open <http://localhost:5080>, which takes you to the web app at <http://localhost:5173> once it is ready. The first start also installs the npm packages, so it takes a little longer.

Stopping the API stops the web app too. To run the web app on its own, use `npm run dev` in `src/EventManagement.Web`, and the API will use that one.

### Try the API on its own

Open <http://localhost:5080/swagger> while the API is running, or start it with the `swagger` launch profile, which leaves out the web app:

```bash
dotnet run --project src/EventManagement.WebApi --launch-profile swagger
```

Choose an endpoint, then **Try it out** and **Execute**. The example bodies work as they are. Copy an event's id from `GET /api/events` for the endpoints that need one.

### Sample data

In development, the API starts with five sample events: one that has passed, one that is full, one with a single place left, one with room, and one that nobody has registered for. To start with none, set `LoadSampleData` to `false` in `src/EventManagement.WebApi/appsettings.Development.json`.

Data is kept in memory, so restarting the API brings back the sample events and discards any changes.

## API

| Method | Route | Success | Refused |
| --- | --- | --- | --- |
| `GET` | `/api/events` | 200, every event, earliest first | |
| `GET` | `/api/events/{eventId}` | 200, the event | 404 |
| `POST` | `/api/events` | 201, the event | 400 |
| `PUT` | `/api/events/{eventId}` | 200, the event | 400, 404 |
| `DELETE` | `/api/events/{eventId}` | 204 | 404 |
| `GET` | `/api/events/{eventId}/registrations` | 200, in the order people registered | 404 |
| `POST` | `/api/events/{eventId}/registrations` | 201, the registration | 400, 404 |
| `DELETE` | `/api/events/{eventId}/registrations/{registrationId}` | 204 | 404 |

Errors are [problem details](https://www.rfc-editor.org/rfc/rfc9457). A 400 lists what to correct by field, such as `email` when that person is already registered. A refusal that is about the event itself, because it has started or is full, is listed under `eventId`.

| Field | Rule |
| --- | --- |
| `title` | Required, up to 100 characters |
| `description` | Optional, up to 2,000 characters |
| `startsAt` | A date and time in the future. Include the time zone, as in `2035-06-15T18:00:00Z`: without one, the server's own is used. |
| `maxCapacity` | From 1 to 100,000, and when editing, at least the number of people registered |
| `name` | Required, up to 100 characters |
| `email` | Required, a valid address, up to 254 characters |

Spaces around text are removed before it is checked and saved.

## Decisions and assumptions

- **An email address identifies a person,** whatever its capitals. There are no accounts, as sign-in is out of scope.
- **An event has passed once its start time is reached,** and registration closes then.
- **A past event can still be corrected,** as long as its date stays the same. A changed date must be in the future.
- **Unregistering from a past event is allowed,** as the rules only restrict registering.
- **Deleting an event deletes its registrations too.** The app asks first, as it does before unregistering someone.
- **Dates are stored in UTC** and shown in the browser's own time zone.

Not included: sign-in and permissions, a database, waiting lists, emails, and protection against two people editing the same event at once (the last save wins).

## How the API is organized

Each operation is a vertical slice: one folder with its endpoint, request, validation and business rules. For example, `Registrations/RegisterAttendee` holds everything about registering someone, and its tests are in the folder of the same name in the test project.

- `Data` is the only state the slices share: an in-memory `EventStore` that validators and handlers inject and use directly, as they would a database context.
- A slice's validator holds its business rules, such as "this event is full". Its handler only finds the event, saves and responds.
- `ExclusiveStoreFilter` lets one `/api` request at a time run its validator and handler, so what the validator checked still holds when the handler saves. Simultaneous requests can't overfill an event.
- `EventRules` holds the few rules that creating and updating an event have in common.
- `*ValidatorTests` test the business rules directly. `*ApiTests` send real HTTP requests.

## How the web app is organized

- `src/pages` has a folder per page, with its components, HTTP client and types. Code moves to `src/shared` when a second page needs it, as the event form did for creating and editing.
- `useRemoteData` loads a page's data, keeps track of loading, failed and not found, and cancels a request that is no longer needed.
- `test` mirrors `src`. Most browser tests open the whole app and reach it through page objects. Only the API is mocked.

PrimeVue stays at version 4, because version 5 is no longer MIT licensed.

## Run the tests

API, from the repository root:

```bash
dotnet test
```

Web app, from `src/EventManagement.Web`:

```bash
npm install            # if you have not started the app yet
npm run test:install   # once, to download the Chromium build that the tests use
npm test
```

Most tests are `*.browser.ts` files, which Vitest runs in a real, headless Chromium through Playwright. Logic and small display components are tested in `*.spec.ts` files, which run in jsdom.

## Other checks

| Where | Command | Checks |
| --- | --- | --- |
| Root | `dotnet build -c Release` | Analyzer warnings, which fail a release build |
| Root | `dotnet format --verify-no-changes` | C# formatting |
| `src/EventManagement.Web` | `npm run type-check` | TypeScript types |
| `src/EventManagement.Web` | `npm run lint` | ESLint rules |
| `src/EventManagement.Web` | `npm run format:check` | Prettier formatting |

GitHub Actions runs all of these, and the tests, on every pull request and on every push to `main`. The API and the web app have a workflow each in `.github/workflows`, and each runs only when its own files change.
