import type { FirebaseServices } from './auth'

declare module '#app' {
  interface NuxtApp {
    $firebase: FirebaseServices
  }
}

export {}
