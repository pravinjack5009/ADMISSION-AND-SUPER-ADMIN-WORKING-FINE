import "@/styles/globals.css";
import { Toaster } from 'react-hot-toast';
import type { AppProps } from "next/app";
import { ThemeProvider } from "@/context/ThemeContext";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <ThemeProvider>
      <Component {...pageProps} />
      <Toaster position="top-right" />
    </ThemeProvider>
  );
}
