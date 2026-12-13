# TaskFlow — Assignment 7 Authentication System

Assignment 7 builds on the Assignment 6 TaskFlow task manager with a protected dashboard and an authentication demo.

## Run locally

```sh
npm ci
npm run dev
```

Sign in with any non-empty username and password. The password strength meter gives live feedback but does not enforce a minimum strength. Selecting **Remember me on this device** saves the simulated token in local storage for seven days; otherwise it is saved in session storage for the current browser session.

The app validates a JWT-shaped demo token on startup, including its simulated signature, issuer, claims, and expiration. This is a client-side assignment simulation, not production authentication: there is no server-side identity check and the simulated signing key is visible in the frontend.

## GitHub Pages

The [public repository](https://github.com/rihanxkira/assignment7-authentication-system) is deployed at [TaskFlow Assignment 7](https://rihanxkira.github.io/assignment7-authentication-system/).

The workflow in `.github/workflows/deploy.yml` builds and deploys the app to GitHub Pages whenever changes are pushed to `main`. It uses the repository name as the Vite base path and publishes a `404.html` fallback so protected routes continue to load on refresh.
