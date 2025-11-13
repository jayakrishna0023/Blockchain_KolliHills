import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { 
  ArrowLeft, Plus, Calendar, Package, Edit2, Trash2, Search, 
  ChevronLeft, ChevronRight, Download, TrendingUp, Award, 
  Leaf, SortAsc, SortDesc, Grid3x3, List
} from 'lucide-react';
import SiteHeader from '../components/SiteHeader';
import { farmerDataAPI, FarmerData } from '../services/api-simple';
import { authService } from '../services/auth';
import { apiCache } from '../services/apiCache';

const FarmerDataPage: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [records, setRecords] = useState<FarmerData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCrop, setFilterCrop] = useState('all');
  const [filterQuality, setFilterQuality] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<'date' | 'yield' | 'crop'>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const pageSize = 12;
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

  const loadRecords = async (farmerId: string) => {
    setLoading(true);
    try {
      const list = await apiCache.get(`farmer-data:${farmerId}`, () => 
        farmerDataAPI.listByFarmer(farmerId)
      );
      setRecords(list.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()));
      window.dispatchEvent(new CustomEvent('page:ready'));
    } catch (error) {
      console.error('Failed to load farmer data:', error);
      toast.error('Failed to load records');
    } finally { 
      setLoading(false); 
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this record permanently?')) return;
    try {
      await farmerDataAPI.remove(currentUser?.farmer_id || currentUser?.email, id);
      toast.success('Record deleted');
      const farmerId = currentUser?.farmer_id || currentUser?.email;
      loadRecords(farmerId);
    } catch (e) {
      console.error(e);
      toast.error('Failed to delete');
    }
  };

  const uniqueCrops = Array.from(new Set(records.map(p => p.crop_name).filter(Boolean))).sort();
  const uniqueQualities = Array.from(new Set(records.map(p => p.quality_grade).filter(Boolean))).sort();

  const filtered = records.filter(record => {
    const matchesSearch = 
      searchQuery === '' ||
      record.crop_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.content?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.yield_month?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCrop = filterCrop === 'all' || record.crop_name === filterCrop;
    const matchesQuality = filterQuality === 'all' || record.quality_grade === filterQuality;
    return matchesSearch && matchesCrop && matchesQuality;
  });

  const sorted = [...filtered].sort((a, b) => {
    let comparison = 0;
    switch (sortField) {
      case 'date':
        comparison = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
        break;
      case 'yield':
        comparison = (a.yield_amount_kg || 0) - (b.yield_amount_kg || 0);
        break;
      case 'crop':
        comparison = (a.crop_name || '').localeCompare(b.crop_name || '');
        break;
    }
    return sortDirection === 'asc' ? comparison : -comparison;
  });

  const totalPages = Math.ceil(sorted.length / pageSize);
  const paginatedRecords = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterCrop, filterQuality, sortField, sortDirection]);

  const exportCSV = () => {
    try {
      const rows = [['ID','Crop','Month','Yield(kg)','Quality','Harvest Date','Created']];
      filtered.forEach((p) => {
        rows.push([
          p.id, p.crop_name || '', p.yield_month || '',
          String(p.yield_amount_kg ?? ''), p.quality_grade || '',
          p.harvest_date ? new Date(p.harvest_date).toLocaleDateString() : '',
          p.created_at || ''
        ]);
      });
      const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `farmer-data-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Exported successfully');
    } catch (e) {
      toast.error('Export failed');
    }
  };

  const toggleSort = (field: 'date' | 'yield' | 'crop') => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SiteHeader />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200 border-t-black mx-auto mb-4"></div>
              <p className="text-xl font-bold text-gray-900">Loading records...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!currentUser || currentUser.role !== 'farmer') {
    return (
      <div className="min-h-screen bg-gray-50">
        <SiteHeader />
        <div className="max-w-2xl mx-auto px-6 py-20 text-center">
          <div className="bg-white rounded-2xl p-12 shadow-sm border-2 border-black">
            <h2 className="text-3xl font-black text-black mb-4">
              {!currentUser ? 'Login Required' : 'Farmers Only'}
            </h2>
            <p className="text-gray-700 mb-8 text-lg">
              {!currentUser ? 'Please log in to access farm records.' : 'This page is for recording farm data.'}
            </p>
            <div className="flex items-center justify-center gap-4">
              <Link 
                to={!currentUser ? "/login" : "/yields-gallery"}
                className="px-8 py-3 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
              >
                {!currentUser ? 'Login' : 'View Gallery'}
              </Link>
              <Link 
                to={!currentUser ? "/" : "/dashboard"}
                className="px-8 py-3 bg-white text-black rounded-lg font-bold border-2 border-gray-300 hover:border-black transition-colors"
              >
                {!currentUser ? 'Go Home' : 'Dashboard'}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SiteHeader />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between mb-6 gap-3">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-all border border-gray-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="font-semibold text-gray-700">Back</span>
            </Link>
            <button
              onClick={() => navigate('/farmer/data/new')}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Plus className="w-5 h-5" />
              <span>New Record</span>
            </button>
          </div>

          {/* Stats Cards */}
          <div className="bg-white rounded-2xl shadow-sm border-2 border-black p-4 sm:p-6 md:p-8 mb-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 sm:mb-8 gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-black mb-2">Farm Records</h1>
                <p className="text-gray-600 text-sm sm:text-base md:text-lg">Comprehensive harvest data management</p>
              </div>
              <Package className="w-10 h-10 sm:w-12 sm:h-12 text-gray-900 flex-shrink-0" />
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
              <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <Package className="w-8 h-8 text-gray-900" />
                  <div className="text-right">
                    <div className="text-4xl font-black text-black">{records.length}</div>
                    <div className="text-sm font-bold text-gray-600 mt-1">Total Records</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <TrendingUp className="w-8 h-8 text-gray-900" />
                  <div className="text-right">
                    <div className="text-4xl font-black text-black">
                      {records.reduce((sum, r) => sum + (r.yield_amount_kg || 0), 0).toFixed(0)}
                    </div>
                    <div className="text-sm font-bold text-gray-600 mt-1">Total Yield (kg)</div>
                  </div>
                </div>
              </div>
              
              <div className="bg-gray-50 rounded-xl p-6 border-2 border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <Award className="w-8 h-8 text-gray-900" />
                  <div className="text-right">
                    <div className="text-4xl font-black text-black">{uniqueCrops.length}</div>
                    <div className="text-sm font-bold text-gray-600 mt-1">Crop Types</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 sm:gap-4 mb-4">
            <div className="sm:col-span-2 lg:col-span-4 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search crops, content, or month..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none transition-all font-medium"
              />
            </div>
            
            <div className="lg:col-span-2">
              <select
                value={filterCrop}
                onChange={(e) => setFilterCrop(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none bg-white font-semibold text-sm sm:text-base"
              >
                <option value="all">All Crops</option>
                {uniqueCrops.map(crop => (
                  <option key={crop} value={crop}>{crop}</option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={filterQuality}
                onChange={(e) => setFilterQuality(e.target.value)}
                className="w-full px-4 py-2.5 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-black focus:border-black outline-none bg-white font-semibold text-sm sm:text-base"
              >
                <option value="all">All Grades</option>
                {uniqueQualities.map(quality => (
                  <option key={quality} value={quality}>{quality}</option>
                ))}
              </select>
            </div>

            <div className="lg:col-span-2 flex gap-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`flex-1 p-2.5 rounded-lg font-bold transition-all ${viewMode === 'grid' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                <Grid3x3 className="w-5 h-5 mx-auto" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`flex-1 p-2.5 rounded-lg font-bold transition-all ${viewMode === 'list' ? 'bg-black text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
              >
                <List className="w-5 h-5 mx-auto" />
              </button>
            </div>
            
            <div className="sm:col-span-2 lg:col-span-2">
              <button
                onClick={exportCSV}
                disabled={filtered.length === 0}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              >
                <Download className="w-5 h-5" />
                <span className="hidden sm:inline">Export CSV</span>
                <span className="sm:hidden">Export</span>
              </button>
            </div>
          </div>

          {/* Sort Options */}
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-bold text-gray-700">Sort:</span>
            {[
              { field: 'date' as const, label: 'Date', icon: Calendar },
              { field: 'yield' as const, label: 'Yield', icon: TrendingUp },
              { field: 'crop' as const, label: 'Crop', icon: Leaf }
            ].map(({ field, label, icon: Icon }) => (
              <button
                key={field}
                onClick={() => toggleSort(field)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg font-bold text-sm transition-all ${
                  sortField === field
                    ? 'bg-black text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
                {sortField === field && (
                  sortDirection === 'asc' ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Records Display */}
        {paginatedRecords.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm border-2 border-black p-16 text-center">
            <Package className="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-2xl font-black text-black mb-3">No Records Found</h3>
            <p className="text-gray-600 mb-6 text-lg">
              {searchQuery || filterCrop !== 'all' || filterQuality !== 'all' ? 'Try adjusting your filters' : 'Start by creating your first record'}
            </p>
            {!searchQuery && filterCrop === 'all' && filterQuality === 'all' && (
              <button
                onClick={() => navigate('/farmer/data/new')}
                className="inline-flex items-center gap-2 px-8 py-3 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Create First Record
              </button>
            )}
          </div>
        ) : viewMode === 'grid' ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {paginatedRecords.map((record) => (
                <div
                  key={record.id}
                  className="bg-white rounded-xl shadow-sm hover:shadow-lg border-2 border-gray-200 hover:border-black overflow-hidden transition-all"
                >
                  {/* Card Header */}
                  <div className="bg-gray-900 p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <h3 className="text-2xl font-black text-white mb-2">{record.crop_name || 'Unknown Crop'}</h3>
                        {record.quality_grade && (
                          <span className="inline-block px-3 py-1 bg-white/20 text-white text-xs font-bold rounded-full border border-white/30">
                            {record.quality_grade}
                          </span>
                        )}
                      </div>
                      <Award className="w-8 h-8 text-white/80" />
                    </div>
                    
                    <div className="bg-white/10 rounded-lg p-4 border border-white/20">
                      <div className="text-4xl font-black text-white mb-1">{record.yield_amount_kg || 0}</div>
                      <div className="text-sm font-bold text-white/80">kg harvested</div>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6">
                    <div className="space-y-3 mb-6">
                      {record.harvest_date && (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-gray-900" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-gray-500">Harvest Date</div>
                            <div className="font-bold text-gray-900">{new Date(record.harvest_date).toLocaleDateString()}</div>
                          </div>
                        </div>
                      )}
                      
                      {record.yield_month && (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <TrendingUp className="w-5 h-5 text-gray-900" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-gray-500">Yield Month</div>
                            <div className="font-bold text-gray-900">{record.yield_month}</div>
                          </div>
                        </div>
                      )}

                      {record.created_at && (
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-gray-900" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-bold text-gray-500">Created</div>
                            <div className="font-bold text-gray-900">{new Date(record.created_at).toLocaleDateString()}</div>
                          </div>
                        </div>
                      )}

                      {record.content && (
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="text-xs font-bold text-gray-500 mb-1">Notes</div>
                          <div className="text-sm text-gray-700 line-clamp-2">{record.content}</div>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/farmer/data/${record.id}/edit`)}
                        className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="px-4 py-2.5 bg-gray-100 text-gray-900 rounded-lg font-bold hover:bg-red-600 hover:text-white border-2 border-gray-200 hover:border-red-600 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border-2 border-gray-200 overflow-hidden mb-8">
            <div className="divide-y-2 divide-gray-100">
              {paginatedRecords.map((record) => (
                <div
                  key={record.id}
                  className="p-6 hover:bg-gray-50 transition-all"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-xl bg-gray-900 flex items-center justify-center flex-shrink-0">
                      <Leaf className="w-8 h-8 text-white" />
                    </div>
                    
                    <div className="flex-1 min-w-0 grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <h3 className="text-lg font-black text-black mb-1">{record.crop_name || 'Unknown'}</h3>
                        {record.quality_grade && (
                          <span className="inline-block px-2 py-0.5 bg-gray-900 text-white text-xs font-bold rounded">
                            {record.quality_grade}
                          </span>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-bold text-gray-500 mb-1">Yield</div>
                        <div className="text-2xl font-black text-black">{record.yield_amount_kg || 0} kg</div>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-gray-500 mb-1">Month</div>
                        <div className="font-bold text-gray-900">{record.yield_month || 'N/A'}</div>
                        {record.harvest_date && (
                          <div className="text-sm text-gray-600">{new Date(record.harvest_date).toLocaleDateString()}</div>
                        )}
                      </div>

                      <div>
                        <div className="text-xs font-bold text-gray-500 mb-1">Created</div>
                        <div className="font-bold text-gray-900">
                          {record.created_at ? new Date(record.created_at).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        onClick={() => navigate(`/farmer/data/${record.id}/edit`)}
                        className="px-4 py-2 bg-black text-white rounded-lg font-bold hover:bg-gray-800 transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(record.id)}
                        className="px-4 py-2 bg-gray-100 text-gray-900 rounded-lg font-bold hover:bg-red-600 hover:text-white border-2 border-gray-200 hover:border-red-600 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {record.content && (
                    <div className="mt-4 ml-22 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="text-xs font-bold text-gray-500 mb-1">Notes</div>
                      <div className="text-sm text-gray-700">{record.content}</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between bg-white rounded-xl shadow-sm border-2 border-gray-200 px-4 sm:px-6 py-4 gap-4">
            <div className="text-xs sm:text-sm font-bold text-gray-700 text-center sm:text-left">
              Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, sorted.length)} of {sorted.length}
            </div>
            
            <div className="flex items-center gap-2 w-full sm:w-auto justify-center">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="inline-flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-white border-2 border-gray-200 rounded-lg font-bold hover:bg-gray-50 hover:border-black transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200 text-sm sm:text-base"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden xs:inline">Previous</span>
                <span className="xs:hidden">Prev</span>
              </button>
              
              <div className="px-4 sm:px-6 py-2 bg-black text-white rounded-lg font-black text-sm sm:text-base whitespace-nowrap">
                {currentPage} / {totalPages}
              </div>
              
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="inline-flex items-center justify-center gap-1 sm:gap-2 px-3 sm:px-4 py-2 bg-white border-2 border-gray-200 rounded-lg font-bold hover:bg-gray-50 hover:border-black transition-all disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:border-gray-200 text-sm sm:text-base"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default FarmerDataPage;
