"use client";

import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import type { UserRole } from "@/lib/types";

interface HeaderProps {
  userRole: UserRole;
  onSwitchUser: () => void;
}

export default function Header({ userRole, onSwitchUser }: HeaderProps) {
  const capitalizedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  return (
    <header className="py-4 px-4 md:px-8 bg-card/80 backdrop-blur-sm border-b sticky top-0 z-10">
      <div className="flex items-center justify-between max-w-6xl mx-auto">
        <h1 className="text-2xl md:text-3xl font-headline font-bold text-primary">
          Echo Bloom
        </h1>
        <div className="flex items-center gap-4">
          <span className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
            <User className="w-4 h-4" />
            Viewing as:{" "}
            <span className="font-semibold text-foreground">
              {capitalizedRole}
            </span>
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={onSwitchUser}
            title="Switch User"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:ml-2">Switch User</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
