import Script from "next/script";
import { getAdsenseClient } from "@/lib/site";

export default function Analytics() {
  const measurementId = process.env.NEXT_PUBLIC_GA_ID?.trim();
  const adsenseClient = getAdsenseClient();

  const gaSetup = measurementId
    ? `
      window.dataLayer = window.dataLayer || [];
      function gtag(){window.dataLayer.push(arguments);}
      window.gtag = gtag;
      gtag('js', new Date());
      gtag('config', ${JSON.stringify(measurementId)}, { anonymize_ip: true });
    `
    : "";

  return (
    <>
      {measurementId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`}
            strategy="afterInteractive"
          />
          <Script id="quickcard-analytics" strategy="afterInteractive">
            {gaSetup}
          </Script>
        </>
      ) : null}

      {adsenseClient ? (
        <Script
          id="quickcard-adsense"
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseClient)}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      ) : null}
    </>
  );
}
