# io-ipatente

[![Code Review](https://github.com/pagopa/io-ipatente/actions/workflows/code-review.yaml/badge.svg?branch=main)](https://github.com/pagopa/io-ipatente/actions/workflows/code-review.yaml)

The project `io-ipatente` aims to provide, through [App IO](https://io.italia.it), some of the services currently provided by the **iPatente** mobile application _(managed by Motorizzazione Civile on behalf of the Ministry of Infrastructure and Transport)._

This repository contains the code of the iPatente services that will be exposed as web applications through the App IO *services*.

1. `apps/licences` : web application for "Le mie patenti" service.
2. `apps/payments` : web application for "I miei pagamenti" service.
3. `apps/practices`: web application for "Le mie pratiche" service.
4. `apps/vehicles` : web application for "I miei veicoli" service.

These web applications are all [NextJS](https://nextjs.org/) projects.

## Requirements

This project requires specific versions of the following tools. To make sure your development setup matches with production follow the recommended installation methods.

- **Node.js**

  Use [nodenv](https://github.com/nodenv/nodenv) to install the [required version](.node-version) of `Node.js`.

  ```sh
  nodenv install
  node --version
  ```

- **pnpm**

  pnpm must be installed using [Corepack](https://pnpm.io/getting-started/install), included by default in `Node.js`.

  ```sh
  corepack enable
  pnpm --version
  ```

- **Terraform**

  Use [tfenv](https://github.com/tfutils/tfenv) to install the [required version](.terraform-version) of `terraform`.

  ```sh
  tfenv install
  terraform version
  ```

- **pre-commit**

  [Follow the official documentation](https://pre-commit.com/) to install `pre-commit` in your machine.

  ```sh
  pre-commit install
  ```

## Local development

Each app is a pnpm workspace package. Use its package name as `<prj-name>` in the commands below:

| App folder        | Package name            |
| ----------------- | ----------------------- |
| `apps/licences`   | `io-ipatente-licences`  |
| `apps/payments`   | `io-ipatente-payments`  |
| `apps/practices`  | `io-ipatente-practices` |
| `apps/vehicles`   | `io-ipatente-vehicles`  |

To test the `NextJS App` locally:

1. **Setup the Environment Variables.** `next dev` loads the committed `.env.development` and `.env` files of the app. Put your local overrides in `./apps/<app>/.env.local` (git-ignored), not in the committed files.

   Next.js gives precedence to `.env.development.local`, then `.env.local`, then `.env.development`, then `.env`: a value set in `.env` is overridden by the same key in `.env.development`. Variables exported in the shell take precedence over all files.

2. **Install the project (if you haven't already).** Run the following commands from the root folder.

```bash
# to install the dependencies
pnpm install
# to generate the TypeScript models based on OpenAPI specs
pnpm --filter <prj-name> generate
# to build the shared packages (or `pnpm build` to build everything)
pnpm turbo run build --filter='<prj-name>^...'
```

3. **Run the Web App**. Run _(from the root folder)_ the following command, then open <http://localhost:3000>.

```bash
pnpm --filter <prj-name> dev
```

All apps listen on port `3000` and the mocked FIMS callback points to `http://localhost:3000`, so run one app at a time.

### Running an app fully mocked

Each NextJS App uses [MSW](https://mswjs.io/), an API mocking library that allows you to write client-agnostic mocks and reuse them across any frameworks, tools, and environments. Together with the mocked FIMS OIDC provider served by the app itself under `/api/auth/mocks/oidc`, MSW lets you run an app without any secret or external service.

1. **Generate the MSW service worker** _(once per app)_. The file `public/mockServiceWorker.js` is git-ignored and is needed by MSW in the browser. Run from the root folder:

   ```bash
   pnpm --filter <prj-name> exec msw init public --save=false
   ```

2. **Enable the mocks** in `./apps/<app>/.env.local`:

   ```bash
   # skip the consent page and sign in automatically with the mocked FIMS provider
   DEV_MODE=true
   # enable the mocked FIMS OIDC provider routes under /api/auth/mocks/oidc
   OIDC_MOCK_FORCED_ENABLE=true
   # enable MSW
   NEXT_PUBLIC_IS_MSW_ENABLED=true
   # mock the Backend for Frontend in the browser (frontend development)
   NEXT_PUBLIC_BFF_API_MOCKING=true
   ```

3. **Start the app from a clean build**. `NEXT_PUBLIC_*` variables are inlined at build time, so remove the app's `.next` folder whenever you change them. Run from the root folder:

   ```bash
   rm -rf apps/<app>/.next
   pnpm --filter <prj-name> dev
   ```

4. **Check the result.** Open <http://localhost:3000>. The browser console should log `[MSW] Mocking enabled.` and each BFF call should appear as `[MSW] ... GET /api/... (200 OK)`. <http://localhost:3000/api/auth/session> should return the mocked user. If it returns `null`, open <http://localhost:3000/api/auth/signin> to start the mocked sign in.

> [!NOTE]
> When switching apps or testing sign-in from scratch, use a private browser window. To start with fresh cookies, close all private windows before opening a new one.

> [!NOTE]
> `EXT_API_MOCKING=true` and `INTEROP_API_MOCKING=true` mock the external APIs and the PDND voucher for backend development, but the server-side MSW instance starts only when the external API client is first built, which happens after the PDND voucher request. With the real BFF, the voucher request is therefore never intercepted and fails. Use `NEXT_PUBLIC_BFF_API_MOCKING=true` to run an app fully mocked.

### Mocked FIMS user

When `OIDC_MOCK_FORCED_ENABLE=true`, the mock OIDC provider returns a fictitious user. To log in with different data, override it in `.env.local` (never commit real personal data):

```bash
OIDC_MOCK_FISCAL_CODE=<fiscal-code>
OIDC_MOCK_GIVEN_NAME=<given-name>
OIDC_MOCK_FAMILY_NAME=<family-name>
```

## Release management

This project uses [changesets](https://github.com/changesets/changesets) to automate updating package versions, and changelogs.

Each Pull Request that includes changes that require a version bump should include a `changeset` file that describes that changes.

To create a new `changeset` file run the following command from the project root:

```bash
pnpm changeset
```
