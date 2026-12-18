import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Crumb — good food, on its way",
  description: "Discover neighborhood restaurants and follow every order from kitchen to doorstep.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
