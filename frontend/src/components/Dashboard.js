import React from 'react';

const Dashboard = ({
  currentCount,
  isDetecting,
  isConnected,
  onStartDetection,
  onStopDetection,
  detectionData
}) => {
  const getCountColor = (count) => {
    if (count === 0) return 'text-gray-500';
    if (count <= 5) return 'text-success-600';
    if (count <= 15) return 'text-primary-600';
    if (count <= 30) return 'text-yellow-600';
    return 'text-danger-600';
  };

  const getCountMessage = (count) => {
    if (count === 0) return 'No students detected';
    if (count === 1) return '1 student present';
    return `${count} students present`;
  };

  return (
    <div className="space-y-6">
      {/* Main Count Display */}
      <div className="bg-white rounded-xl shadow-sm border p-8">
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-gray-700 mb-4">
            Current Student Count
          </h2>
          
          <div className="mb-6">
            <div className={`text-8xl font-bold ${getCountColor(currentCount)}`}>
              {currentCount}
            </div>
            <p className="text-lg text-gray-600 mt-2">
              {getCountMessage(currentCount)}
            </p>
          </div>

          {/* Control Buttons */}
          <div className="flex justify-center space-x-4">
            {!isDetecting ? (
              <button
                onClick={onStartDetection}
                disabled={!isConnected}
                className={`px-8 py-3 rounded-lg font-medium transition-colors ${
                  isConnected
                    ? 'bg-success-600 hover:bg-success-700 text-white'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                <span className="mr-2">▶️</span>
                Start Detection
              </button>
            ) : (
              <button
                onClick={onStopDetection}
                className="px-8 py-3 bg-danger-600 hover:bg-danger-700 text-white rounded-lg font-medium transition-colors"
              >
                <span className="mr-2">⏹️</span>
                Stop Detection
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Detection Details */}
      {detectionData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Confidence */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Detection Confidence
              </h3>
              <span className="text-2xl">🎯</span>
            </div>
            <div className="text-3xl font-bold text-primary-600">
              {(detectionData.confidence * 100).toFixed(1)}%
            </div>
            <div className="mt-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${detectionData.confidence * 100}%` }}
                ></div>
              </div>
            </div>
          </div>

          {/* Last Update */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Last Update
              </h3>
              <span className="text-2xl">⏰</span>
            </div>
            <div className="text-lg font-medium text-gray-900">
              {detectionData.timestamp
                ? new Date(detectionData.timestamp).toLocaleTimeString()
                : 'N/A'}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {detectionData.timestamp
                ? new Date(detectionData.timestamp).toLocaleDateString()
                : ''}
            </div>
          </div>

          {/* Detection Status */}
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-700">
                Status
              </h3>
              <span className="text-2xl">
                {isDetecting ? '🟢' : '🔴'}
              </span>
            </div>
            <div className="text-lg font-medium text-gray-900">
              {isDetecting ? 'Active' : 'Inactive'}
            </div>
            <div className="text-sm text-gray-500 mt-1">
              {isDetecting ? 'Detection running' : 'Detection stopped'}
            </div>
          </div>
        </div>
      )}

      {/* Connection Status */}
      {!isConnected && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <span className="text-yellow-600 text-xl mr-3">⚠️</span>
            <div>
              <h3 className="text-yellow-800 font-medium">
                Connection Lost
              </h3>
              <p className="text-yellow-700 text-sm">
                Unable to connect to the detection server. Please check your connection and try again.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-blue-800 mb-3">
          How to Use
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
          <div>
            <p className="font-medium mb-2">1. Camera Setup</p>
            <p>Ensure your camera is connected and accessible. The system will use your default camera.</p>
          </div>
          <div>
            <p className="font-medium mb-2">2. Start Detection</p>
            <p>Click "Start Detection" to begin real-time student counting. The system will process video frames every second.</p>
          </div>
          <div>
            <p className="font-medium mb-2">3. Monitor Results</p>
            <p>Watch the live count updates and view detailed statistics in the other tabs.</p>
          </div>
          <div>
            <p className="font-medium mb-2">4. Stop Detection</p>
            <p>Click "Stop Detection" when you're done. All data is automatically saved to the database.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
