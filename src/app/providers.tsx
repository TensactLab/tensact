"use client";

import { ChakraProvider } from "@chakra-ui/react";
import { theme } from "@/theme";

/* resetCSS is off so the site's own stylesheet (globals.css) controls typography. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ChakraProvider theme={theme} resetCSS={false}>
      {children}
    </ChakraProvider>
  );
}
