"use client";

import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  limit,
} from "firebase/firestore";
import type { UserRole, Status } from "@/lib/types";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Feather } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

interface StatusCheckinProps {
  userRole: UserRole;
}

export default function StatusCheckin({ userRole }: StatusCheckinProps) {
  const [newStatus, setNewStatus] = useState("");
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(
      collection(db, "statuses"),
      orderBy("createdAt", "desc"),
      limit(5)
    );
    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const statusesData: Status[] = [];
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.createdAt) {
            statusesData.push({
              id: doc.id,
              text: data.text,
              role: data.role,
              createdAt: data.createdAt,
            });
          }
        });
        setStatuses(statusesData);
        setLoading(false);
      },
      (error) => {
        console.error("Error fetching statuses:", error);
        toast({
          variant: "destructive",
          title: "Connection Error",
          description: "Could not load status updates.",
        });
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStatus.trim()) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, "statuses"), {
        role: userRole,
        text: newStatus,
        createdAt: serverTimestamp(),
      });
      setNewStatus("");
    } catch (error) {
      console.error("Error adding status: ", error);
      toast({
        variant: "destructive",
        title: "Post Error",
        description: "Could not post your status update.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const capitalizedRole = userRole.charAt(0).toUpperCase() + userRole.slice(1);

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline">
          <Feather className="w-6 h-6 text-primary" />
          Empathy Check-in
        </CardTitle>
        <CardDescription>
          Share a brief, anonymous update on your current state.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="flex items-center gap-2 mb-6">
          <Input
            value={newStatus}
            onChange={(e) => setNewStatus(e.target.value)}
            placeholder={`How are you, ${capitalizedRole}?`}
            aria-label="New status update"
            maxLength={50}
            className="text-base"
          />
          <Button
            type="submit"
            disabled={isSubmitting || !newStatus.trim()}
            size="icon"
            aria-label="Post status"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
        <div className="space-y-4">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full rounded-lg" />
            ))
          ) : statuses.length > 0 ? (
            statuses.map((status) => (
              <div
                key={status.id}
                className="p-4 rounded-xl bg-secondary border border-secondary-foreground/10"
              >
                <p className="font-semibold text-secondary-foreground text-lg">
                  "{status.text}"
                </p>
                <p className="text-sm text-muted-foreground mt-2 text-right">
                  - {status.role === "mother" ? "Mom" : "Daughter"},{" "}
                  {status.createdAt
                    ? formatDistanceToNow(status.createdAt.toDate(), {
                        addSuffix: true,
                      })
                    : "just now"}
                </p>
              </div>
            ))
          ) : (
            <p className="text-center text-muted-foreground py-8">
              No check-ins yet. Be the first to share!
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
