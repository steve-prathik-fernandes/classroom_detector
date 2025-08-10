import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import VideoFeed from './components/VideoFeed';
import Statistics from './components/Statistics';
import History from './components/History';
import Header from './components/Header';

function App() {
  // eslint-disable-next-line no-unused-vars
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [currentCount, setCurrentCount] = useState(0);
  const [detectionData, setDetectionData] = useState(null);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io('http://localhost:5001');
    setSocket(newSocket);

    newSocket.on('connect', () => {
      setIsConnected(true);
      console.log('Connected to server');
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
      console.log('Disconnected from server');
    });

    newSocket.on('detection_update', (data) => {
      setDetectionData(data);
      setCurrentCount(data.student_count);
    });

    // Check initial status
    checkStatus();

    return () => {
      newSocket.close();
    };
  }, []);

  const checkStatus = async () => {
    try {
      const response = await axios.get('/api/status');
      setIsDetecting(response.data.is_detecting);
    } catch (error) {
      console.error('Error checking status:', error);
    }
  };

  const startDetection = async () => {
    try {
      await axios.post('/api/start');
      setIsDetecting(true);
    } catch (error) {
      console.error('Error starting detection:', error);
    }
  };

  const stopDetection = async () => {
    try {
      await axios.post('/api/stop');
      setIsDetecting(false);
    } catch (error) {
      console.error('Error stopping detection:', error);
    }
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            currentCount={currentCount}
            isDetecting={isDetecting}
            isConnected={isConnected}
            onStartDetection={startDetection}
            onStopDetection={stopDetection}
            detectionData={detectionData}
          />
        );
      case 'video':
        return <VideoFeed detectionData={detectionData} />;
      case 'statistics':
        return <Statistics />;
      case 'history':
        return <History />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        isConnected={isConnected} 
        isDetecting={isDetecting}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />
      
      <main className="container mx-auto px-4 py-6">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;
