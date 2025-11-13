import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import SiteHeader from '../components/SiteHeader';
import FarmMap from '../components/FarmMap';
import { farmerAPI, productAPI } from '../services/api-simple';
import ReviewForm from '../components/ReviewForm';
import { User, authService } from '../services/auth';
import { Leaf, MapPin, Package, Star, Shield, User as UserIcon } from 'lucide-react';

interface Profile {
  farmer_id: string;
  full_name: string;
  bio?: string;
  years_experience?: number;
  certifications?: string[];
  farm_latitude?: number;
  farm_longitude?: number;
  elevation_m?: number;
  average_rating?: number;
  total_reviews?: number;
}

interface StoredReview { rating: number; title?: string; text: string; created_at: string; }

export default function FarmerProfilePage() {
  const { farmerId } = useParams();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [reviews, setReviews] = useState<StoredReview[]>([]);
  const [productsCount, setProductsCount] = useState(0);
  const [productsList, setProductsList] = useState<any[]>([]);
  const [history, setHistory] = useState<any | null>(null);
  const currentUser: User | null = authService.getCurrentUser();

  const storageKey = `farmer_reviews:${farmerId}`;

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        // Try API first
        const p = await farmerAPI.getProfile(farmerId!);
        if (mounted) setProfile(p as any);
      } catch {
        // Fallback: derive minimal profile from local storage / auth
  const farmerName = currentUser && currentUser.id === farmerId ? currentUser.full_name : 'Farmer';
        const meta = localStorage.getItem('farmer_profile_'+farmerId);
        const metaObj = meta ? JSON.parse(meta) : {};
        if (mounted) setProfile({ farmer_id: farmerId!, full_name: farmerName, ...metaObj });
      }
      try {
        const r = localStorage.getItem(storageKey);
        if (mounted) setReviews(r ? JSON.parse(r) : []);
      } catch {}
      try {
        const h = await farmerAPI.getHistory(farmerId!);
        if (mounted) setHistory(h);
      } catch {}
      try {
        const all = await productAPI.getAll();
        const cnt = all.filter(p => (p.farmer_id || '') === farmerId || (!p.farmer_id && currentUser?.full_name && p.farmer_name === currentUser.full_name)).length;
        const filtered = all.filter(p => (p.farmer_id || '') === farmerId || (!p.farmer_id && currentUser?.full_name && p.farmer_name === currentUser.full_name));
        if (mounted) {
          setProductsCount(cnt);
          setProductsList(filtered.slice(0, 10));
        }
      } catch {}
    })();
    return () => { mounted = false; }
  }, [farmerId]);

  const avgRating = useMemo(() => {
    if (!reviews.length) return 0;
    return Math.round((reviews.reduce((a,b)=>a+b.rating,0)/reviews.length) * 10)/10;
  }, [reviews]);

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <div className="max-w-6xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-black text-emerald-900">Farmer Profile</h1>
          <Link to="/" className="inline-flex items-center px-3 py-2 rounded-md border border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100">Home</Link>
        </div>

        {!profile ? (
          <div className="p-8 bg-white border border-slate-200 rounded-2xl">Loading…</div>
        ) : (
          <div className="space-y-8">
            {/* Header card */}
            <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center">
                  <UserIcon className="w-7 h-7 text-emerald-900" />
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-2xl font-black text-emerald-900">{profile.full_name}</h2>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-50 border border-emerald-200 text-emerald-800"><Shield className="w-3 h-3 mr-1"/> Verified Farmer</span>
                  </div>
                  <p className="text-emerald-900/80 font-semibold mt-1">{history?.biography || profile.bio || 'No biography available.'}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-sm text-emerald-900/80 font-semibold">
                    {history?.since ? (
                      <span>Farming since {history.since}</span>
                    ) : (
                      profile.years_experience && <span>{profile.years_experience} years experience</span>
                    )}
                    <span className="inline-flex items-center"><Package className="w-4 h-4 mr-1"/> {productsCount} products</span>
                    {typeof profile.average_rating === 'number' && (
                      <span className="inline-flex items-center"><Star className="w-4 h-4 mr-1 text-amber-500"/> {avgRating || profile.average_rating} / 5</span>
                    )}
                    <Link to={`/farmers/${encodeURIComponent(profile.farmer_id)}/yields`} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-amber-50 border border-amber-200 text-amber-800">View yields</Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Map and certifications */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-emerald-200 p-6 bg-white md:col-span-2">
                <h3 className="font-black text-emerald-900 mb-3 flex items-center"><MapPin className="w-4 h-4 mr-2"/> Farm Location</h3>
                {(profile.farm_latitude && profile.farm_longitude) ? (
                  <>
                    <div className="text-emerald-900 font-bold mb-4">
                      {profile.farm_latitude}, {profile.farm_longitude}
                      {profile.elevation_m && <span className="ml-3 text-emerald-900/80">• Elevation: <span className="font-bold text-emerald-900">{profile.elevation_m} m</span></span>}
                    </div>
                    <div className="h-64 rounded-xl overflow-hidden">
                      <FarmMap 
                        latitude={profile.farm_latitude} 
                        longitude={profile.farm_longitude}
                        farmName={profile.full_name}
                        elevation={profile.elevation_m}
                      />
                    </div>
                  </>
                ) : (
                  <div className="text-emerald-900/70">Coordinates not available</div>
                )}
              </div>

              <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
                <h3 className="font-black text-emerald-900 mb-3 flex items-center"><Leaf className="w-4 h-4 mr-2"/> Certifications</h3>
                {profile.certifications?.length ? (
                  <ul className="list-disc list-inside text-emerald-900/80 font-semibold">
                    {profile.certifications.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                ) : (
                  <div className="text-emerald-900/70">No certifications available.</div>
                )}
              </div>
            </div>

            {/* Land & microclimate details (from history) */}
            {history?.land && (
              <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
                <h3 className="text-xl font-black text-emerald-900 mb-4">Land & Microclimate</h3>
                <div className="grid md:grid-cols-3 gap-4 text-emerald-900">
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="font-semibold">Parcel ID</div>
                    <div className="font-mono text-sm">{history.land.parcelId}</div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="font-semibold">Coordinates</div>
                    <div className="font-mono text-sm">{history.land.coordinates}</div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="font-semibold">Elevation</div>
                    <div className="font-bold">{history.land.elevationM} m</div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="font-semibold">Soil</div>
                    <div className="font-bold">{history.land.soilType}</div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                    <div className="font-semibold">Land Size</div>
                    <div className="font-bold">{history.land.size}</div>
                  </div>
                  <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 md:col-span-3">
                    <div className="font-semibold">Microclimate</div>
                    <div className="font-bold">{history.land.microclimate}</div>
                  </div>
                </div>
              </div>
            )}

            {/* Previous yields */}
            {history?.previousYields?.length ? (
              <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
                <h3 className="text-xl font-black text-emerald-900 mb-4">Yield history</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {history.previousYields.map((y: any, i: number) => (
                    <div key={i} className="p-4 bg-white rounded-xl border border-emerald-200">
                      <div className="text-sm text-emerald-900/70 font-semibold">{y.season}</div>
                      <div className="font-black text-emerald-900">{y.crop}</div>
                      <div className="text-emerald-900 font-semibold">{y.amountKg} kg</div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Inputs usage */}
            {history?.inputsUsed?.length ? (
              <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
                <h3 className="text-xl font-black text-emerald-900 mb-4">Inputs used</h3>
                <ul className="space-y-2">
                  {history.inputsUsed.map((i: any, idx: number) => (
                    <li key={idx} className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
                      <span className="font-mono text-xs mr-2">{i.date}</span>
                      <span className="font-bold text-emerald-900">{i.type}</span>: <span className="font-semibold">{i.name}</span> ({i.qty})
                      {i.notes ? <span className="text-emerald-900/80"> — {i.notes}</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Weather logs */}
            {history?.weatherLogs?.length ? (
              <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
                <h3 className="text-xl font-black text-emerald-900 mb-4">Weather logs</h3>
                <div className="grid md:grid-cols-3 gap-4">
                  {history.weatherLogs.map((w: any, idx: number) => (
                    <div key={idx} className="p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                      <div className="font-semibold text-emerald-900">{w.month}</div>
                      <div className="text-emerald-900/80 text-sm">Temp: {w.temp}</div>
                      <div className="text-emerald-900/80 text-sm">Rainfall: {w.rainfall}</div>
                      <div className="text-emerald-900/80 text-sm">Humidity: {w.humidity}</div>
                      {w.notes && <div className="text-emerald-900 font-semibold">{w.notes}</div>}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Timeline */}
            {history?.timeline?.length ? (
              <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
                <h3 className="text-xl font-black text-emerald-900 mb-4">Farming timeline</h3>
                <ul className="space-y-2">
                  {history.timeline.map((t: any, idx: number) => (
                    <li key={idx} className="p-3 bg-white rounded-lg border border-emerald-200">
                      <span className="font-mono text-xs mr-2">{t.date}</span>
                      <span className="font-bold text-emerald-900">{t.event}</span>
                      {t.details && <span className="text-emerald-900/80"> — {t.details}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {/* Products & Reviews */}
            <div className="rounded-2xl border border-emerald-200 p-6 bg-white">
              <h3 className="font-black text-emerald-900 mb-3">Products</h3>
              {productsList.length ? (
                <ul className="space-y-2 mb-4">
                  {productsList.map((p, i) => (
                    <li key={i} className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-emerald-900">{p.product_name}</div>
                        <div className="text-emerald-900/80 text-sm">Batch: {p.batch_id}</div>
                      </div>
                      <div>
                        <Link to={`/verify?batch=${encodeURIComponent(p.batch_id)}`} className="text-emerald-700 font-semibold">View</Link>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-emerald-900/80 mb-4">No products to show here.</div>
              )}
              <h3 className="text-xl font-black text-emerald-900 mb-4">Reviews</h3>
              {reviews.length ? (
                <div className="space-y-3 mb-6">
                  {reviews.map((r, i) => (
                    <div key={i} className="p-4 border border-emerald-200 rounded-xl bg-emerald-50/50">
                      <div className="flex items-center gap-2 text-emerald-900">
                        <Star className="w-4 h-4 text-amber-500"/><span className="font-bold">{r.rating}/5</span>
                        {r.title && <span className="font-semibold">• {r.title}</span>}
                      </div>
                      <div className="text-emerald-900/80">{r.text}</div>
                      <div className="text-xs text-emerald-900/60 mt-1">{new Date(r.created_at).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-emerald-900/80 mb-4">No reviews yet.</p>
              )}
              <ReviewForm farmerId={farmerId!} onNewReview={setReviews} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
