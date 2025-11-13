import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import { Shield, Package, ArrowLeft } from 'lucide-react';

interface Product {
  id: number;
  batch_id: string;
  product_name: string;
  product_type: string;
  harvest_location: string;
  harvest_date: string;
  harvesting_method?: string;
  farm_name?: string;
  farmer_name: string;
  weight?: number;
  processing_facility?: string;
  processing_date?: string;
  expiry_date?: string;
  quality_grade?: string;
  price?: number;
  organic_cert?: string;
  blockchain_hash?: string;
}

export default function AdminProductDetailPage() {
  const { batchId } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('http://localhost:8005/api/products');
        if (!res.ok) throw new Error('Failed to load');
        const items: Product[] = await res.json();
        const found = items.find((p) => p.batch_id === batchId);
        setProduct(found || null);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [batchId]);

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-900">Product Details</h1>
          <Link
            to="/admin/products"
            className="inline-flex items-center gap-2 px-3 py-2 rounded-md border border-amber-200 bg-amber-50 text-amber-800 font-semibold hover:bg-amber-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to list
          </Link>
        </div>

        {loading ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl">Loading…</div>
        ) : !product ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl">Not found.</div>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-black mb-4 flex items-center gap-2"><Package className="w-5 h-5"/> Basic</h2>
              <div className="space-y-3 text-sm">
                <div><span className="font-semibold">Name:</span> {product.product_name}</div>
                <div><span className="font-semibold">Type:</span> {product.product_type}</div>
                <div><span className="font-semibold">Batch ID:</span> {product.batch_id}</div>
                <div><span className="font-semibold">Weight:</span> {product.weight ?? '-'} kg</div>
                <div><span className="font-semibold">Grade:</span> {product.quality_grade ?? '-'}</div>
                <div><span className="font-semibold">Price:</span> {product.price ? `₹${product.price}` : '-'}</div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-black mb-4">Farm</h2>
              <div className="space-y-3 text-sm">
                <div><span className="font-semibold">Farmer:</span> {product.farmer_name}</div>
                <div><span className="font-semibold">Farm:</span> {product.farm_name ?? '-'}</div>
                <div><span className="font-semibold">Location:</span> {product.harvest_location}</div>
                <div><span className="font-semibold">Harvest:</span> {new Date(product.harvest_date).toLocaleDateString()}</div>
                <div><span className="font-semibold">Method:</span> {product.harvesting_method ?? '-'}</div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-black mb-4">Processing</h2>
              <div className="space-y-3 text-sm">
                <div><span className="font-semibold">Facility:</span> {product.processing_facility ?? '-'}</div>
                <div><span className="font-semibold">Processed:</span> {product.processing_date ? new Date(product.processing_date).toLocaleDateString() : '-'}</div>
                <div><span className="font-semibold">Expiry:</span> {product.expiry_date ? new Date(product.expiry_date).toLocaleDateString() : '-'}</div>
                <div><span className="font-semibold">Organic Cert:</span> {product.organic_cert ?? '-'}</div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-lg font-black mb-4">Verification</h2>
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-600"/>
                  <span className="font-semibold">Status:</span>
                  <span>{product.blockchain_hash ? 'Verified' : 'Pending'}</span>
                </div>
                {product.blockchain_hash && (
                  <div className="truncate">
                    <span className="font-semibold">Tx Hash:</span> <span className="font-mono">{product.blockchain_hash}</span>
                  </div>
                )}
                <Link to={`/verify?batch=${encodeURIComponent(product.batch_id)}`} className="inline-flex items-center gap-2 mt-2 px-4 py-2 rounded-lg border border-emerald-200 text-emerald-700 hover:bg-emerald-50 text-sm font-semibold">
                  <Shield className="w-4 h-4"/> Verify now
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
