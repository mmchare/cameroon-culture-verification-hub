import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { RefreshCw, Mail, Check } from "lucide-react";
import { matchesMessageSearch } from "@/lib/request-tracking";

export function AdminContactMessages() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("waiting");
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const q = useQuery({ queryKey: ["contact-messages"], queryFn: async () => {
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const toggle = async (id: string, handled: boolean) => {
    if (busyId) return;
    setBusyId(id); setError("");
    try {
      const { data, error: updateError } = await supabase.from("contact_messages").update({ handled: !handled }).eq("id", id).select("id");
      if (updateError || !data?.length) throw new Error("update failed");
      await q.refetch();
    } catch { setError("Le changement n’a pas été enregistré. Réessayez."); }
    finally { setBusyId(""); }
  };
  const messages = q.data ?? [];
  const visible = messages.filter((m) => (filter === "all" || (filter === "handled" ? m.handled : !m.handled)) && matchesMessageSearch(search, [m.full_name, m.email, m.subject, m.message]));
  return <section className="mt-14 border-t border-border pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl">Messages des visiteurs</h2><Button variant="ghost" disabled={q.isFetching} onClick={() => q.refetch()}><RefreshCw />Actualiser</Button></div>
    <p className="mt-4 text-sm text-muted-foreground">{messages.filter((m) => !m.handled).length} à traiter · {messages.filter((m) => m.handled).length} traité(s)</p>
    <div className="mt-5 flex flex-wrap gap-3"><Input aria-label="Rechercher un message visiteur" placeholder="Nom, e-mail, sujet…" value={search} onChange={(e) => setSearch(e.target.value)} className="min-w-0 flex-1 basis-64 bg-card" /><select aria-label="Filtrer les messages visiteurs" value={filter} onChange={(e) => setFilter(e.target.value)} className="h-9 max-w-full rounded-md border border-input bg-card px-3 text-sm"><option value="waiting">À traiter</option><option value="handled">Traités</option><option value="all">Tous les messages</option></select></div>
    {q.isPending && <p className="py-4 text-muted-foreground">Chargement des messages…</p>}
    {error && <p role="alert" className="py-4 text-destructive">{error}</p>}
    {q.isError && <p role="alert" className="py-4 text-destructive">Impossible de charger les messages.</p>}
    {q.data?.length === 0 && <p className="py-4 text-muted-foreground">Aucun message.</p>}
    {!q.isPending && !q.isError && messages.length > 0 && !visible.length && <p className="py-4 text-muted-foreground">Aucun message ne correspond à cette sélection.</p>}
    <div className="mt-5 space-y-3">{visible.map((m) => <details key={m.id} className="rounded-sm border border-border bg-card p-5">
      <summary className="cursor-pointer break-words"><span className="font-medium">{m.subject}</span><span className="mt-1 block text-sm text-muted-foreground">{m.full_name} · {new Date(m.created_at).toLocaleString("fr-FR")} · {m.handled ? "Traité" : "À traiter"}</span></summary>
      <p className="mt-4 whitespace-pre-wrap break-words text-sm">{m.message}</p>
      <p className="mt-3 break-all text-sm text-muted-foreground">{m.email}</p><div className="mt-4 flex flex-wrap gap-3"><Button asChild variant="outline"><a href={`mailto:${m.email}?subject=${encodeURIComponent("Re : " + m.subject)}`}><Mail />Répondre par ma messagerie</a></Button><Button variant="ghost" disabled={!!busyId} onClick={() => toggle(m.id, m.handled)}><Check />{busyId === m.id ? "Enregistrement…" : m.handled ? "Marquer à traiter" : "Marquer traité"}</Button></div>
    </details>)}</div>
  </section>;
}
