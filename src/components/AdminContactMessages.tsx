import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export function AdminContactMessages() {
  const q = useQuery({ queryKey: ["contact-messages"], queryFn: async () => {
    const { data, error } = await supabase.from("contact_messages").select("*").order("created_at", { ascending: false });
    if (error) throw error; return data;
  } });
  const toggle = async (id: string, handled: boolean) => { await supabase.from("contact_messages").update({ handled: !handled }).eq("id", id); q.refetch(); };
  return <section className="mt-14 border-t border-border pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-3xl">Messages des visiteurs</h2><Button variant="ghost" onClick={() => q.refetch()}>Actualiser</Button></div>
    {q.isError && <p role="alert" className="py-4 text-destructive">Impossible de charger les messages.</p>}
    {q.data?.length === 0 && <p className="py-4 text-muted-foreground">Aucun message.</p>}
    <div className="mt-5 space-y-3">{q.data?.map((m) => <details key={m.id} className="rounded-sm border border-border bg-card p-5">
      <summary className="cursor-pointer break-words"><span className="font-medium">{m.subject}</span><span className="mt-1 block text-sm text-muted-foreground">{m.full_name} · {new Date(m.created_at).toLocaleString("fr-FR")} · {m.handled ? "Traité" : "À traiter"}</span></summary>
      <p className="mt-4 whitespace-pre-wrap break-words text-sm">{m.message}</p>
      <div className="mt-4 flex flex-wrap gap-3"><Button asChild variant="outline"><a href={`mailto:${m.email}?subject=${encodeURIComponent("Re : " + m.subject)}`}>Répondre à {m.email}</a></Button><Button variant="ghost" onClick={() => toggle(m.id, m.handled)}>{m.handled ? "Marquer à traiter" : "Marquer traité"}</Button></div>
    </details>)}</div>
  </section>;
}
