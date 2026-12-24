import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Mona_Sans } from "next/font/google";
import type { CommandEntry } from "@/components/layout/command-menu";
import { Nav } from "@/components/layout/nav";
import { Footer } from "@/components/layout/footer";
import { ContactBubble } from "@/components/contact-bubble";
import { getProjects } from "@/lib/projects";
import { SITE } from "@/lib/site";
import { getPosts } from "@/lib/writing";
import { defaultOpenGraph, defaultTwitter } from "@/lib/metadata";
import "./globals.css";

const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: {
    default: SITE.name,
    template: `%s | ${SITE.mark}`,
  },
  description: SITE.description,
  metadataBase: new URL(SITE.url),
  keywords: [
    "Prince Agyei Tuffour",
    "AI systems",
    "machine learning",
    "RAG evaluation",
    "GPU memory profiling",
    "mathematics",
    "software engineering",
    "open source",
    "developer tools",
    "Python",
    "TypeScript",
    "PyTorch",
  ],
  authors: [{ name: SITE.name, url: SITE.url }],
  creator: SITE.name,
  openGraph: defaultOpenGraph,
  twitter: defaultTwitter,
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  alternates: {
    canonical: SITE.url,
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfcfb" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
};

/** Everything the search palette can open. */
const entries: CommandEntry[] = [
  ...getProjects().map((p) => ({
    id: `project-${p.slug}`,
    label: p.title,
    href: `/projects/${p.slug}`,
    group: "Projects" as const,
    keywords: [p.subtitle, ...p.stack],
  })),
  ...getPosts().map((p) => ({
    id: `post-${p.slug}`,
    label: p.title,
    href: `/writing/${p.slug}`,
    group: "Writing" as const,
  })),
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${mona.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");if(t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme:dark)").matches)){document.documentElement.classList.add("dark")}}catch(e){}})()`,
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Person",
              name: SITE.name,
              url: SITE.url,
              description: SITE.description,
              sameAs: [SITE.social.github, SITE.social.linkedin],
              knowsAbout: [
                "AI Systems",
                "Machine Learning",
                "Mathematics",
                "Software Engineering",
                "Python",
                "TypeScript",
                "PyTorch",
                "Open Source",
              ],
            }),
          }}
        />
        <a
          href="#main"
          className="fixed top-2 left-2 z-[70] -translate-y-20 rounded-md bg-signal px-5 py-3 font-medium text-on-signal focus:translate-y-0"
        >
          Skip to content
        </a>
        <Nav entries={entries} />
        <main id="main" tabIndex={-1} className="overflow-x-clip outline-none">
          {children}
        </main>
        <Footer />
        <ContactBubble />
      </body>
    </html>
  );
}
