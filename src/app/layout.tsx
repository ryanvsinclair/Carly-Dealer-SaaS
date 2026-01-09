import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { DealerProvider } from "@/lib/auth/dealer-context";

export const metadata: Metadata = {
  title: "Carly Dealer",
  description: "Modern dealership management platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <DealerProvider>{children}</DealerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
