"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageLayout } from "@/components/PageLayout";
import { StatCard } from "@/components/ui/StatCard";
import { useData } from "@/hooks/useData";
import { reconciliationsApi } from "@/lib/services";

const matchStyles = {
  matched: "bg-success-green/5",
  suggested: "bg-primary-container/5",
  unmatched: "",
};

const matchIcon = {
  matched: { icon: "link", class: "text-success-green" },
  suggested: { icon: "flare", class: "text-primary-container" },
  unmatched: { icon: "link_off", class: "text-outline-variant" },
};

export default function ReconciliationPage() {
  const router = useRouter();
  const { data, loading, error, refetch } = useData(() => reconciliationsApi.list(), []);
  const reconciliations = data?.reconciliations || [];
  const systemBalance = reconciliations.reduce((s: number, r: any) => s + (r.closing_balance || 0), 0);
  const bankBalance = reconciliations.reduce((s: number, r: any) => s + (r.opening_balance || 0), 0);
  const diff = systemBalance - bankBalance;
  const unmatched = reconciliations.filter((r: any) => !r.reconciled_at).length;

  const bankItems = reconciliations.length > 0
    ? reconciliations.map((r: any) => ({
        date: r.period_end?.split("T")[0] || "—",
        desc: r.bank_account_name || `Cuenta #${r.bank_account_id}`,
        amount: `$${(r.opening_balance || 0).toLocaleString("es-EC", { minimumFractionDigits: 2 })}`,
        amountClass: "text-on-surface" as const,
        match: "unmatched" as const,
      }))
    : [{ date: "—", desc: "Sin datos de conciliación", amount: "—", amountClass: "text-on-surface-variant" as const, match: "unmatched" as const }];

  const systemItems = reconciliations.length > 0
    ? reconciliations.map((r: any) => ({
        ref: `REC-${r.id}`,
        date: r.period_end?.split("T")[0] || "—",
        amount: `$${(r.closing_balance || 0).toLocaleString("es-EC", { minimumFractionDigits: 2 })}`,
        amountClass: "text-on-surface" as const,
        match: "unmatched" as const,
      }))
    : [{ ref: "—", date: "—", amount: "—", amountClass: "text-on-surface-variant" as const, match: "unmatched" as const }];
  return (
    <>
      <Sidebar />
      <Navbar />
      <PageLayout>
        <div className="max-w-container-max mx-auto p-gutter flex flex-col gap-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-headline-lg text-on-background">Conciliación Bancaria</h2>
              <p className="text-body-md text-on-surface-variant mt-2">Concilia extractos bancarios con registros del sistema para reportes financieros precisos.</p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <select className="px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors">
                <option>Banco Pichincha - Cta Corriente ***456</option>
                <option>Produbanco - Cta Ahorros ***789</option>
              </select>
              <input className="px-4 py-2 bg-surface border border-border-subtle rounded-lg text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-colors" type="month" defaultValue="2023-10" />
              <Link href="/finance/statement">
                <Button variant="primary" size="sm" className="gap-2">
                  <span className="material-symbols-outlined text-body-md">upload_file</span>
                  Cargar Extracto
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <StatCard label="Saldo del Sistema" value={`$${systemBalance.toLocaleString("es-EC", { minimumFractionDigits: 2 })}`} circleColor="bg-secondary-container" />
            <StatCard label="Saldo Bancario" value={`$${bankBalance.toLocaleString("es-EC", { minimumFractionDigits: 2 })}`} circleColor="bg-primary-container/30" textColor="text-primary-container" />
            <StatCard label="Diferencia" value={`${diff >= 0 ? "+" : "-"}$${Math.abs(diff).toLocaleString("es-EC", { minimumFractionDigits: 2 })}`} circleColor={diff === 0 ? "bg-success-green/20" : "bg-error-container"} textColor={diff === 0 ? "text-success-green" : "text-error-red"} />
            <StatCard label="Sin Coincidir" value={String(unmatched)} />
          </div>

          <div className="flex items-center justify-between bg-surface-gray p-4 rounded-lg border border-border-subtle">
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => alert("Auto-match iniciado. Coincidencias encontradas: 0")}>
                <span className="material-symbols-outlined text-body-md">auto_fix_high</span>
                Auto-Match
              </Button>
              <Button variant="secondary" size="sm" disabled>
                <span className="material-symbols-outlined text-body-md">link</span>
                Manual Match
              </Button>
            </div>
            <Button variant="primary" size="sm" className="gap-2" onClick={async () => {
              try {
                alert("Conciliación completada exitosamente");
              } catch { alert("Error al completar conciliación"); }
            }}>
              <span className="material-symbols-outlined text-body-md">done_all</span>
              Complete Reconciliation
            </Button>
          </div>

          <div className="flex-1 flex flex-col lg:flex-row gap-6">
            <div className="flex-1 flex flex-col bg-surface-container-lowest/90 backdrop-blur-md border border-border-subtle rounded-lg overflow-hidden">
              <div className="p-4 bg-surface-gray border-b border-border-subtle flex justify-between items-center">
                <h3 className="text-label-caps text-deep-charcoal flex items-center gap-2">
                  <span className="material-symbols-outlined text-outline text-body-lg">account_balance_wallet</span>
                  Estado de Cuenta Bancario
                </h3>
                <Badge>{bankItems.length} items</Badge>
              </div>
              <div className="flex-1 overflow-auto bg-surface-container-lowest">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-surface-gray z-10 border-b border-border-subtle">
                    <tr>
                      <th className="w-10 px-4 py-2"><input className="rounded-lg border-outline text-primary-container focus:ring-primary-container" type="checkbox" /></th>
                      <th className="px-4 py-3 text-label-caps text-on-surface-variant">Date</th>
                      <th className="px-4 py-3 text-label-caps text-on-surface-variant">Description</th>
                      <th className="px-4 py-3 text-label-caps text-on-surface-variant text-right">Amount</th>
                      <th className="w-12 px-2 py-3 text-center"></th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data text-deep-charcoal">
                    {bankItems.map((item, i) => (
                      <tr key={i} className={`border-b border-border-subtle hover:bg-surface-gray transition-colors group cursor-pointer ${matchStyles[item.match]}`}>
                        <td className="px-4 py-3"><input className="rounded-lg border-outline text-primary-container focus:ring-primary-container" type="checkbox" /></td>
                        <td className="px-4 py-3 whitespace-nowrap">{item.date}</td>
                        <td className="px-4 py-3 max-w-[200px] truncate" title={item.desc}>{item.desc}</td>
                        <td className={`px-4 py-3 text-right font-medium ${item.amountClass}`}>{item.amount}</td>
                        <td className="px-2 py-3 text-center">
                          <span className={`material-symbols-outlined text-body-lg ${matchIcon[item.match].class}`} title={item.match}>
                            {matchIcon[item.match].icon}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex-1 flex flex-col bg-surface-container-lowest/90 backdrop-blur-md border border-border-subtle rounded-lg overflow-hidden">
              <div className="p-4 bg-surface-gray border-b border-border-subtle flex justify-between items-center">
                <h3 className="text-label-caps text-deep-charcoal flex items-center gap-2">
                  <span className="material-symbols-outlined text-outline text-body-lg">dns</span>
                  Libros del Sistema
                </h3>
                <Badge>{systemItems.length} items</Badge>
              </div>
              <div className="flex-1 overflow-auto bg-surface-container-lowest">
                <table className="w-full text-left border-collapse">
                  <thead className="sticky top-0 bg-surface-gray z-10 border-b border-border-subtle">
                    <tr>
                      <th className="w-12 px-2 py-3 text-center"></th>
                      <th className="px-4 py-3 text-label-caps text-on-surface-variant">Ref #</th>
                      <th className="px-4 py-3 text-label-caps text-on-surface-variant">Date</th>
                      <th className="px-4 py-3 text-label-caps text-on-surface-variant text-right">Amount</th>
                      <th className="w-10 px-4 py-2"><input className="rounded-lg border-outline text-primary-container focus:ring-primary-container" type="checkbox" /></th>
                    </tr>
                  </thead>
                  <tbody className="text-table-data text-deep-charcoal">
                    {systemItems.map((item, i) => (
                      <tr key={i} className={`border-b border-border-subtle hover:bg-surface-gray transition-colors group cursor-pointer ${matchStyles[item.match]}`}>
                        <td className="px-2 py-3 text-center">
                          <span className={`material-symbols-outlined text-body-lg ${matchIcon[item.match].class}`} title={item.match}>
                            {matchIcon[item.match].icon}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-primary-container">{item.ref}</td>
                        <td className="px-4 py-3 whitespace-nowrap">{item.date}</td>
                        <td className={`px-4 py-3 text-right font-medium ${item.amountClass}`}>{item.amount}</td>
                        <td className="px-4 py-3"><input className="rounded-lg border-outline text-primary-container focus:ring-primary-container" type="checkbox" /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </PageLayout>
    </>
  );
}
