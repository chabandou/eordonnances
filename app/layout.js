import { Inter } from "next/font/google";
import "./globals.css";

import AppShell from "./ui/AppShell";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_TITLE,
  SITE_NAME,
  SITE_URL,
  sharedOpenGraph,
} from "./libs/seo";

const inter = Inter({ subsets: ["latin"] });

// Runs before first paint so the correct theme class is on <html> (no flash).
// ThemeContext reads this class as its source of truth.
const themeInitScript = `
  (function () {
    try {
      var savedTheme = localStorage.getItem("theme");
      var theme = savedTheme === "light" || savedTheme === "dark"
        ? savedTheme
        : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      var root = document.documentElement;
      root.classList.remove("light", "dark");
      root.classList.add(theme);
      root.style.colorScheme = theme;
    } catch (error) {
      document.documentElement.classList.remove("dark");
      document.documentElement.classList.add("light");
      document.documentElement.style.colorScheme = "light";
    }
  })();
`;

// Site-wide defaults only: anything page-specific (canonical, og:url...) is set by each page,
// otherwise every page would inherit the homepage's values.
export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "ordonnances médicales",
    "prescriptions médicales",
    "guide médical",
    "traitements médicaux",
    "médecine",
    "médicaments",
    "cardiologie",
    "dermatologie",
    "gastro-entérologie",
    "neurologie",
    "pneumologie",
    "gynécologie",
    "ORL",
    "urologie",
    "urgences médicales",
    "étudiants en médecine",
    "formation médicale",
  ],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    ...sharedOpenGraph,
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
  },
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
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION,
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f3f4f6" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

// `detail` is a parallel route slot (app/@detail): opening a disease from the list renders
// @detail/(.)diseases/[id] over the list, which stays mounted (scroll, loaded items).
// A direct visit to /diseases/[id] renders the standalone page instead.
export default function RootLayout({ children, detail }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className={inter.className}>
        <AppShell detail={detail}>{children}</AppShell>
      </body>
    </html>
  );
}
