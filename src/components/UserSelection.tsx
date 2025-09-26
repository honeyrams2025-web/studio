"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Heart, Users } from "lucide-react";
import type { UserRole } from "@/lib/types";

interface UserSelectionProps {
  onSelect: (role: UserRole) => void;
}

export default function UserSelection({ onSelect }: UserSelectionProps) {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background p-4">
      <Card className="w-full max-w-md mx-auto shadow-2xl animate-in fade-in-50 zoom-in-95 duration-500">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary/20 text-primary p-3 rounded-full w-fit mb-4">
            <Heart className="w-8 h-8" />
          </div>
          <CardTitle className="text-4xl font-headline">
            Welcome to Echo Bloom
          </CardTitle>
          <CardDescription className="text-base pt-2">
            A space for mothers and daughters to connect and understand each
            other better.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 pt-4">
          <p className="text-center text-muted-foreground">
            Who are you joining as today?
          </p>
          <Button
            size="lg"
            className="w-full h-16 text-lg"
            onClick={() => onSelect("mother")}
          >
            I'm the Mother
          </Button>
          <Button
            size="lg"
            variant="secondary"
            className="w-full h-16 text-lg"
            onClick={() => onSelect("daughter")}
          >
            I'm the Daughter
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
