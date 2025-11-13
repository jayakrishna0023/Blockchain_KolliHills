import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import { authService, User as AuthUser } from '../services/auth';
import { Package, Shield, CheckCircle, Activity, ArrowUpDown, ChevronUp, ChevronDown, ArrowLeft } from 'lucide-react';
import { apiCache } from '../services/apiCache';
import { productAPI } from '../services/api-simple';
import toast from 'react-hot-toast';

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
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const navigate = useNavigate();

  useEffect(() => {
    const user = authService.getCurrentUser();
    setCurrentUser(user);
    
    if (!user || (user.role !== 'admin' && user.role !== 'farmer')) {
      setLoading(false);
      return;
    }
    
    (async () => {
      setLoading(true);
      try {
        // Use cached products for faster load
        const allProducts = await apiCache.get('products:v1', () => productAPI.getAll());
        let filteredProducts = allProducts as Product[];
        
        // Filter for farmers to show only their products
        if (user.role === 'farmer') {
          filteredProducts = filteredProducts.filter(p => p.farmer_name === user.full_name);
        }
        
        setProducts(filteredProducts);
      } catch (e) {
        console.error(e);
        toast.error('Failed to load products');
      } finally {
        setLoading(false);
        // Signal route progress bar
        try { window.dispatchEvent(new Event('page:ready')); } catch {}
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

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedProducts = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const setSort = (key: keyof Product | 'status') => {
    if (sortKey === key) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
    else { setSortKey(key); setSortDir('asc'); }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="mb-6">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 mb-4 px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 hover:border-slate-400 transition-all shadow-sm hover:shadow"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden xs:inline">Back to Dashboard</span>
            <span className="xs:hidden">Back</span>
          </button>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            {currentUser?.role === 'farmer' ? 'My Products' : 'All Products'}
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            {currentUser?.role === 'farmer' 
              ? `Showing ${products.length} product${products.length !== 1 ? 's' : ''} registered by you` 
              : 'Complete product listing with sorting. Click a row to view details.'}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center p-12 bg-white border border-slate-200 rounded-2xl">
            <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full" />
            <span className="ml-4 text-lg text-slate-900 font-black">Loading products...</span>
          </div>
        ) : products.length === 0 ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-slate-300" />
            <p className="text-slate-600 text-lg font-semibold">No products found</p>
            {currentUser?.role === 'farmer' && (
              <Link to="/data-entry" className="mt-4 inline-flex items-center px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 font-semibold">
                Register New Product
              </Link>
            )}
          </div>
        ) : (
          <>
          {/* Mobile Card View */}
          <div className="lg:hidden space-y-4">
            {paginatedProducts.map((prod) => (
              <div
                key={prod.id}
                onClick={() => navigate(`/admin/products/${prod.id}`)}
                className="bg-white border-2 border-slate-200 hover:border-blue-500 rounded-xl p-4 cursor-pointer transition-all shadow-sm hover:shadow-md"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-black text-slate-900 text-lg mb-1 truncate">{prod.product_name}</h3>
                    <p className="text-xs text-slate-600 font-mono truncate">{prod.batch_id}</p>
                  </div>
                  {prod.blockchain_hash ? (
                    <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 ml-2" />
                  ) : (
                    <Activity className="w-5 h-5 text-amber-500 flex-shrink-0 ml-2" />
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <div className="text-xs text-slate-500 font-semibold">Type</div>
                    <div className="font-bold text-slate-900">{prod.product_type}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-semibold">Farmer</div>
                    <div className="font-bold text-slate-900 truncate">{prod.farmer_name}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-semibold">Grade</div>
                    <div className="font-bold text-slate-900">{prod.quality_grade}</div>
                  </div>
                  <div>
                    <div className="text-xs text-slate-500 font-semibold">Date</div>
                    <div className="font-bold text-slate-900">{new Date(prod.harvest_date).toLocaleDateString()}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-x-auto bg-white border border-slate-200 rounded-2xl shadow-sm">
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
                {paginatedProducts.map((p) => {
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
            {/* Desktop Pagination */}
            <div className="flex flex-col sm:flex-row items-center justify-between px-4 sm:px-6 py-4 border-t border-slate-200 bg-white gap-3">
              <div className="text-xs sm:text-sm text-slate-700 text-center sm:text-left">
                Page {currentPage} of {totalPages} • {paginatedProducts.length} of {sorted.length}
              </div>
              <div className="flex items-center gap-2">
                <button 
                  disabled={currentPage <= 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))} 
                  className="px-3 sm:px-4 py-2 rounded-lg border border-slate-300 text-slate-900 font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm"
                >
                  Prev
                </button>
                <span className="px-2 sm:px-3 text-xs sm:text-sm text-slate-600 font-bold">
                  {currentPage} / {totalPages}
                </span>
                <button 
                  disabled={currentPage >= totalPages} 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                  className="px-3 sm:px-4 py-2 rounded-lg border border-slate-300 text-slate-900 font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm"
                >
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Pagination */}
          {totalPages > 1 && (
            <div className="lg:hidden flex flex-col sm:flex-row items-center justify-between bg-white border border-slate-200 rounded-xl px-4 py-4 gap-3 mt-4">
              <div className="text-xs sm:text-sm text-slate-700 text-center sm:text-left">
                Page {currentPage} of {totalPages}
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
                <button 
                  disabled={currentPage <= 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))} 
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-slate-300 text-slate-900 font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm"
                >
                  Prev
                </button>
                <span className="px-3 text-sm text-slate-600 font-bold whitespace-nowrap">
                  {currentPage} / {totalPages}
                </span>
                <button 
                  disabled={currentPage >= totalPages} 
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))} 
                  className="flex-1 sm:flex-none px-4 py-2 rounded-lg border border-slate-300 text-slate-900 font-semibold hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition text-sm"
                >
                  Next
                </button>
              </div>
            </div>
          )}
          </>
        )}
      </div>
    </div>
  );
}
