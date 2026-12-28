import Link from 'next/link';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

const inr = (value: number) => '₹' + Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const hour = (n: number) => String(n).padStart(2, '0') + ':00';

export default async function ScenarioPage({ params }: { params: { id: string } }) {
  let scenario: any = null;
  let error = '';
  try {
    const rows = await sql()`SELECT id, name, created_at, workload, estimate FROM scenarios WHERE id = ${params.id} LIMIT 1`;
    scenario = rows[0] || null;
  } catch (e) {
    error = e instanceof Error ? e.message : 'Unable to load this saved scenario.';
  }

  if (!scenario) {
    return <main className="mx-auto max-w-4xl p-6 md:p-10">
      <Link className="text-blue-300 underline" href="/">← Back to CloudWise</Link>
      <section className="panel mt-6 p-6">
        <h1 className="text-2xl font-bold">Scenario unavailable</h1>
        <p className="muted mt-3">{error || 'No saved scenario was found for this link.'}</p>
        <p className="muted mt-2 text-sm">Scenario ID: {params.id}</p>
        <a className="btn mt-5 inline-block" href={`/api/scenarios/${encodeURIComponent(params.id)}`}>Try scenario API</a>
      </section>
    </main>;
  }

  const w = scenario.workload;
  const e = scenario.estimate;
  return <main className="mx-auto max-w-6xl p-5 md:p-8">
    <header className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <p className="text-sm font-semibold tracking-wide text-blue-300">CLOUDWISE · SHARED ANALYSIS</p>
        <h1 className="mt-2 text-3xl font-bold">{scenario.name}</h1>
        <p className="muted mt-2 text-sm">Scenario {scenario.id} · Saved {new Date(scenario.created_at).toLocaleString('en-IN')}</p>
      </div>
      <div className="flex gap-2">
        <Link className="btn2" href="/compare">Compare scenarios</Link>
        <Link className="btn" href="/">Open advisor</Link>
      </div>
    </header>

    <section className="panel mt-6 grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-4">
      <div><p className="muted text-sm">Monthly active users</p><p className="mt-1 text-2xl font-bold">{Number(w.users).toLocaleString('en-IN')}</p></div>
      <div><p className="muted text-sm">Storage</p><p className="mt-1 text-2xl font-bold">{w.storageGB} GB</p></div>
      <div><p className="muted text-sm">Data transfer out</p><p className="mt-1 text-2xl font-bold">{w.dataOutGB} GB</p></div>
      <div><p className="muted text-sm">Traffic template</p><p className="mt-1 text-2xl font-bold">{w.template}</p></div>
    </section>

    <section className="mt-6 grid gap-4 md:grid-cols-2">
      <div className="panel p-5"><p className="muted text-sm">Recommended service model</p><h2 className="mt-1 text-2xl font-bold">{e.recommendation.serviceModel}</h2><p className="muted mt-2 text-sm">{e.recommendation.serviceReason}</p></div>
      <div className="panel p-5"><p className="muted text-sm">Recommended deployment model</p><h2 className="mt-1 text-2xl font-bold">{e.recommendation.deploymentModel}</h2><p className="muted mt-2 text-sm">{e.recommendation.deploymentReason}</p></div>
    </section>

    <section className="panel mt-6 overflow-hidden p-5">
      <h2 className="text-xl font-bold">30-day cost comparison</h2>
      <p className="muted mt-1 text-sm">Fictional ABES Cloud rate card · INR</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="muted border-b border-slate-700"><tr><th className="py-3">Service option</th><th className="py-3 text-right">Compute</th><th className="py-3 text-right">Storage</th><th className="py-3 text-right">Transfer</th><th className="py-3 text-right">Total</th></tr></thead>
          <tbody>{e.costs.map((c: any) => <tr key={c.option} className="border-b border-slate-800"><td className="py-3 pr-3 font-medium">{c.option}</td><td className="py-3 text-right">{inr(c.compute)}</td><td className="py-3 text-right">{inr(c.storage)}</td><td className="py-3 text-right">{inr(c.transfer)}</td><td className="py-3 text-right font-bold">{inr(c.total)}</td></tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className="panel mt-6 p-5">
      <h2 className="text-xl font-bold">24-hour elasticity simulation</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div><p className="muted text-sm">Peak instances</p><p className="text-xl font-bold">{e.elasticity.fixedPeakInstances}</p></div>
        <div><p className="muted text-sm">Over-provisioning waste</p><p className="text-xl font-bold">{e.elasticity.overProvisioningWastePercent}%</p></div>
        <div><p className="muted text-sm">Instance-hours saved/day</p><p className="text-xl font-bold">{e.elasticity.instanceHoursSaved}</p></div>
        <div><p className="muted text-sm">Estimated monthly scaling savings</p><p className="text-xl font-bold">{inr(e.elasticity.moneySavedByScaling)}</p></div>
      </div>
      <h3 className="mt-5 font-semibold">Traffic and instance requirement by hour</h3>
      <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
        {w.traffic.map((value: number, i: number) => <div key={i} className="rounded-lg border border-slate-700 bg-slate-900/60 p-2 text-center"><p className="muted text-xs">{hour(i)}</p><p className="font-semibold">{value} req/s</p><p className="text-xs text-blue-300">{e.elasticity.availableInstances[i]} instance(s)</p></div>)}
      </div>
      <h3 className="mt-5 font-semibold">Scale-up SLA breach hours</h3>
      {e.elasticity.slaBreaches.length ? <ul className="mt-2 list-inside list-disc text-sm text-amber-300">{e.elasticity.slaBreaches.map((b: any) => <li key={b.hour}>{hour(b.hour)} — {b.requestsPerSecond} req/s; requires {b.requiredInstances}, available {b.availableInstances}</li>)}</ul> : <p className="muted mt-2 text-sm">No scale-up SLA breach hours for this workload.</p>}
    </section>

    <section className="panel mt-6 p-5">
      <h2 className="text-xl font-bold">Model assumptions</h2>
      <ul className="muted mt-3 list-inside list-disc space-y-2 text-sm">{e.assumptions.map((a: string, i: number) => <li key={i}>{a}</li>)}</ul>
      <p className="muted mt-4 text-xs">Roll number: {e.rollNumber} · Variant suffix: {e.variantSuffix}. Prices are fictional educational assumptions, not live provider quotes.</p>
      <div className="mt-5 flex flex-wrap gap-3"><a className="btn2" href={`/api/scenarios/${encodeURIComponent(scenario.id)}`}>View raw scenario JSON</a><Link className="btn" href="/">Create another estimate</Link></div>
    </section>
  </main>;
}
