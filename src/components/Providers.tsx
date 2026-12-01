"use client";

import React from "react";
import { ToastProvider } from "./ToastProvider";
import { AuthProvider, ClientUser } from "./AuthProvider";
import { CartProvider } from "./CartProvider";

export function Providers({
  initialUser,
  children,
}: {
  initialUser: ClientUser | null;
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <AuthProvider initialUser={initialUser}>
        <CartProvider>{children}</CartProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
