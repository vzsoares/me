import { color } from "./tokens";

export const mermaidConfig = {
  startOnLoad: false,
  securityLevel: "strict",
  theme: "base",
  fontFamily: '"Geist Mono", ui-monospace, monospace',
  themeCSS: "* { filter: none !important; }",
  flowchart: {
    htmlLabels: false,
    curve: "basis",
    padding: 14,
    nodeSpacing: 40,
    rankSpacing: 48,
    wrappingWidth: 240,
  },
  sequence: { mirrorActors: false, actorMargin: 40, messageMargin: 32 },
  themeVariables: {
    darkMode: true,
    background: color.ink,
    fontFamily: '"Geist Mono", ui-monospace, monospace',
    fontSize: "13px",
    primaryColor: color.inkRaised,
    primaryTextColor: color.fg,
    primaryBorderColor: color.lineStrong,
    secondaryColor: color.inkRaised,
    tertiaryColor: color.ink,
    lineColor: color.fgSubtle,
    textColor: color.fg,
    clusterBkg: color.ink,
    clusterBorder: color.line,
    edgeLabelBackground: color.ink,
    actorBkg: color.inkRaised,
    actorBorder: color.lineStrong,
    actorTextColor: color.fg,
    actorLineColor: color.line,
    signalColor: color.fgMuted,
    signalTextColor: color.fg,
    labelBoxBkgColor: color.inkRaised,
    labelBoxBorderColor: color.accent,
    labelTextColor: color.accent,
    loopTextColor: color.fgMuted,
    noteBkgColor: color.inkRaised,
    noteTextColor: color.fg,
    noteBorderColor: color.line,
    sequenceNumberColor: color.ink,
    activationBkgColor: color.accent,
  },
};

export function diagramHashComment(hash: string): string {
  return `<!-- source-sha256:${hash} -->`;
}

export const DIAGRAM_HASH_PATTERN = /^<!-- source-sha256:([0-9a-f]{16}) -->/;
