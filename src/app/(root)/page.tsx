import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: site.name,
  alternates: { canonical: `${site.url}/en/` },
  robots: { index: false, follow: true },
};

// Static hosting has no server redirect: pick the visitor's language, fall back to English.
const pick = `(function(){var l=(navigator.languages||[navigator.language||""]).join(",").toLowerCase();location.replace(/(^|,)pt/.test(l)?"/pt/":"/en/")})();`;

export default function RootRedirect() {
  return (
    <>
      <meta httpEquiv="refresh" content="2; url=/en/" />
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static redirect script */}
      <script dangerouslySetInnerHTML={{ __html: pick }} />
      <p style={{ padding: "1rem", fontSize: "12px" }}>
        <a href="/en/">English</a> · <a href="/pt/">Português</a>
      </p>
    </>
  );
}
