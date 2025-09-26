"use client";

import { useUser } from "@/hooks/useUser";
import UserSelection from "@/components/UserSelection";
import Header from "@/components/Header";
import StatusCheckin from "@/components/StatusCheckin";
import MessageBoard from "@/components/MessageBoard";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const [user, setUser, clearUser] = useUser();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return (
      <div className="bg-background min-h-screen p-4 md:p-8">
        <header className="py-4 px-4 md:px-8 bg-card border-b sticky top-0 z-10 rounded-lg mb-8">
          <div className="flex items-center justify-between max-w-5xl mx-auto">
            <Skeleton className="h-8 w-40" />
            <Skeleton className="h-8 w-24" />
          </div>
        </header>
        <main className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Skeleton className="lg:col-span-1 h-96 rounded-lg" />
          <Skeleton className="lg:col-span-2 h-[60vh] rounded-lg" />
        </main>
      </div>
    );
  }

  if (!user) {
    return <UserSelection onSelect={setUser} />;
  }

  return (
    <div className="bg-background min-h-screen">
      <Header userRole={user} onSwitchUser={clearUser} />
      <main className="p-4 md:p-8 max-w-6xl mx-auto grid grid-cols-1 xl:grid-cols-3 gap-8 items-start">
        <div className="xl:col-span-1">
          <StatusCheckin userRole={user} />
        </div>
        <div className="xl:col-span-2">
          <MessageBoard userRole={user} />
        </div>
      </main>
    </div>
  );
}
