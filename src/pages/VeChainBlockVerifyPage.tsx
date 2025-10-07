import { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft,
  Search, 
  ExternalLink, 
  Activity, 
  Clock, 
  CheckCircle, 
  Hash,
  Layers,
  Globe,
  TrendingUp,
  Database,
  Shield
} from 'lucide-react';

interface BlockchainData {
  blockHeight: number;
  totalTransactions: number;
  networkHashRate: string;
  activeNodes: number;
  avgBlockTime: string;
  latestBlock: string;
}

interface Transaction {
  hash: string;
  blockNumber: number;
  timestamp: string;
  type: string;
  status: 'success' | 'pending' | 'failed';
  productId: string;
  farmer: string;
}

export default function VeChainBlockVerifyPage() {
  const [searchHash, setSearchHash] = useState('');
  const [loading, setLoading] = useState(false);

  const [blockchainData] = useState<BlockchainData>({
    blockHeight: 15847692,
    totalTransactions: 2847563,
    networkHashRate: '2.5 TH/s',
    activeNodes: 127,
    avgBlockTime: '10.2s',
    latestBlock: '0x00ef2a5f8b9c7d6e3a1b4c8f7e2d9a6b5c4e8f7a3b6c9d2e5f8a1b4c7e0d3a6b'
  });

  const [recentTransactions] = useState<Transaction[]>([
    {
      hash: '0x742d35cc2c5e4c2bb12ca5f8c39b7b7b8e8a2c5f4b2e1d9c8b7a6f5e4d3c2b1a',
      blockNumber: 15847692,
      timestamp: '2024-01-15T10:30:00Z',
      type: 'Product Registration',
      status: 'success',
      productId: 'KH24001',
      farmer: 'Ravi Kumar'
    },
    {
      hash: '0x8a3f29bc4d6e7f2a1b9c8d7e6f5a4b3c2d1e9f8a7b6c5d4e3f2a1b9c8d7e6f5',
      blockNumber: 15847691,
      timestamp: '2024-01-20T14:45:00Z',
      type: 'Product Verification',
      status: 'success',
      productId: 'KH24002',
      farmer: 'Priya Nair'
    },
    {
      hash: '0x1e9f8a7b6c5d4e3f2a1b9c8d7e6f5a4b3c2d1e9f8a7b6c5d4e3f2a1b9c8d7e6',
      blockNumber: 15847690,
      timestamp: '2024-01-18T09:15:00Z',
      type: 'Quality Update',
      status: 'success',
      productId: 'KH24003',
      farmer: 'Suresh Menon'
    },
    {
      hash: '0x2f1a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0',
      blockNumber: 15847689,
      timestamp: '2024-01-22T16:20:00Z',
      type: 'Batch Creation',
      status: 'pending',
      productId: 'KH24004',
      farmer: 'Lakshmi Devi'
    }
  ]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchHash.trim()) return;

    setLoading(true);
    // Simulate blockchain search
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoading(false);
    
    // Open VeChain explorer in new tab
    window.open(`https://explore.vechain.org/transactions/${searchHash}`, '_blank');
  };

  const StatCard = ({ icon: Icon, title, value, color }: {
    icon: any;
    title: string;
    value: string | number;
    color: string;
  }) => (
    <div className="bg-white rounded-xl p-6 shadow-sm border">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-800 text-sm font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center space-x-4">
            <Link 
              to="/"
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-gray-800" />
            </Link>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
                <Layers className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">VeChain Explorer</h1>
                <p className="text-sm text-gray-800">Blockchain verification & monitoring</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Page Header */}
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-indigo-100 rounded-xl flex items-center justify-center mx-auto mb-4">
            <Layers className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">VeChain Blockchain Explorer</h1>
          <p className="text-xl text-gray-800 max-w-2xl mx-auto">
            Monitor blockchain transactions and verify product authenticity on the VeChain network
          </p>
        </div>

        {/* Blockchain Search */}
        <div className="bg-white rounded-2xl shadow-lg border p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Transaction Search</h2>
          <form onSubmit={handleSearch} className="space-y-4">
            <div>
              <label className="block text-gray-700 font-medium mb-2">
                <Hash className="w-5 h-5 inline mr-2 text-indigo-600" />
                Transaction Hash or Block Number
              </label>
              <input
                type="text"
                value={searchHash}
                onChange={(e) => setSearchHash(e.target.value)}
                placeholder="Enter transaction hash or block number"
                className="w-full"
              />
            </div>
            
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={loading}
                className="btn btn-primary flex items-center space-x-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="animate-spin w-5 h-5 border-2 border-white border-t-transparent rounded-full"></div>
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    <span>Search Blockchain</span>
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={() => setSearchHash('0x742d35cc2c5e4c2bb12ca5f8c39b7b7b8e8a2c5f4b2e1d9c8b7a6f5e4d3c2b1a')}
                className="btn btn-secondary"
              >
                Try Sample Hash
              </button>
            </div>
          </form>
        </div>

        {/* Network Statistics */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Network Statistics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <StatCard
              icon={Layers}
              title="Block Height"
              value={blockchainData.blockHeight.toLocaleString()}
              color="bg-blue-500"
            />
            <StatCard
              icon={Database}
              title="Total Transactions"
              value={blockchainData.totalTransactions.toLocaleString()}
              color="bg-emerald-500"
            />
            <StatCard
              icon={TrendingUp}
              title="Network Hash Rate"
              value={blockchainData.networkHashRate}
              color="bg-purple-500"
            />
            <StatCard
              icon={Globe}
              title="Active Nodes"
              value={blockchainData.activeNodes}
              color="bg-orange-500"
            />
            <StatCard
              icon={Clock}
              title="Avg Block Time"
              value={blockchainData.avgBlockTime}
              color="bg-indigo-500"
            />
            <StatCard
              icon={Activity}
              title="Network Status"
              value="Online"
              color="bg-green-500"
            />
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="bg-white rounded-2xl shadow-lg border overflow-hidden mb-8">
          <div className="px-8 py-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Recent Blockchain Transactions</h2>
              <a
                href="https://explore.vechain.org"
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary text-sm flex items-center space-x-2"
              >
                <ExternalLink className="w-4 h-4" />
                <span>View on VeChain Explorer</span>
              </a>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">
                    Transaction Hash
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Block
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-800 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {recentTransactions.map((tx) => (
                  <tr key={tx.hash} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <Hash className="w-4 h-4 text-gray-700 mr-2" />
                        <span className="font-mono text-sm text-gray-900">
                          {tx.hash.substring(0, 20)}...
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      #{tx.blockNumber.toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                        {tx.type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{tx.productId}</div>
                        <div className="text-sm text-gray-500">{tx.farmer}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(tx.timestamp).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        tx.status === 'success' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : tx.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {tx.status === 'success' && <CheckCircle className="w-3 h-3 mr-1" />}
                        {tx.status === 'pending' && <Clock className="w-3 h-3 mr-1" />}
                        {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Latest Block Information */}
        <div className="bg-white rounded-2xl shadow-lg border p-8 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
            <Layers className="w-6 h-6 mr-2 text-indigo-600" />
            Latest Block Information
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Block Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Block Number:</span>
                  <span className="font-mono text-gray-900">#{blockchainData.blockHeight}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Block Time:</span>
                  <span className="text-gray-900">{blockchainData.avgBlockTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Network Nodes:</span>
                  <span className="text-gray-900">{blockchainData.activeNodes} active</span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-bold text-gray-900 mb-4">Block Hash</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-mono text-sm text-gray-900 break-all">
                  {blockchainData.latestBlock}
                </p>
              </div>
              <div className="mt-4">
                <a
                  href={`https://explore.vechain.org/blocks/${blockchainData.blockHeight}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>View Block on VeChain Explorer</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: Shield,
              title: "Immutable Records",
              description: "All transactions are permanently recorded on VeChain blockchain"
            },
            {
              icon: Globe,
              title: "Global Verification",
              description: "Verify product authenticity from anywhere in the world"
            },
            {
              icon: Activity,
              title: "Real-time Tracking",
              description: "Monitor blockchain activity and transaction status live"
            }
          ].map((benefit, index) => (
            <div key={index} className="bg-white rounded-xl p-6 text-center shadow-sm border">
              <benefit.icon className="w-10 h-10 mx-auto mb-4 text-indigo-600" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">{benefit.title}</h3>
              <p className="text-gray-600">{benefit.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}