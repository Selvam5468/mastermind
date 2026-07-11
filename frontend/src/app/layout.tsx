import type { Metadata } from "next";
import { Montserrat } from "next/font/google";
import "./globals.css";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "MASTER MIND // Fitness Studio - Premium Luxury Fitness",
  description: "Enter the elite realm of Fitness Studio. Cinematic 3D luxury training portal. Ignite your ultimate physical potential.",
  keywords: ["Fitness", "Bodybuilding", "Premium Gym", "Luxury Fitness", "Fitness Studio", "MASTER MIND"],
  authors: [{ name: "MASTER MIND Development Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${montserrat.variable} antialiased font-sans overflow-x-hidden bg-[#1f2229] text-white`}
      >
        {children}
      </body>
    </html>
  );
}
