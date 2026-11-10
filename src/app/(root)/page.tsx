import type { Metadata } from "next";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: site.name,
  alternates: { canonical: `${site.url}/en/` },
  robots: { index: false, follow: true },
};

// Static hosting has no server redirect; English is the default, PT is one tap away in the HUD.
const toEnglish = `location.replace("/en/");`;

export default function RootRedirect() {
  return (
    <>
      <meta httpEquiv="refresh" content="0; url=/en/" />
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: static redirect script */}
      <script dangerouslySetInnerHTML={{ __html: toEnglish }} />
      <p style={{ padding: "1rem", fontSize: "12px" }}>
        <a href="/en/">English</a> · <a href="/pt/">Português</a>
      </p>
    </>
  );
}
