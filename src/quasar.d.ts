/* eslint-disable */

// Forces TS to apply `@quasar/app-vite` augmentations of `quasar` package
// Removing this would break `quasar/wrappers` imports as those typings are declared
// into `@quasar/app-vite`
// As a side effect, since `@quasar/app-vite` reference `quasar` to augment it,
// this makes `quasar` available as a type (although not as a runtime import)
// throughout the project, eliminating the need to import it manually in files.
// Because of this, it's recommended to use `ESLint` to detect and auto-fix
// `quasar` runtime imports manually.
import 'quasar/dist/types/feature-flag';

declare module 'quasar' {
  interface Cookies {
    // Default domain used by `cookies.set()`
    // Can be overridden with the `domain` option
    __q_default_domain: string;
  }
}
