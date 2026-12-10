import { QuartzConfig } from "./quartz/cfg"
import * as Plugin from "./quartz/plugins"

/**
 * Purpe · Red2Blue Learning — Quartz 4 (Tinta & Cobre Mate)
 * Producción: https://purpesec.github.io/red2blue-learning/
 */
const config: QuartzConfig = {
  configuration: {
    pageTitle: "Purpe",
    pageTitleSuffix: "",
    enableSPA: true,
    enablePopovers: true,
    analytics: null,
    locale: "es-ES",
    baseUrl: "purpesec.github.io/red2blue-learning",
    ignorePatterns: ["private", "templates", ".obsidian"],
    defaultDateType: "created",
    theme: {
      fontOrigin: "googleFonts",
      cdnCaching: true,
      typography: {
        header: "Inter",
        body: "Inter",
        code: "IBM Plex Mono",
      },
      colors: {
        lightMode: {
          light: "#f8f8f8",
          lightgray: "#e4e4e7",
          gray: "#8f8f98",
          darkgray: "#2b2b2f",
          dark: "#18181b",
          secondary: "#8c5638",
          tertiary: "#5b5b66",
          highlight: "rgba(140, 86, 56, 0.08)",
          textHighlight: "#e7d3c4aa",
        },
        darkMode: {
          light: "#111113",
          lightgray: "#242428",
          gray: "#7a7a85",
          darkgray: "#d4d4d8",
          dark: "#f4f4f5",
          secondary: "#c48b69",
          tertiary: "#9a9aa3",
          highlight: "rgba(196, 139, 105, 0.11)",
          textHighlight: "#8c563844",
        },
      },
    },
  },
  plugins: {
    transformers: [
      Plugin.FrontMatter(),
      Plugin.CreatedModifiedDate({
        priority: ["frontmatter", "filesystem"],
      }),
      Plugin.SyntaxHighlighting({
        theme: {
          light: "github-light",
          dark: "github-dark",
        },
        keepBackground: false,
      }),
      Plugin.ObsidianFlavoredMarkdown({ enableInHtmlEmbed: false }),
      Plugin.GitHubFlavoredMarkdown(),
      Plugin.TableOfContents(),
      Plugin.CrawlLinks({ markdownLinkResolution: "shortest" }),
      Plugin.Description(),
      Plugin.Latex({ renderEngine: "katex" }),
    ],
    filters: [Plugin.RemoveDrafts()],
    emitters: [
      Plugin.AliasRedirects(),
      Plugin.ComponentResources(),
      Plugin.ContentPage(),
      Plugin.FolderPage(),
      Plugin.TagPage(),
      Plugin.ContentIndex({
        enableSiteMap: true,
        enableRSS: true,
      }),
      Plugin.Assets(),
      Plugin.Static(),
      Plugin.Favicon(),
      Plugin.NotFoundPage(),
    ],
  },
}

export default config
