"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Coins, ListChecks, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { t } from "@/lib/i18n";
import { api } from "@/lib/api/client";

export function ChoresPage() {
  const [chores, setChores] = useState<Awaited<ReturnType<typeof api.chores.list>>>([]);
  const [name, setName] = useState("");
  const [uscados, setUscados] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editUscados, setEditUscados] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadChores = () => {
    api.chores
      .list()
      .then(setChores)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadChores();
  }, []);

  const parseUscados = (value: string) => {
    const n = parseInt(value, 10);
    return Number.isFinite(n) && n >= 1 ? n : null;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseUscados(uscados);
    if (!name.trim() || amount === null) {
      toast.error(t("chores.invalidUscados"));
      return;
    }

    setSubmitting(true);
    try {
      await api.chores.create(name.trim(), amount);
      setName("");
      setUscados("");
      toast.success(t("chores.added"));
      loadChores();
    } catch {
      toast.error(t("common.error"));
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (chore: Awaited<ReturnType<typeof api.chores.list>>[number]) => {
    setEditingId(chore.id);
    setEditName(chore.name);
    setEditUscados(String(chore.uscados));
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditUscados("");
  };

  const handleUpdate = async (id: number) => {
    const amount = parseUscados(editUscados);
    if (!editName.trim() || amount === null) {
      toast.error(t("chores.invalidUscados"));
      return;
    }

    try {
      await api.chores.update(id, editName.trim(), amount);
      toast.success(t("chores.updated"));
      cancelEdit();
      loadChores();
    } catch {
      toast.error(t("common.error"));
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.chores.delete(id);
      toast.success(t("chores.deleted"));
      if (editingId === id) cancelEdit();
      loadChores();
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
        <h1 className="text-3xl font-bold tracking-tight">{t("chores.title")}</h1>
        <p className="text-muted-foreground mt-1">{t("chores.subtitle")}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            {t("chores.add")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAdd} className="space-y-3">
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("chores.namePlaceholder")}
            />
            <Input
              type="number"
              min={1}
              value={uscados}
              onChange={(e) => setUscados(e.target.value)}
              placeholder={t("chores.uscadosPlaceholder")}
            />
            <Button type="submit" disabled={submitting || !name.trim() || !uscados}>
              <Plus className="h-4 w-4" />
              {t("chores.add")}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ListChecks className="h-5 w-5" />
            {t("chores.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {chores.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">
              {t("chores.empty")}
            </p>
          ) : (
            <ul className="divide-y">
              {chores.map((chore) => (
                <li key={chore.id} className="py-4 first:pt-0 last:pb-0">
                  {editingId === chore.id ? (
                    <div className="space-y-3">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        placeholder={t("chores.namePlaceholder")}
                      />
                      <Input
                        type="number"
                        min={1}
                        value={editUscados}
                        onChange={(e) => setEditUscados(e.target.value)}
                        placeholder={t("chores.uscadosPlaceholder")}
                      />
                      <div className="flex gap-2">
                        <Button onClick={() => handleUpdate(chore.id)}>
                          {t("chores.save")}
                        </Button>
                        <Button variant="outline" onClick={cancelEdit}>
                          {t("chores.cancel")}
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium truncate">{chore.name}</p>
                        <Badge variant="secondary" className="mt-1 gap-1">
                          <Coins className="h-3 w-3" />
                          {t("chores.uscados", { count: chore.uscados })}
                        </Badge>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <Button variant="ghost" size="sm" onClick={() => startEdit(chore)}>
                          <Pencil className="h-4 w-4" />
                          <span className="sr-only">{t("chores.edit")}</span>
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(chore.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">{t("chores.delete")}</span>
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
