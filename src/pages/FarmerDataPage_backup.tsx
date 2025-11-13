import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Plus, Leaf, Calendar, MapPin, Package, Thermometer, Edit2, Trash2, Eye, Search, TrendingUp, Sprout, Shield, Download, ArrowUpDown } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { farmerDataAPI, FarmerData } from '../services/api-simple';
import { authService } from '../services/auth';
import ErrorBoundary from '../components/ErrorBoundary';

const FarmerDataPage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [records, setRecords] = useState<FarmerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [filterCrop, setFilterCrop] = useState('all');
  const [filterQuality, setFilterQuality] = useState('all');
  const [filterMarket, setFilterMarket] = useState('all');
  const [connectivityBanner, setConnectivityBanner] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(9);
  const [sortBy, setSortBy] = useState<'date' | 'yield' | 'price'>('date');
  const [sortDir, setSortDir] = useState<'desc' | 'asc'>('desc');
  const navigate = useNavigate();

  useEffect(() => {
    const user = authService.getCurrentUser();
    if (user) {
      setCurrentUser(user);
      const stableId = (user as any).farmer_id || user.id || user.email;
      loadRecords(stableId);
    } else {
      setLoading(false);
    }
  }, []);

  // Restore saved UI state (filters/sort/per-page)
  useEffect(() => {
    try {
      const saved = localStorage.getItem('fd_ui_state');
      if (saved) {
        const s = JSON.parse(saved || '{}');
        if (typeof s.search === 'string') { setSearchInput(s.search); setSearchQuery(s.search); }
        if (typeof s.filterCrop === 'string') setFilterCrop(s.filterCrop);
        if (typeof s.filterQuality === 'string') setFilterQuality(s.filterQuality);
        if (typeof s.filterMarket === 'string') setFilterMarket(s.filterMarket);
        if (typeof s.itemsPerPage === 'number') setItemsPerPage(s.itemsPerPage);
        if (s.sortBy) setSortBy(s.sortBy);
        if (s.sortDir) setSortDir(s.sortDir);
      }
    } catch {}
  }, []);

  // Persist UI state
  useEffect(() => {
    try {
      const state = { search: searchInput, filterCrop, filterQuality, filterMarket, itemsPerPage, sortBy, sortDir };
      localStorage.setItem('fd_ui_state', JSON.stringify(state));
    } catch {}
  }, [searchInput, filterCrop, filterQuality, filterMarket, itemsPerPage, sortBy, sortDir]);

  // Debounce search input to reduce renders
  useEffect(() => {
    const id = setTimeout(() => setSearchQuery(searchInput), 300);
    return () => clearTimeout(id);
  }, [searchInput]);

  const loadRecords = async (farmerId: string) => {
    setLoading(true);
    try {
      const list = await farmerDataAPI.listByFarmer(farmerId);
      setRecords(list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      try { setConnectivityBanner(!!localStorage.getItem('fd_offline')); } catch {}
    } catch (error) {
      console.error('Failed to load farmer data:', error);
      toast.error('Failed to load your records');
    } finally { setLoading(false); }
  };

  const goToEdit = (rec: FarmerData) => navigate(`/farmer/data/${rec.id}/edit`);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this record?')) return;
    try {
      await farmerDataAPI.remove(currentUser?.farmer_id || currentUser?.email, id);
      toast.success('Record deleted');
      loadRecords(currentUser?.farmer_id || currentUser?.email);
    } catch (e) {
      console.error(e);
      toast.error('Failed to delete record');
    }
  };

  const uniqueCrops = Array.from(new Set(records.map(p => p.crop_name).filter(Boolean))).sort();
  const uniqueMarkets = Array.from(new Set(records.map(p => (p as any).destination_market).filter(Boolean))).sort();

  const filtered = records.filter(post => {
    const matchesSearch = 
      searchQuery === '' ||
      post.crop_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCrop = filterCrop === 'all' || post.crop_name === filterCrop;
    const matchesQuality = filterQuality === 'all' || post.quality_grade === filterQuality;
    const matchesMarket = filterMarket === 'all' || (post as any).destination_market === filterMarket;
    return matchesSearch && matchesCrop && matchesQuality && matchesMarket;
  });

  // Sorting
  const sorted = [...filtered].sort((a, b) => {
    let av = 0, bv = 0;
    if (sortBy === 'date') {
      av = new Date(a.created_at || 0).getTime();
      bv = new Date(b.created_at || 0).getTime();
    } else if (sortBy === 'yield') {
      av = Number(a.yield_amount_kg || 0);
      bv = Number(b.yield_amount_kg || 0);
    } else if (sortBy === 'price') {
      av = Number((a as any).sale_price_inr || 0);
      bv = Number((b as any).sale_price_inr || 0);
    }
    const cmp = av === bv ? 0 : av > bv ? 1 : -1;
    return sortDir === 'asc' ? cmp : -cmp;
  });

  // Pagination logic
  const totalPages = Math.ceil(sorted.length / itemsPerPage || 1);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sorted.slice(indexOfFirstItem, indexOfLastItem);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterCrop, filterQuality, filterMarket]);

  const getQualityColor = (grade?: string) => {
    if (!grade) return 'from-slate-400 to-slate-500';
    if (grade.toLowerCase().includes('premium')) return 'from-amber-500 to-yellow-500';
    if (grade.toLowerCase().includes('a')) return 'from-green-500 to-emerald-500';
    if (grade.toLowerCase().includes('b')) return 'from-blue-500 to-cyan-500';
    return 'from-slate-400 to-slate-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <SiteHeader />
        <main className="max-w-7xl mx-auto px-6 py-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="rounded-2xl border-2 border-slate-200 bg-white p-6">
                <div className="h-8 w-1/2 bg-slate-200 rounded mb-4 animate-pulse" />
                <div className="h-4 w-1/3 bg-slate-200 rounded mb-6 animate-pulse" />
                <div className="h-24 w-full bg-slate-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  // Export CSV of filtered data
  const exportCSV = () => {
    try {
      const rows = [
        ['ID','Crop','Month','Yield(kg)','Quality','Buyer','Price(₹)','Unit','Created At']
      ];
      filtered.forEach((p) => {
        rows.push([
          p.id,
          p.crop_name || '',
          p.yield_month || '',
          String(p.yield_amount_kg ?? ''),
          p.quality_grade || '',
          (p as any).buyer_name || '',
          String((p as any).sale_price_inr ?? ''),
          (p as any).sale_price_unit || '',
          p.created_at || ''
        ]);
      });
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'farmer-data.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error(e);
      toast.error('Failed to export CSV');
    }
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <SiteHeader />
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border-2 border-purple-200">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
              <Leaf className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-4">Farmer Login Required</h2>
            <p className="text-lg text-slate-600 mb-8">This section stores your structured farm records (not a blog).</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/login" className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-black rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg">Login as Farmer</Link>
              <Link to="/" className="px-8 py-3 bg-slate-200 text-slate-900 rounded-xl font-bold hover:bg-slate-300 transition-all">Go Home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser.role !== 'farmer') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
        <SiteHeader />
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-3xl p-12 shadow-xl border-2 border-orange-200">
            <div className="w-20 h-20 mx-auto mb-6 bg-gradient-to-br from-orange-500 to-red-500 rounded-full flex items-center justify-center">
              <Shield className="w-10 h-10 text-white" />
            </div>
            <h2 className="text-3xl font-black text-slate-900 mb-4">Farmers Only</h2>
            <p className="text-lg text-slate-600 mb-8">This page is for recording structured farm data.</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/yields-gallery" className="px-8 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-black rounded-xl font-bold hover:from-emerald-700 hover:to-teal-700 transition-all shadow-lg">View Public Gallery</Link>
              <Link to="/dashboard" className="px-8 py-3 bg-slate-200 text-slate-900 rounded-xl font-bold hover:bg-slate-300 transition-all">Go to Dashboard</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-green-50">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <Link to="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border-2 border-slate-300 transition-colors text-black font-bold shadow-md">
              <ArrowLeft className="w-4 h-4 text-black" />
              Back to Dashboard
            </Link>
            <Link to="/yields-gallery" className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-bold transition-all shadow-lg">
              <Eye className="w-4 h-4 text-white" />
              View Public Records
            </Link>
          </div>
          {connectivityBanner && (
            <div className="mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold">
              Backend not reachable. Showing offline-saved records; they’ll sync when online.
            </div>
          )}

          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 via-pink-600 to-red-600 p-8 md:p-12 shadow-2xl">
            <div className="absolute inset-0 overflow-hidden">
              <div className="absolute -top-1/2 -right-1/2 w-full h-full bg-yellow-400/20 rounded-full blur-3xl animate-pulse"></div>
              <div className="absolute -bottom-1/2 -left-1/2 w-full h-full bg-orange-400/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
            </div>
            <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="fd-pattern" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                  <circle cx="2" cy="2" r="1" fill="white" />
                  <circle cx="22" cy="22" r="1" fill="white" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#fd-pattern)" />
            </svg>

            <div className="relative">
              <div className="flex items-start justify-between flex-wrap gap-6">
                <div className="flex-1 min-w-[300px]">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-yellow-400/30 border-2 border-yellow-400/50 mb-4 backdrop-blur-sm">
                    <span className="text-2xl animate-bounce">📊</span>
                    <span className="text-sm font-black text-yellow-100 tracking-wide">MY FARMER DATA</span>
                  </div>
                  <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight">
                    Record Your
                    <span className="bg-gradient-to-r from-yellow-300 via-orange-300 to-pink-300 bg-clip-text text-transparent"> Farm Data</span>
                  </h1>
                  <p className="text-xl md:text-2xl text-white/90 leading-relaxed max-w-2xl">Store structured records for harvests, land, irrigation, processing, and quality.</p>
                </div>
                <button onClick={() => navigate('/farmer/data/new')} className="group relative overflow-hidden px-8 py-4 bg-gradient-to-r from-yellow-400 to-orange-400 text-yellow-900 rounded-2xl font-black text-lg shadow-2xl hover:shadow-yellow-400/50 transition-all hover:scale-105">
                  <div className="absolute inset-0 bg-gradient-to-r from-yellow-300 to-orange-300 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                  <div className="relative flex items-center gap-3">
                    <Plus className="w-6 h-6" />
                    <span>New Record</span>
                    <Sprout className="w-6 h-6 group-hover:rotate-12 transition-transform" />
                  </div>
                </button>
              </div>

              <div className="grid md:grid-cols-3 gap-6 mt-10">
                <div className="group bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 hover:bg-white/20 transition-all hover:scale-105 cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-yellow-400 to-orange-400 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                      <Package className="w-7 h-7 text-white" />
                    </div>
                    <TrendingUp className="w-6 h-6 text-yellow-300 opacity-50" />
                  </div>
                  <div className="text-4xl font-black text-white mb-1">{records.length}</div>
                  <div className="text-white/80 font-bold">Saved Records</div>
                </div>
                <div className="group bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 hover:bg-white/20 transition-all hover:scale-105 cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-400 to-teal-400 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                      <Sprout className="w-7 h-7 text-white" />
                    </div>
                    <TrendingUp className="w-6 h-6 text-green-300 opacity-50" />
                  </div>
                  <div className="text-4xl font-black text-white mb-1">{records.reduce((s, p) => s + (p.yield_amount_kg || 0), 0).toFixed(0)} kg</div>
                  <div className="text-white/80 font-bold">Total Harvested</div>
                </div>
                <div className="group bg-white/10 backdrop-blur-md rounded-2xl p-6 border-2 border-white/30 hover:bg-white/20 transition-all hover:scale-105 cursor-pointer">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-400 to-purple-400 flex items-center justify-center shadow-lg group-hover:rotate-6 transition-transform">
                      <Leaf className="w-7 h-7 text-white" />
                    </div>
                    <TrendingUp className="w-6 h-6 text-blue-300 opacity-50" />
                  </div>
                  <div className="text-4xl font-black text-white mb-1">{uniqueCrops.length}</div>
                  <div className="text-white/80 font-bold">Crop Varieties</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-6 bg-white rounded-2xl p-4 shadow-lg border border-slate-200">
          <div className="grid xl:grid-cols-6 md:grid-cols-3 gap-4 items-center">
            {/* Search */}
            <div className="relative xl:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input type="text" placeholder="Search records..." value={searchInput} onChange={(e) => setSearchInput(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all" />
            </div>
            {/* Filters */}
            <select value={filterCrop} onChange={(e) => setFilterCrop(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all">
              <option value="all">All Crops</option>
              {uniqueCrops.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={filterQuality} onChange={(e) => setFilterQuality(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all">
              <option value="all">All Quality</option>
              <option value="Premium">Premium</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
              <option value="Standard">Standard</option>
            </select>
            <select value={filterMarket} onChange={(e) => setFilterMarket(e.target.value)} className="px-4 py-2.5 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none transition-all">
              <option value="all">All Markets</option>
              {uniqueMarkets.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            {/* Sort */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="w-4 h-4 text-slate-500" />
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="px-3 py-2 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none">
                <option value="date">Newest</option>
                <option value="yield">Yield</option>
                <option value="price">Price</option>
              </select>
              <select value={sortDir} onChange={(e) => setSortDir(e.target.value as any)} className="px-3 py-2 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none">
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
            {/* Per page + Export */}
            <div className="flex items-center gap-3 justify-end">
              <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="px-3 py-2 rounded-xl border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-200 outline-none">
                {[6,9,12,18,24].map(n => <option key={n} value={n}>{n}/page</option>)}
              </select>
              <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white font-bold hover:bg-slate-800 transition-colors">
                <Download className="w-4 h-4" /> Export
              </button>
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-gradient-to-br from-purple-50 via-pink-50 to-orange-50 rounded-3xl border-2 border-purple-200 shadow-xl">
            <div className="relative inline-block mb-6">
              <div className="absolute inset-0 bg-purple-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
              <div className="relative w-24 h-24 mx-auto bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-2xl">
                <Leaf className="w-12 h-12 text-white" />
              </div>
            </div>
            <h3 className="text-3xl font-black bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">No Records Yet</h3>
            <p className="text-lg text-slate-600 mb-8 max-w-md mx-auto">Start recording your structured farm data.</p>
            <button onClick={() => navigate('/farmer/data/new')} className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 text-white rounded-2xl font-black text-lg hover:scale-105 transition-all shadow-2xl hover:shadow-purple-400/50">
              <Plus className="w-6 h-6" />
              Add First Record
              <Sprout className="w-6 h-6" />
            </button>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentItems.map((post) => (
                <div key={post.id} className="group bg-white rounded-2xl shadow-lg border-2 border-slate-200 overflow-hidden hover:shadow-2xl hover:border-purple-300 transition-all hover:-translate-y-1">
                <div className="relative bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 p-6">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>
                  <div className="relative flex items-start justify-between">
                    <div className="flex items-center gap-3 text-white">
                      <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Leaf className="w-6 h-6" />
                      </div>
                      <div className="p-6">
                        <h3 className="text-2xl font-black leading-tight">{post.crop_name}</h3>
                        <div className="text-white/80 text-sm font-semibold mt-0.5">{post.yield_month}</div>
                      </div>
                    </div>
                    {post.quality_grade && (
                      <div className={`px-3 py-1.5 rounded-full text-xs font-black text-white bg-gradient-to-r ${getQualityColor(post.quality_grade)} shadow-lg`}>
                        {post.quality_grade}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-5 p-5 bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50 rounded-2xl border-2 border-yellow-200 shadow-inner">
                    <div className="flex items-baseline gap-2 justify-center">
                      <div className="text-5xl font-black bg-gradient-to-br from-yellow-600 to-orange-600 bg-clip-text text-transparent">{post.yield_amount_kg}</div>
                      <div className="text-xl font-bold text-orange-700">kg</div>
                    </div>
                    <div className="text-center text-sm text-yellow-700 font-bold mt-1">Total Harvest</div>
                  </div>

                  <div className="space-y-3 mb-4">
                    {post.yield_month && (
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-emerald-600" />
                        <span className="text-black font-semibold">Month:</span>
                        <span className="font-semibold text-slate-900">{post.yield_month}</span>
                      </div>
                    )}
                    {post.land_parcel_id && (
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4 text-blue-600" />
                        <span className="text-black font-semibold">Land:</span>
                        <span className="font-semibold text-slate-900">{post.land_parcel_id}</span>
                      </div>
                    )}
                    {(post as any).buyer_name && (
                      <div className="flex items-center gap-2 text-sm">
                        <Package className="w-4 h-4 text-emerald-600" />
                        <span className="text-black font-semibold">Buyer:</span>
                        <span className="font-semibold text-slate-900">{(post as any).buyer_name}</span>
                      </div>
                    )}
                    {(post as any).sale_price_inr != null && (
                      <div className="flex items-center gap-2 text-sm">
                        <Package className="w-4 h-4 text-emerald-600" />
                        <span className="text-black font-semibold">Price:</span>
                        <span className="font-semibold text-slate-900">₹{(post as any).sale_price_inr} / {(post as any).sale_price_unit || 'kg'}</span>
                      </div>
                    )}
                    {post.processing_method && (
                      <div className="flex items-center gap-2 text-sm">
                        <Package className="w-4 h-4 text-purple-600" />
                        <span className="text-black font-semibold">Processing:</span>
                        <span className="font-semibold text-slate-900">{post.processing_method}</span>
                      </div>
                    )}
                    {post.storage_temperature && (
                      <div className="flex items-center gap-2 text-sm">
                        <Thermometer className="w-4 h-4 text-red-600" />
                        <span className="text-black font-semibold">Storage:</span>
                        <span className="font-semibold text-slate-900">{post.storage_temperature}</span>
                      </div>
                    )}
                  </div>

                  {(post as any).tags?.length ? (
                    <div className="mb-4 flex flex-wrap gap-2">
                      {(post as any).tags.map((t: string) => (
                        <span key={t} className="px-2 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-full text-xs font-bold">#{t}</span>
                      ))}
                    </div>
                  ) : null}

                  {post.content && (
                    <div className="mb-4 p-3 bg-slate-50 rounded-lg">
                      <p className="text-sm text-slate-700 line-clamp-2">{post.content}</p>
                    </div>
                  )}

                  <div className="flex items-center gap-2 pt-4 border-t-2 border-slate-100">
                    <button onClick={() => goToEdit(post)} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl font-bold hover:from-purple-600 hover:to-pink-600 transition-all shadow-md hover:shadow-lg hover:scale-105">
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </button>
                    <button onClick={() => handleDelete(post.id)} className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-red-500 to-orange-500 text-white rounded-xl font-bold hover:from-red-600 hover:to-orange-600 transition-all shadow-md hover:shadow-lg hover:scale-105">
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-center gap-2 text-xs text-slate-500">
                    <Calendar className="w-3 h-3" />
                    <span className="font-semibold">Recorded {new Date(post.created_at || '').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:scale-105"
              >
                ← Previous
              </button>
              <div className="px-6 py-3 bg-white rounded-xl border-2 border-purple-200 font-bold text-slate-900">
                Page {currentPage} of {totalPages}
              </div>
              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-6 py-3 rounded-xl font-bold text-white bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:scale-105"
              >
                Next →
              </button>
            </div>
          )}
        </>
        )}
      </main>
    </div>
  );
};

const FarmerDataPageWithErrorBoundary: React.FC = () => (
  <ErrorBoundary>
    <FarmerDataPage />
  </ErrorBoundary>
);

export default FarmerDataPageWithErrorBoundary;
