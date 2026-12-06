import { extendTheme } from "@chakra-ui/react";

export const theme = extendTheme({
  config: { initialColorMode: "light", useSystemColorMode: false },
  colors: {
    brand: { charcoal: "#101110", white: "#F4F3EE", lime: "#C6F36B", graphite: "#242624", grey: "#92958F" },
  },
  fonts: { heading: "var(--font-serif), serif", body: "var(--font-sans), sans-serif", mono: "var(--font-mono), monospace" },
  styles: { global: { body: { bg: "brand.white", color: "brand.charcoal" } } },
});
