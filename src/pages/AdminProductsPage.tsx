import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import { authService } from '../services/auth';
import { Package, Shield, CheckCircle, Activity, ArrowUpDown, ChevronUp, ChevronDown } from 'lucide-react';

interface Product {
  id: number;
  batch_id: string;
  product_name: string;
  product_type: string;
  harvest_location: string;
  harvest_date: string;
  farmer_name: string;
  weight: number;
  price: number;
  quality_grade: string;
  blockchain_hash: string;
}

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<keyof Product | 'status'>('harvest_date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    const u = authService.getCurrentUser();
    if (u?.role !== 'admin') return;
    (async () => {
      try {
        const res = await fetch('http://localhost:8005/api/products');
        if (!res.ok) throw new Error('Failed to load');
        setProducts(await res.json());
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const sorted = [...products].sort((a, b) => {
    const dir = sortDir === 'asc' ? 1 : -1;
    if (sortKey === 'status') {
      const av = a.blockchain_hash ? 1 : 0;
      const bv = b.blockchain_hash ? 1 : 0;
      return (av - bv) * dir;
    }
    const va = a[sortKey];
    const vb = b[sortKey];
    if (sortKey === 'harvest_date') {
      return (new Date(va as string).getTime() - new Date(vb as string).getTime()) * dir;
    }
    if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * dir;
    return String(va).localeCompare(String(vb)) * dir;
  });

  const setSort = (key: keyof Product | 'status') => {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />
      <div className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-6">
          <h1 className="text-3xl font-black text-slate-900">All Products</h1>
          <p className="text-slate-600">Admin-only listing. Click a row to view details.</p>
        </div>

        {loading ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl">Loading…</div>
        ) : (
          <div className="overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-sm">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">
                    <button className="inline-flex items-center gap-1 hover:text-slate-900" onClick={() => setSort('product_name')} aria-label="Sort by Product" aria-sort={sortKey==='product_name'? (sortDir==='asc'?'ascending':'descending') : 'none'}>
                      Product {sortKey==='product_name' ? (sortDir==='asc'? <ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>) : <ArrowUpDown className="w-4 h-4"/>}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">
                    <button className="inline-flex items-center gap-1 hover:text-slate-900" onClick={() => setSort('batch_id')} aria-label="Sort by Batch" aria-sort={sortKey==='batch_id'? (sortDir==='asc'?'ascending':'descending') : 'none'}>
                      Batch {sortKey==='batch_id' ? (sortDir==='asc'? <ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>) : <ArrowUpDown className="w-4 h-4"/>}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">
                    <button className="inline-flex items-center gap-1 hover:text-slate-900" onClick={() => setSort('product_type')} aria-label="Sort by Type" aria-sort={sortKey==='product_type'? (sortDir==='asc'?'ascending':'descending') : 'none'}>
                      Type {sortKey==='product_type' ? (sortDir==='asc'? <ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>) : <ArrowUpDown className="w-4 h-4"/>}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">
                    <button className="inline-flex items-center gap-1 hover:text-slate-900" onClick={() => setSort('farmer_name')} aria-label="Sort by Farmer" aria-sort={sortKey==='farmer_name'? (sortDir==='asc'?'ascending':'descending') : 'none'}>
                      Farmer {sortKey==='farmer_name' ? (sortDir==='asc'? <ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>) : <ArrowUpDown className="w-4 h-4"/>}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">
                    <button className="inline-flex items-center gap-1 hover:text-slate-900" onClick={() => setSort('harvest_date')} aria-label="Sort by Harvest" aria-sort={sortKey==='harvest_date'? (sortDir==='asc'?'ascending':'descending') : 'none'}>
                      Harvest {sortKey==='harvest_date' ? (sortDir==='asc'? <ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>) : <ArrowUpDown className="w-4 h-4"/>}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">
                    <button className="inline-flex items-center gap-1 hover:text-slate-900" onClick={() => setSort('status')} aria-label="Sort by Status" aria-sort={sortKey==='status'? (sortDir==='asc'?'ascending':'descending') : 'none'}>
                      Status {sortKey==='status' ? (sortDir==='asc'? <ChevronUp className="w-4 h-4"/>:<ChevronDown className="w-4 h-4"/>) : <ArrowUpDown className="w-4 h-4"/>}
                    </button>
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold uppercase text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sorted.map((p) => {
                  const verified = !!p.blockchain_hash;
                  return (
                    <tr key={p.batch_id} className="transition-colors hover:bg-amber-50 focus-within:bg-amber-50">
                      <td className="px-6 py-3 text-sm font-semibold text-slate-900">{p.product_name}</td>
                      <td className="px-6 py-3 text-xs font-mono text-slate-700">{p.batch_id}</td>
                      <td className="px-6 py-3 text-sm text-slate-900">{p.product_type}</td>
                      <td className="px-6 py-3 text-sm text-slate-900">{p.farmer_name}</td>
                      <td className="px-6 py-3 text-sm text-slate-900">{new Date(p.harvest_date).toLocaleDateString()}</td>
                      <td className="px-6 py-3">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${verified ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                          {verified ? <CheckCircle className="w-3 h-3" /> : <Activity className="w-3 h-3" />}
                          {verified ? 'Verified' : 'Pending'}
                        </span>
                      </td>
                      <td className="px-6 py-3 text-sm">
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/admin/products/${encodeURIComponent(p.batch_id)}`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-amber-200 bg-amber-50 text-amber-800 font-semibold hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 transition"
                          >
                            <Package className="w-4 h-4" /> Details
                          </Link>
                          <Link to={`/verify?batch=${encodeURIComponent(p.batch_id)}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-emerald-200 bg-emerald-50/40 text-emerald-700 font-semibold hover:bg-emerald-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300 transition">
                            <Shield className="w-4 h-4" /> Verify
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
