import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { ArrowLeft, Plus, Leaf, Calendar, MapPin, Package, Thermometer, Edit2, Trash2, Eye, Search, Sprout, Shield, Download, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { farmerDataAPI, FarmerData } from '../services/api-simple';
import { authService } from '../services/auth';
import ErrorBoundary from '../components/ErrorBoundary';

const FarmerDataPage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [records, setRecords] = useState<FarmerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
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

  // Restore saved UI state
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

  // Debounce search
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

  // Pagination
  const totalPages = Math.ceil(sorted.length / itemsPerPage || 1);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = sorted.slice(indexOfFirstItem, indexOfLastItem);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterCrop, filterQuality, filterMarket]);

  // Export CSV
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
      toast.success('CSV downloaded');
    } catch (e) {
      console.error(e);
      toast.error('Failed to export CSV');
    }
  };

  const getQualityColor = (grade?: string) => {
    if (!grade) return 'bg-gray-500';
    if (grade.toLowerCase().includes('premium')) return 'bg-amber-500';
    if (grade.toLowerCase().includes('a')) return 'bg-emerald-500';
    if (grade.toLowerCase().includes('b')) return 'bg-blue-500';
    return 'bg-gray-500';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                <div className="h-6 w-1/2 bg-gray-200 rounded mb-4 animate-pulse" />
                <div className="h-4 w-1/3 bg-gray-200 rounded mb-6 animate-pulse" />
                <div className="h-24 w-full bg-gray-100 rounded animate-pulse" />
              </div>
            ))}
          </div>
        </main>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <div className="max-w-2xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200">
            <div className="w-16 h-16 mx-auto mb-6 bg-emerald-100 rounded-full flex items-center justify-center">
              <Leaf className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Farmer Login Required</h2>
            <p className="text-gray-600 mb-8">This section stores your structured farm records.</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/login" className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">Login as Farmer</Link>
              <Link to="/" className="px-6 py-3 bg-gray-100 text-gray-900 rounded-lg font-semibold hover:bg-gray-200 transition-colors">Go Home</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentUser.role !== 'farmer') {
    return (
      <div className="min-h-screen bg-slate-50">
        <SiteHeader />
        <div className="max-w-2xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-2xl p-12 shadow-sm border border-gray-200">
            <div className="w-16 h-16 mx-auto mb-6 bg-orange-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-orange-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Farmers Only</h2>
            <p className="text-gray-600 mb-8">This page is for recording structured farm data.</p>
            <div className="flex items-center justify-center gap-4">
              <Link to="/yields-gallery" className="px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">View Public Gallery</Link>
              <Link to="/dashboard" className="px-6 py-3 bg-gray-100 text-gray-900 rounded-lg font-semibold hover:bg-gray-200 transition-colors">Go to Dashboard</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Actions */}
        <div className="flex items-center justify-between mb-6">
          <Link to="/dashboard" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white hover:bg-gray-50 border border-gray-200 transition-colors text-gray-900 font-semibold shadow-sm">
            <ArrowLeft className="w-4 h-4" />
            Back to Dashboard
          </Link>
          <Link to="/yields-gallery" className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors shadow-sm">
            <Eye className="w-4 h-4" />
            View Public Records
          </Link>
        </div>

        {connectivityBanner && (
          <div className="mb-6 p-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm font-medium">
            ⚠️ Backend not reachable. Showing offline-saved records; they'll sync when online.
          </div>
        )}

        {/* Page Header */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sm:p-8 mb-6">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold mb-3">
                <Sprout className="w-4 h-4" />
                MY FARMER DATA
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
                Farm Records
              </h1>
              <p className="text-gray-600">
                Manage your harvest, land, and processing data
              </p>
            </div>
            <button 
              onClick={() => navigate('/farmer/data/new')} 
              className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow-sm transition-colors"
            >
              <Plus className="w-5 h-5" />
              New Record
            </button>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-lg p-4 border border-emerald-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-emerald-600 flex items-center justify-center">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{records.length}</div>
                  <div className="text-sm text-gray-600 font-medium">Total Records</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-blue-600 flex items-center justify-center">
                  <Sprout className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{records.reduce((s, p) => s + (p.yield_amount_kg || 0), 0).toFixed(0)} kg</div>
                  <div className="text-sm text-gray-600 font-medium">Total Harvested</div>
                </div>
              </div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-purple-600 flex items-center justify-center">
                  <Leaf className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900">{uniqueCrops.length}</div>
                  <div className="text-sm text-gray-600 font-medium">Crop Varieties</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters & Controls */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3">
            {/* Search */}
            <div className="relative sm:col-span-2">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Search records..." 
                value={searchInput} 
                onChange={(e) => setSearchInput(e.target.value)} 
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all text-gray-900"
              />
            </div>
            
            {/* Filters */}
            <select value={filterCrop} onChange={(e) => setFilterCrop(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all text-gray-900">
              <option value="all">All Crops</option>
              {uniqueCrops.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            
            <select value={filterQuality} onChange={(e) => setFilterQuality(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all text-gray-900">
              <option value="all">All Quality</option>
              <option value="Premium">Premium</option>
              <option value="Grade A">Grade A</option>
              <option value="Grade B">Grade B</option>
              <option value="Standard">Standard</option>
            </select>
            
            <select value={filterMarket} onChange={(e) => setFilterMarket(e.target.value)} className="px-3 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none transition-all text-gray-900">
              <option value="all">All Markets</option>
              {uniqueMarkets.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
            
            {/* Sort */}
            <div className="flex items-center gap-2">
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="flex-1 px-3 py-2 rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none text-gray-900">
                <option value="date">Newest</option>
                <option value="yield">Yield</option>
                <option value="price">Price</option>
              </select>
              <button 
                onClick={() => setSortDir(d => d === 'asc' ? 'desc' : 'asc')}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                <ArrowUpDown className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </div>
          
          {/* Per page & Export */}
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
            <div className="text-sm text-gray-600">
              Showing {indexOfFirstItem + 1}-{Math.min(indexOfLastItem, sorted.length)} of {sorted.length} records
            </div>
            <div className="flex items-center gap-3">
              <select value={itemsPerPage} onChange={(e) => { setItemsPerPage(Number(e.target.value)); setCurrentPage(1); }} className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 outline-none text-gray-900">
                {[6,9,12,18,24].map(n => <option key={n} value={n}>{n}/page</option>)}
              </select>
              <button onClick={exportCSV} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition-colors">
                <Download className="w-4 h-4" /> Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Records Grid or Empty State */}
        {sorted.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200 shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Leaf className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Records Yet</h3>
            <p className="text-gray-600 mb-6">Start recording your structured farm data.</p>
            <button onClick={() => navigate('/farmer/data/new')} className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
              <Plus className="w-5 h-5" />
              Add First Record
            </button>
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {currentItems.map((post) => (
                <div key={post.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
                  {/* Card Header */}
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-500 p-5">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <Leaf className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white leading-tight">{post.crop_name}</h3>
                          <div className="text-white/80 text-sm mt-0.5">{post.yield_month}</div>
                        </div>
                      </div>
                      {post.quality_grade && (
                        <div className={`px-2.5 py-1 rounded-full text-xs font-bold text-white ${getQualityColor(post.quality_grade)}`}>
                          {post.quality_grade}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-5">
                    {/* Yield Badge */}
                    <div className="mb-4 p-4 bg-amber-50 rounded-lg border border-amber-100">
                      <div className="flex items-baseline justify-center gap-2">
                        <div className="text-4xl font-bold text-amber-600">{post.yield_amount_kg}</div>
                        <div className="text-lg font-semibold text-amber-700">kg</div>
                      </div>
                      <div className="text-center text-xs text-amber-700 font-medium mt-1">Total Harvest</div>
                    </div>

                    {/* Details */}
                    <div className="space-y-2.5 mb-4">
                      {post.yield_month && (
                        <div className="flex items-center gap-2 text-sm">
                          <Calendar className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 font-medium">Month:</span>
                          <span className="text-gray-900 font-semibold">{post.yield_month}</span>
                        </div>
                      )}
                      {post.land_parcel_id && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 font-medium">Land:</span>
                          <span className="text-gray-900 font-semibold">{post.land_parcel_id}</span>
                        </div>
                      )}
                      {(post as any).buyer_name && (
                        <div className="flex items-center gap-2 text-sm">
                          <Package className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 font-medium">Buyer:</span>
                          <span className="text-gray-900 font-semibold">{(post as any).buyer_name}</span>
                        </div>
                      )}
                      {(post as any).sale_price_inr != null && (
                        <div className="flex items-center gap-2 text-sm">
                          <Package className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 font-medium">Price:</span>
                          <span className="text-gray-900 font-semibold">₹{(post as any).sale_price_inr} / {(post as any).sale_price_unit || 'kg'}</span>
                        </div>
                      )}
                      {post.processing_method && (
                        <div className="flex items-center gap-2 text-sm">
                          <Package className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 font-medium">Processing:</span>
                          <span className="text-gray-900 font-semibold">{post.processing_method}</span>
                        </div>
                      )}
                      {post.storage_temperature && (
                        <div className="flex items-center gap-2 text-sm">
                          <Thermometer className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600 font-medium">Storage:</span>
                          <span className="text-gray-900 font-semibold">{post.storage_temperature}</span>
                        </div>
                      )}
                    </div>

                    {/* Tags */}
                    {(post as any).tags?.length ? (
                      <div className="mb-4 flex flex-wrap gap-2">
                        {(post as any).tags.map((t: string) => (
                          <span key={t} className="px-2 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-md text-xs font-semibold">#{t}</span>
                        ))}
                      </div>
                    ) : null}

                    {/* Content */}
                    {post.content && (
                      <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700 line-clamp-2">{post.content}</p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-4 border-t border-gray-100">
                      <button onClick={() => goToEdit(post)} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors">
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button onClick={() => handleDelete(post.id)} className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors">
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>

                    {/* Date */}
                    <div className="mt-3 flex items-center justify-center gap-2 text-xs text-gray-500">
                      <Calendar className="w-3 h-3" />
                      <span>Recorded {new Date(post.created_at || '').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-2">
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <div className="px-4 py-2 bg-white rounded-lg border border-gray-200 font-semibold text-gray-900">
                  Page {currentPage} of {totalPages}
                </div>
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 bg-white text-gray-700 font-semibold hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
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
