import 'vue'

declare module 'vue' {
  interface ComponentCustomProperties {
    $loader: {
      show: () => void
      hide: () => void
    }
  }
}
