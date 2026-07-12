"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Medal, Trophy, Coins, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { format } from "date-fns";
import { sv as svLocale } from "date-fns/locale";
import { api } from "@/lib/api/client";

const medalColors = ["text-yellow-500", "text-gray-400", "text-amber-700"];

export function HomePage() {
  const [leaderboard, setLeaderboard] = useState<Awaited<ReturnType<typeof api.leaderboard.get>>>([]);
  const [recentLogs, setRecentLogs] = useState<Awaited<ReturnType<typeof api.logs.list>>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.leaderboard.get(), api.logs.list()])
      .then(([lb, logs]) => {
        setLeaderboard(lb);
        setRecentLogs(logs.slice(0, 5));
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <p className="text-muted-foreground text-center py-12">{t("common.loading")}</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("home.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("home.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-primary" />
            {t("home.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {leaderboard.length === 0 || leaderboard.every((e) => e.totalUscados === 0) ? (
            <p className="text-muted-foreground text-sm">{t("home.emptyLeaderboard")}</p>
          ) : (
            <ol className="space-y-3">
              {leaderboard
                .filter((e) => e.totalUscados > 0)
                .map((entry, index) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between rounded-lg border p-4"
                  >
                    <div className="flex items-center gap-3">
                      {index < 3 ? (
                        <Medal className={`h-6 w-6 ${medalColors[index]}`} />
                      ) : (
                        <span className="w-6 text-center font-bold text-muted-foreground">
                          {index + 1}
                        </span>
                      )}
                      <span className="font-medium">{entry.name}</span>
                    </div>
                    <Badge variant="secondary" className="gap-1">
                      <Coins className="h-3 w-3" />
                      {t("home.uscadosCount", { count: entry.totalUscados })}
                    </Badge>
                  </li>
                ))}
            </ol>
          )}
        </CardContent>
      </Card>

      <Button asChild size="lg" className="w-full">
        <Link href="/logga">
          <Sparkles className="h-5 w-5" />
          {t("home.logChore")}
        </Link>
      </Button>

      <div>
        <h2 className="text-2xl font-semibold tracking-tight">{t("home.recentLogs")}</h2>
        {recentLogs.length === 0 ? (
          <p className="text-muted-foreground text-sm mt-3">{t("home.noLogs")}</p>
        ) : (
          <ul className="space-y-3 mt-4">
            {recentLogs.map((log) => (
              <li key={log.id}>
                <Link
                  href={`/historik#log-${log.id}`}
                  className="block rounded-lg border p-4 transition-colors hover:bg-muted/50"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="font-medium">{log.choreName}</p>
                      <p className="text-sm text-muted-foreground">{log.personName}</p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(log.completedAt), "d MMMM yyyy HH:mm", {
                          locale: svLocale,
                        })}
                      </p>
                    </div>
                    <Badge className="gap-1 shrink-0">
                      <Coins className="h-3 w-3" />
                      +{log.uscados}
                    </Badge>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
