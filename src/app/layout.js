import { DM_Sans, Newsreader } from "next/font/google";
import { ToastProvider } from "@/context/toast-context";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "Ration | Shelter Feeding Operations",
    template: "%s | Ration",
  },
  description:
    "Manage shelter animals, enclosures, meal recipes, and daily feeding work.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${newsreader.variable}`}>
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
