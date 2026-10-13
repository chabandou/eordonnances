// /print is a client page, so its metadata lives in this server layout
export const metadata = {
  title: "Imprimer une ordonnance",
  // Utility page for printing a prescription: not useful as a search result
  robots: { index: false, follow: false },
};

export default function PrintLayout({ children }) {
  return children;
}
