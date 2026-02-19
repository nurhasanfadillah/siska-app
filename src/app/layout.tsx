import type { Metadata, Viewport } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
    title: "SISKA - Smart Intelligent System Keuangan Asisten",
    description: "Futuristic Business Financial Management Platform",
    applicationName: "SISKA",
    appleWebApp: {
        capable: true,
        statusBarStyle: "default",
        title: "SISKA",
    },
    formatDetection: {
        telephone: false,
    },
};

export const viewport: Viewport = {
    themeColor: "#0a0a0c",
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
};

import { GlobalUIProvider } from "@/components/ui/GlobalUIProvider";

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
                <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
            </head>
            <body style={{ fontFamily: "'Outfit', sans-serif" }}>
                {children}
                <GlobalUIProvider />
            </body>
        </html>
    );
}
