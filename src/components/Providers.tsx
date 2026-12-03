"use client";

import React from "react";
import { ToastProvider } from "./ToastProvider";
import { AuthProvider, ClientUser } from "./AuthProvider";

export function Providers({
  initialUser,
  children,
}: {
  initialUser: ClientUser | null;
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <AuthProvider initialUser={initialUser}>{children}</AuthProvider>
    </ToastProvider>
  );
}
