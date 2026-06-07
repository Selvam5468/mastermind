import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: "MU-FI // Muscle Fitness Studio - Premium Luxury Fitness",
  description: "Enter the elite realm of Muscle Fitness Studio. Cinematic 3D luxury training portal. Ignite your ultimate physical potential.",
  keywords: ["Fitness", "Bodybuilding", "Premium Gym", "Luxury Fitness", "Muscle Fitness Studio", "MU-FI"],
  authors: [{ name: "MU-FI Development Team" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${outfit.variable} antialiased font-sans overflow-x-hidden`}
      >
        {children}
      </body>
    </html>
  );
}
