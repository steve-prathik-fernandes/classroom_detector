import React, { useRef, useEffect, useState, useCallback } from 'react';

const VideoFeed = ({ detectionData }) => {
  const canvasRef = useRef(null);
  const [videoStream, setVideoStream] = useState(null);
  const [isVideoActive, setIsVideoActive] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    // Start video stream
    const startVideo = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          }
        });
        setVideoStream(stream);
        setIsVideoActive(true);
      } catch (error) {
        console.error('Error accessing camera:', error);
        setIsVideoActive(false);
      }
    };

    startVideo();

    return () => {
      if (videoStream) {
        videoStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const drawFrame = useCallback(() => {
    if (!canvasRef.current || !videoStream || !detectionData) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const video = document.createElement('video');
    
    video.srcObject = videoStream;
    video.play();

    const animate = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        // Set canvas size to match video
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        // Draw video frame
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        // Draw detection boxes
        if (detectionData.detections) {
          detectionData.detections.forEach((detection, index) => {
            const [x1, y1, x2, y2] = detection.bbox;
            const confidence = detection.confidence;
            
            // Draw bounding box
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 3;
            ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
            
            // Draw confidence label
            ctx.fillStyle = '#22c55e';
            ctx.font = '16px Arial';
            ctx.fillText(
              `Person: ${(confidence * 100).toFixed(1)}%`,
              x1, y1 - 10
            );
            
            // Draw center point
            const centerX = (x1 + x2) / 2;
            const centerY = (y1 + y2) / 2;
            ctx.fillStyle = '#3b82f6';
            ctx.beginPath();
            ctx.arc(centerX, centerY, 4, 0, 2 * Math.PI);
            ctx.fill();
          });
        }
        
        // Draw total count
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 24px Arial';
        ctx.fillText(
          `Students: ${detectionData.student_count}`,
          20, 40
        );
      }
      
      requestAnimationFrame(animate);
    };

    animate();
  }, [videoStream, detectionData]);

  useEffect(() => {
    drawFrame();
  }, [drawFrame]);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-2xl font-semibold text-gray-700 mb-4">
          Live Video Feed
        </h2>
        
        {!isVideoActive ? (
          <div className="bg-gray-100 rounded-lg p-8 text-center">
            <div className="text-6xl mb-4">📹</div>
            <h3 className="text-lg font-medium text-gray-700 mb-2">
              Camera Access Required
            </h3>
            <p className="text-gray-500">
              Please allow camera access to view the live video feed with detection overlays.
            </p>
          </div>
        ) : (
          <div className="relative">
            <canvas
              ref={canvasRef}
              className="w-full max-w-4xl mx-auto border rounded-lg shadow-sm"
              style={{ maxHeight: '70vh' }}
            />
            
            {/* Detection Info Overlay */}
            {detectionData && (
              <div className="absolute top-4 right-4 bg-black bg-opacity-75 text-white p-4 rounded-lg">
                <div className="text-sm">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="w-3 h-3 bg-success-500 rounded-full animate-pulse-live"></span>
                    <span>Live Detection</span>
                  </div>
                  <div className="text-2xl font-bold">
                    {detectionData.student_count}
                  </div>
                  <div className="text-xs text-gray-300">
                    students detected
                  </div>
                  <div className="text-xs text-gray-300 mt-1">
                    Confidence: {(detectionData.confidence * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detection Details */}
      {detectionData && detectionData.detections && (
        <div className="bg-white rounded-xl shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">
            Detection Details
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {detectionData.detections.map((detection, index) => (
              <div
                key={index}
                className="bg-gray-50 rounded-lg p-4 border"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-700">
                    Person {index + 1}
                  </span>
                  <span className="text-sm text-gray-500">
                    #{index + 1}
                  </span>
                </div>
                
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Confidence:</span>
                    <span className="font-medium">
                      {(detection.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Position:</span>
                    <span className="font-medium">
                      ({detection.center[0]}, {detection.center[1]})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Area:</span>
                    <span className="font-medium">
                      {detection.area.toFixed(0)} px²
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {detectionData.detections.length === 0 && (
            <div className="text-center text-gray-500 py-8">
              <div className="text-4xl mb-2">👥</div>
              <p>No students currently detected</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoFeed;
