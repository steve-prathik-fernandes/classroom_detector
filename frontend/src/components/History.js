import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filteredHistory, setFilteredHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [countFilter, setCountFilter] = useState('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/history');
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterHistory = useCallback(() => {
    let filtered = [...history];

    // Search by session ID
    if (searchTerm) {
      filtered = filtered.filter(record =>
        record.session_id.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by date
    if (dateFilter) {
      filtered = filtered.filter(record =>
        record.timestamp.startsWith(dateFilter)
      );
    }

    // Filter by student count
    if (countFilter) {
      const count = parseInt(countFilter);
      if (!isNaN(count)) {
        filtered = filtered.filter(record => record.student_count === count);
      }
    }

    setFilteredHistory(filtered);
  }, [history, searchTerm, dateFilter, countFilter]);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    filterHistory();
  }, [filterHistory]);

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Student Count', 'Confidence', 'Session ID'];
    const csvContent = [
      headers.join(','),
      ...filteredHistory.map(record => [
        record.timestamp,
        record.student_count,
        record.confidence,
        record.session_id
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `detection_history_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getConfidenceColor = (confidence) => {
    const percentage = confidence * 100;
    if (percentage >= 80) return 'text-success-600';
    if (percentage >= 60) return 'text-yellow-600';
    if (percentage >= 40) return 'text-orange-600';
    return 'text-danger-600';
  };

  const getCountColor = (count) => {
    if (count === 0) return 'text-gray-500';
    if (count <= 5) return 'text-success-600';
    if (count <= 15) return 'text-primary-600';
    if (count <= 30) return 'text-yellow-600';
    return 'text-danger-600';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-700">
            Detection History
          </h2>
          <button
            onClick={exportToCSV}
            className="px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
          >
            📥 Export CSV
          </button>
        </div>
        
        <p className="text-gray-600">
          View and analyze all detection records. Use filters to find specific data.
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Filters
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Search Session ID
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter session ID..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Date
            </label>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Student Count
            </label>
            <input
              type="number"
              value={countFilter}
              onChange={(e) => setCountFilter(e.target.value)}
              placeholder="Enter count..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            Showing {filteredHistory.length} of {history.length} records
          </div>
          
          <div className="flex space-x-2">
            <button
              onClick={() => {
                setSearchTerm('');
                setDateFilter('');
                setCountFilter('');
              }}
              className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800 border border-gray-300 rounded-lg transition-colors"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* History Table */}
      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Timestamp
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Session ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredHistory.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500">
                    <div className="text-4xl mb-2">📋</div>
                    <p>No records found</p>
                    <p className="text-sm">Try adjusting your filters</p>
                  </td>
                </tr>
              ) : (
                filteredHistory.map((record, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div>
                        <div className="font-medium">
                          {new Date(record.timestamp).toLocaleDateString()}
                        </div>
                        <div className="text-gray-500">
                          {new Date(record.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`text-lg font-bold ${getCountColor(record.student_count)}`}>
                        {record.student_count}
                      </span>
                      <span className="text-sm text-gray-500 ml-1">students</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <span className={`font-medium ${getConfidenceColor(record.confidence)}`}>
                          {(record.confidence * 100).toFixed(1)}%
                        </span>
                        <div className="ml-2 w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${
                              record.confidence >= 0.8 ? 'bg-success-500' :
                              record.confidence >= 0.6 ? 'bg-yellow-500' :
                              record.confidence >= 0.4 ? 'bg-orange-500' : 'bg-danger-500'
                            }`}
                            style={{ width: `${record.confidence * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <code className="bg-gray-100 px-2 py-1 rounded text-xs">
                        {record.session_id}
                      </code>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <button
                        onClick={() => {
                          // Copy to clipboard
                          navigator.clipboard.writeText(JSON.stringify(record, null, 2));
                        }}
                        className="text-primary-600 hover:text-primary-800 transition-colors"
                        title="Copy record details"
                      >
                        📋 Copy
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Stats */}
      {filteredHistory.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="text-2xl font-bold text-primary-600">
              {filteredHistory.length}
            </div>
            <div className="text-sm text-gray-500">Total Records</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="text-2xl font-bold text-success-600">
              {Math.round(
                filteredHistory.reduce((sum, record) => sum + record.student_count, 0) / filteredHistory.length
              )}
            </div>
            <div className="text-sm text-gray-500">Average Count</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="text-2xl font-bold text-yellow-600">
              {Math.max(...filteredHistory.map(record => record.student_count))}
            </div>
            <div className="text-sm text-gray-500">Maximum Count</div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="text-2xl font-bold text-gray-600">
              {Math.min(...filteredHistory.map(record => record.student_count))}
            </div>
            <div className="text-sm text-gray-500">Minimum Count</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default History;
