 
import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "XHARP | Investment Platform",
  description: "XHARP Independent Investment Platform",
  manifest: "/manifest.json",
  applicationName: "XHARP",
  appleWebApp: {
    capable: true,
    title: "XHARP",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: "/xharp-icon-192.png",
    apple: "/xharp-icon-192.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        {children}

        <Script id="xharp-service-worker" strategy="afterInteractive">
          {`
            if ("serviceWorker" in navigator) {
              window.addEventListener("load", function () {
                navigator.serviceWorker.register("/sw.js")
                  .then(function (registration) {
                    console.log("XHARP service worker registered:", registration.scope);
                  })
                  .catch(function (error) {
                    console.error("XHARP service worker registration failed:", error);
                  });
              });
            }
          `}
        </Script>
      </body>
    </html>
  );
}
