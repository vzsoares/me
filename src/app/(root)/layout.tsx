import type { ReactNode } from "react";

export default function RootRedirectLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        style={{ background: "#0b0b0c", color: "#eceae4", fontFamily: "ui-monospace, monospace" }}
      >
        {children}
      </body>
    </html>
  );
}
