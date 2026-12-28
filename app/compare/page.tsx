'use client';
import { useEffect, useState } from 'react';

const inr = (value: number) => '₹' + Number(value || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default function Compare() {
  const [rows, setRows] = useState<any[]>([]);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/scenarios')
      .then(async r => {
        const data = await r.json();
        if (!r.ok) throw new Error(data.error || 'Unable to load saved scenarios');
        return data;
      })
      .then(data => {
        const items = data.scenarios || [];
        setRows(items);
        setLeftId(items[0]?.id || '');
        setRightId(items[1]?.id || items[0]?.id || '');
      })
      .catch(e => setErr(e.message || 'Unable to load scenarios'))
      .finally(() => setLoading(false));
  }, []);

  const left = rows.find(s => s.id === leftId);
  const right = rows.find(s => s.id === rightId);
  const costNames = Array.from(new Set([...(left?.estimate.costs || []), ...(right?.estimate.costs || [])].map((c: any) => c.option)));

  return <main className="mx-auto max-w-6xl p-5 md:p-8">
    <a className="text-blue-300 underline" href="/">← Back to CloudWise</a>
    <h1 className="my-4 text-3xl font-bold">Compare saved scenarios</h1>
    <p className="muted mb-5 text-sm">Choose any two saved workloads to compare their recommendations, cost estimates and elasticity.</p>
    {loading && <p className="muted">Loading saved scenarios…</p>}
    {err && <p className="text-amber-300">{err}</p>}
    {!loading && !err && rows.length === 0 && <section className="panel p-5"><p>No saved scenarios yet. Create and save an estimate in CloudWise first.</p><a className="btn mt-4 inline-block" href="/">Open advisor</a></section>}
    {rows.length > 0 && <>
      <section className="panel grid gap-4 p-5 md:grid-cols-2">
        <label className="block text-sm font-semibold">Scenario A
          <select className="field mt-2" value={leftId} onChange={e => setLeftId(e.target.value)}>{rows.map(s => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</select>
        </label>
        <label className="block text-sm font-semibold">Scenario B
          <select className="field mt-2" value={rightId} onChange={e => setRightId(e.target.value)}>{rows.map(s => <option key={s.id} value={s.id}>{s.name} · {s.id}</option>)}</select>
        </label>
      </section>
      {left && right && <>
        <section className="mt-5 grid gap-4 md:grid-cols-2">
          {[left, right].map((s, i) => <article className="panel p-5" key={i}>
            <p className="muted text-xs">SCENARIO {i === 0 ? 'A' : 'B'}</p>
            <h2 className="mt-1 text-xl font-bold">{s.name}</h2>
            <p className="muted text-xs">{s.id}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <p>Users<br/><b>{s.workload.users}</b></p><p>Storage<br/><b>{s.workload.storageGB} GB</b></p>
              <p>Data out<br/><b>{s.workload.dataOutGB} GB</b></p><p>Template<br/><b>{s.workload.template}</b></p>
              <p>Service<br/><b>{s.estimate.recommendation.serviceModel}</b></p><p>Deployment<br/><b>{s.estimate.recommendation.deploymentModel}</b></p>
            </div>
            <a className="mt-4 inline-block text-sm text-blue-300 underline" href={`/scenario/${s.id}`}>Open shareable report</a>
          </article>)}
        </section>
        <section className="panel mt-5 overflow-x-auto p-5">
          <h2 className="mb-4 text-xl font-bold">Monthly cost comparison</h2>
          <table className="w-full min-w-[520px] text-sm">
            <thead><tr className="muted border-b border-slate-700"><th className="py-3 text-left">Service option</th><th className="py-3 text-right">Scenario A</th><th className="py-3 text-right">Scenario B</th></tr></thead>
            <tbody>{costNames.map(name => {
              const a = left.estimate.costs.find((c: any) => c.option === name);
              const b = right.estimate.costs.find((c: any) => c.option === name);
              return <tr key={name} className="border-b border-slate-800"><td className="py-3">{name}</td><td className="py-3 text-right font-semibold">{a ? inr(a.total) : '—'}</td><td className="py-3 text-right font-semibold">{b ? inr(b.total) : '—'}</td></tr>;
            })}</tbody>
          </table>
        </section>
        <section className="mt-5 grid gap-4 md:grid-cols-2">
          {[left, right].map((s, i) => <article className="panel p-5" key={i}>
            <h2 className="font-bold">Scenario {i === 0 ? 'A' : 'B'} · Elasticity</h2>
            <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <p className="muted">Peak instances<br/><b className="text-lg text-white">{s.estimate.elasticity.fixedPeakInstances}</b></p>
              <p className="muted">Waste<br/><b className="text-lg text-white">{s.estimate.elasticity.overProvisioningWastePercent}%</b></p>
              <p className="muted">Instance-hours saved<br/><b className="text-lg text-white">{s.estimate.elasticity.instanceHoursSaved}</b></p>
              <p className="muted">Scaling savings/month<br/><b className="text-lg text-white">{inr(s.estimate.elasticity.moneySavedByScaling)}</b></p>
            </div>
          </article>)}
        </section>
      </>}
    </>}
  </main>;
}
