"use client"

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ApolloProvider } from "@apollo/client";
import { client } from "@/lib/apollo-client";
import { Navbar } from "@/components/layout/navbar";
import { AuthProvider } from "@/components/auth/auth-provider";
import { ToastProvider } from "@/components/ui/toast-provider";
import { ErrorBoundary } from "@/components/error-boundary";

const inter = Inter({ subsets: ["latin"] });

 const metadata: Metadata = {
  title: "Restaurant Recommendation System",
  description: "Find and book the best restaurants near you",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ApolloProvider client={client}>
          <ErrorBoundary>
            <AuthProvider>
              <ToastProvider>
                <div className="min-h-screen bg-gray-50">
                  <Navbar />
                  <main className="flex-1">
                    {children}
                  </main>
                </div>
              </ToastProvider>
            </AuthProvider>
          </ErrorBoundary>
        </ApolloProvider>
      </body>
    </html>
  );
}
