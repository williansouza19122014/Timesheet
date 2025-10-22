import { useState } from "react";
import { Building2, Crown, Loader2 } from "lucide-react";
import Forbidden from "@/components/auth/Forbidden";
import { useAuth } from "@/hooks/useAuth";
import { usePermission } from "@/hooks/usePermission";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

const TenantSettings = () => {
  const { user, tenantId } = useAuth();
  const { toast } = useToast();
  const { isAllowed: canManageTenant, isMaster } = usePermission("tenant.manage");
  const [formState, setFormState] = useState({
    tenantName: user?.tenantId ? `Tenant ${user.tenantId.slice(0, 6)}` : "",
    plan: "FREE",
  });
  const [isSaving, setIsSaving] = useState(false);

  if (!canManageTenant && !isMaster) {
    return <Forbidden />;
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSaving(true);
    try {
      // TODO: Integrar com endpoint PATCH /api/tenant quando estiver disponivel
      await new Promise((resolve) => setTimeout(resolve, 900));
      toast({
        title: "Configuracoes atualizadas",
        description: "As informacoes serao sincronizadas com o backend quando estiver disponivel.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-10">
      <header className="space-y-4 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#7355F6]/20 to-[#A26CFF]/35 text-accent dark:from-[#4C43F6]/35 dark:to-[#6B67FF]/45">
          <Crown className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">Configuracoes do Tenant</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Gerencie informacoes sensiveis do workspace. Apenas o usuario Master tem acesso a estas opcoes.
          </p>
        </div>
      </header>

      <section className="rounded-3xl border border-slate-200/60 bg-white/95 p-6 shadow-xl shadow-slate-900/5 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-900/70 dark:shadow-black/30">
        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label htmlFor="tenant-name" className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Nome da empresa
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <Input
                id="tenant-name"
                value={formState.tenantName}
                onChange={(event) =>
                  setFormState((prev) => ({ ...prev, tenantName: event.target.value }))
                }
                className="bg-white/90 pl-10 dark:bg-slate-900/70"
                placeholder="Digite o nome oficial da empresa"
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Utilizado em relatorios, telas administrativas e na emissao de notificacoes internas.
            </p>
          </div>

          <div className="space-y-2">
            <label htmlFor="tenant-plan" className="text-sm font-medium text-slate-600 dark:text-slate-300">
              Plano atual
            </label>
            <Input
              id="tenant-plan"
              value={formState.plan}
              onChange={(event) => setFormState((prev) => ({ ...prev, plan: event.target.value }))}
              className="bg-white/90 dark:bg-slate-900/70"
              placeholder="FREE | PRO | ENTERPRISE"
            />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ajuste reservado ao time financeiro. A troca impacta limites de usuarios e recursos.
            </p>
          </div>

          <div className="grid gap-4 rounded-2xl border border-dashed border-slate-200/80 bg-slate-50/60 p-4 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300">
            <span className="font-semibold text-slate-700 dark:text-slate-200">Informacoes tecnicas</span>
            <dl className="grid gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-xs uppercase tracking-wide">Tenant ID</dt>
                <dd className="font-mono text-xs text-slate-700 dark:text-slate-200">{tenantId ?? "---"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide">Master</dt>
                <dd className="font-medium text-slate-700 dark:text-slate-200">{user?.email}</dd>
              </div>
            </dl>
          </div>

          <div className="flex items-center justify-end gap-3">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Salvar alteracoes"}
            </Button>
          </div>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200/60 bg-slate-50/70 p-6 text-sm text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
        <h2 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Proximos passos</h2>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            Integrar com os endpoints de gerenciamento de tenants (PUT /api/tenants/:id) para
            persistir alteracoes.
          </li>
          <li>
            Exibir historico de upgrades de plano com base no billing do tenant e enviar notificacoes
            automaticas.
          </li>
          <li>
            Permitir exportar dados de configuracao em formato JSON para auditoria.
          </li>
        </ul>
      </section>
    </div>
  );
};

export default TenantSettings;
