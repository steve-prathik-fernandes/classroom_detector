import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeRange] = useState('today');

  useEffect(() => {
    fetchData();
  }, [timeRange]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [statsResponse, historyResponse] = await Promise.all([
        axios.get('/api/stats'),
        axios.get('/api/history')
      ]);
      
      setStats(statsResponse.data);
      setHistory(historyResponse.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    } finally {
      setLoading(false);
    }
  };

  const processHistoryData = () => {
    if (!history.length) return { labels: [], datasets: [] };

    // Group by hour for today's data
    const hourlyData = {};
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    history.forEach(record => {
      if (record.timestamp.startsWith(today)) {
        const hour = record.timestamp.split(' ')[1].split(':')[0];
        if (!hourlyData[hour]) {
          hourlyData[hour] = [];
        }
        hourlyData[hour].push(record.student_count);
      }
    });

    const labels = Object.keys(hourlyData).sort();
    const data = labels.map(hour => {
      const counts = hourlyData[hour];
      return Math.round(counts.reduce((a, b) => a + b, 0) / counts.length);
    });

    return {
      labels: labels.map(hour => `${hour}:00`),
      datasets: [
        {
          label: 'Average Students per Hour',
          data: data,
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
        },
      ],
    };
  };

  const getCountDistribution = () => {
    if (!history.length) return { labels: [], datasets: [] };

    const distribution = {};
    history.forEach(record => {
      const count = record.student_count;
      distribution[count] = (distribution[count] || 0) + 1;
    });

    const labels = Object.keys(distribution).sort((a, b) => parseInt(a) - parseInt(b));
    const data = labels.map(count => distribution[count]);

    return {
      labels: labels.map(count => `${count} students`),
      datasets: [
        {
          data: data,
          backgroundColor: [
            '#ef4444',
            '#f97316',
            '#eab308',
            '#22c55e',
            '#3b82f6',
            '#8b5cf6',
            '#ec4899',
          ],
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  };

  const getConfidenceStats = () => {
    if (!history.length) return { labels: [], datasets: [] };

    const confidenceRanges = {
      '0-25%': 0,
      '26-50%': 0,
      '51-75%': 0,
      '76-100%': 0,
    };

    history.forEach(record => {
      const confidence = record.confidence * 100;
      if (confidence <= 25) confidenceRanges['0-25%']++;
      else if (confidence <= 50) confidenceRanges['26-50%']++;
      else if (confidence <= 75) confidenceRanges['51-75%']++;
      else confidenceRanges['76-100%']++;
    });

    return {
      labels: Object.keys(confidenceRanges),
      datasets: [
        {
          label: 'Detection Confidence Distribution',
          data: Object.values(confidenceRanges),
          backgroundColor: [
            'rgba(239, 68, 68, 0.8)',
            'rgba(249, 115, 22, 0.8)',
            'rgba(234, 179, 8, 0.8)',
            'rgba(34, 197, 94, 0.8)',
          ],
          borderColor: [
            'rgb(239, 68, 68)',
            'rgb(249, 115, 22)',
            'rgb(234, 179, 8)',
            'rgb(34, 197, 94)',
          ],
          borderWidth: 1,
        },
      ],
    };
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
      {/* Summary Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Total Detections
              </h3>
              <span className="text-2xl">📊</span>
            </div>
            <div className="text-3xl font-bold text-primary-600">
              {stats.total_detections}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Today's detections
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Average Students
              </h3>
              <span className="text-2xl">👥</span>
            </div>
            <div className="text-3xl font-bold text-success-600">
              {stats.average_students}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Per detection
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Maximum Students
              </h3>
              <span className="text-2xl">📈</span>
            </div>
            <div className="text-3xl font-bold text-yellow-600">
              {stats.max_students}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Peak occupancy
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Minimum Students
              </h3>
              <span className="text-2xl">📉</span>
            </div>
            <div className="text-3xl font-bold text-gray-600">
              {stats.min_students}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              Lowest occupancy
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Count Over Time */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            Student Count Over Time
          </h3>
          <Line
            data={processHistoryData()}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'top',
                },
                title: {
                  display: true,
                  text: 'Hourly Average Student Count',
                },
              },
              scales: {
                y: {
                  beginAtZero: true,
                  title: {
                    display: true,
                    text: 'Number of Students',
                  },
                },
                x: {
                  title: {
                    display: true,
                    text: 'Time (Hour)',
                  },
                },
              },
            }}
          />
        </div>

        {/* Count Distribution */}
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            Student Count Distribution
          </h3>
          <Doughnut
            data={getCountDistribution()}
            options={{
              responsive: true,
              plugins: {
                legend: {
                  position: 'bottom',
                },
                title: {
                  display: true,
                  text: 'Frequency of Different Student Counts',
                },
              },
            }}
          />
        </div>
      </div>

      {/* Confidence Distribution */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Detection Confidence Distribution
        </h3>
        <Bar
          data={getConfidenceStats()}
          options={{
            responsive: true,
            plugins: {
              legend: {
                display: false,
              },
              title: {
                display: true,
                text: 'Distribution of Detection Confidence Levels',
              },
            },
            scales: {
              y: {
                beginAtZero: true,
                title: {
                  display: true,
                  text: 'Number of Detections',
                },
              },
              x: {
                title: {
                  display: true,
                  text: 'Confidence Range',
                },
              },
            },
          }}
        />
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Recent Detection Activity
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Student Count
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Session
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {history.slice(0, 10).map((record, index) => (
                <tr key={index}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {new Date(record.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {record.student_count}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {(record.confidence * 100).toFixed(1)}%
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {record.session_id}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
