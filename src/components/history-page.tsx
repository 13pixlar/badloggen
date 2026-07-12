"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Coins, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { t } from "@/lib/i18n";
import { format } from "date-fns";
import { sv as svLocale } from "date-fns/locale";
import { api } from "@/lib/api/client";

export function HistoryPage() {
  const [logs, setLogs] = useState<Awaited<ReturnType<typeof api.logs.list>>>([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = () => {
    api.logs
      .list()
      .then(setLogs)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm(t("history.deleteConfirm"))) return;

    try {
      await api.logs.delete(id);
      toast.success(t("history.deleted"));
      loadLogs();
    } catch {
      toast.error(t("common.error"));
    }
  };

  if (loading) {
    return <p className="text-muted-foreground text-center py-12">{t("common.loading")}</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t("history.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("history.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("history.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              {t("history.empty")}
            </p>
          ) : (
            <ul className="space-y-4">
              {logs.map((log) => (
                <li
                  key={log.id}
                  id={`log-${log.id}`}
                  className="rounded-lg border p-4 scroll-mt-24"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <p className="font-medium">{log.choreName}</p>
                      <p className="text-sm text-muted-foreground">
                        {t("history.person")}: {log.personName}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(log.completedAt), "d MMMM yyyy HH:mm", {
                          locale: svLocale,
                        })}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-start gap-2">
                      <Badge className="gap-1">
                        <Coins className="h-3 w-3" />
                        +{log.uscados}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(log.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sr-only">{t("history.delete")}</span>
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
