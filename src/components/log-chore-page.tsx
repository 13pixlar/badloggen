"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Coins, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";

export function LogChorePage() {
  const [persons, setPersons] = useState<Awaited<ReturnType<typeof api.persons.list>>>([]);
  const [chores, setChores] = useState<Awaited<ReturnType<typeof api.chores.list>>>([]);
  const [personId, setPersonId] = useState<number | null>(null);
  const [choreId, setChoreId] = useState<number | null>(null);
  const [completedAt, setCompletedAt] = useState(() => {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([api.persons.list(), api.chores.list()])
      .then(([p, c]) => {
        setPersons(p);
        setChores(c);
      })
      .finally(() => setLoading(false));
  }, []);

  const selectedChore = chores.find((c) => c.id === choreId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personId || !choreId || !completedAt) return;

    setSubmitting(true);
    try {
      await api.logs.create({
        personId,
        choreId,
        completedAt: new Date(completedAt).toISOString(),
      });
      toast.success(t("log.success"));
      setChoreId(null);
    } catch {
      toast.error(t("log.error"));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <p className="text-muted-foreground text-center py-12">{t("common.loading")}</p>;
  }

  if (persons.length === 0) {
    return (
      <div className="space-y-4 text-center py-12">
        <p className="text-muted-foreground">{t("log.noPersons")}</p>
        <Button asChild>
          <Link href="/personer">{t("log.goToPersons")}</Link>
        </Button>
      </div>
    );
  }

  if (chores.length === 0) {
    return (
      <div className="space-y-4 text-center py-12">
        <p className="text-muted-foreground">{t("log.noChores")}</p>
        <Button asChild>
          <Link href="/sysslor">{t("log.goToChores")}</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("log.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("log.subtitle")}</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("log.selectPerson")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {persons.map((person) => (
                <button
                  key={person.id}
                  type="button"
                  onClick={() => setPersonId(person.id)}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                    personId === person.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "hover:bg-muted"
                  )}
                >
                  {person.name}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("log.selectChore")}</CardTitle>
            {selectedChore && (
              <CardDescription className="flex items-center gap-1">
                <Coins className="h-4 w-4" />
                {t("log.earned", { count: selectedChore.uscados })}
              </CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {chores.map((chore) => (
                <li key={chore.id}>
                  <button
                    type="button"
                    onClick={() => setChoreId(chore.id)}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg border p-4 text-left transition-colors",
                      choreId === chore.id
                        ? "border-primary bg-primary/5"
                        : "hover:bg-muted/50"
                    )}
                  >
                    <span className="font-medium">{chore.name}</span>
                    <Badge variant={choreId === chore.id ? "default" : "secondary"}>
                      {t("chores.uscados", { count: chore.uscados })}
                    </Badge>
                  </button>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("log.date")}</CardTitle>
          </CardHeader>
          <CardContent>
            <Label htmlFor="completedAt" className="sr-only">
              {t("log.date")}
            </Label>
            <input
              id="completedAt"
              type="datetime-local"
              value={completedAt}
              onChange={(e) => setCompletedAt(e.target.value)}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              required
            />
          </CardContent>
        </Card>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={submitting || !personId || !choreId}
        >
          <Sparkles className="h-5 w-5" />
          {t("log.submit")}
        </Button>
      </form>
    </div>
  );
}
