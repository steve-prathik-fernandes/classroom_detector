from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_socketio import SocketIO, emit
import cv2
import threading
import time
import sqlite3
from datetime import datetime
import os
from detector import PersonDetector

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
CORS(app)
socketio = SocketIO(app, cors_allowed_origins="*")

# Global variables
detector = None
camera = None
is_detecting = False
detection_thread = None

def init_database():
    """Initialize SQLite database"""
    conn = sqlite3.connect('detections.db')
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS detections (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            student_count INTEGER,
            confidence REAL,
            session_id TEXT
        )
    ''')
    conn.commit()
    conn.close()

def save_detection(student_count, confidence, session_id):
    """Save detection data to database"""
    conn = sqlite3.connect('detections.db')
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO detections (student_count, confidence, session_id)
        VALUES (?, ?, ?)
    ''', (student_count, confidence, session_id))
    conn.commit()
    conn.close()

def detection_loop():
    """Main detection loop running in a separate thread"""
    global is_detecting, camera, detector
    
    if not camera or not detector:
        return
    
    session_id = datetime.now().strftime("%Y%m%d_%H%M%S")
    
    while is_detecting:
        ret, frame = camera.read()
        if not ret:
            continue
            
        # Run detection
        results = detector.detect(frame)
        student_count = len(results)
        
        # Calculate average confidence
        confidence = 0.0
        if results:
            confidence = sum([result['confidence'] for result in results]) / len(results)
        
        # Save to database
        save_detection(student_count, confidence, session_id)
        
        # Emit to frontend
        detection_data = {
            'student_count': student_count,
            'confidence': confidence,
            'timestamp': datetime.now().isoformat(),
            'detections': results
        }
        socketio.emit('detection_update', detection_data)
        
        time.sleep(1)  # Process every second

@app.route('/api/status', methods=['GET'])
def get_status():
    """Get current detection status"""
    return jsonify({
        'is_detecting': is_detecting,
        'camera_connected': camera is not None and camera.isOpened()
    })

@app.route('/api/start', methods=['POST'])
def start_detection():
    """Start person detection"""
    global is_detecting, camera, detector, detection_thread
    
    if is_detecting:
        return jsonify({'error': 'Detection already running'}), 400
    
    try:
        # Initialize camera
        camera = cv2.VideoCapture(0)  # Use default camera
        if not camera.isOpened():
            return jsonify({'error': 'Could not open camera'}), 500
        
        # Initialize detector
        detector = PersonDetector()
        
        # Start detection thread
        is_detecting = True
        detection_thread = threading.Thread(target=detection_loop)
        detection_thread.daemon = True
        detection_thread.start()
        
        return jsonify({'message': 'Detection started successfully'})
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stop', methods=['POST'])
def stop_detection():
    """Stop person detection"""
    global is_detecting, camera, detection_thread
    
    is_detecting = False
    
    if detection_thread:
        detection_thread.join(timeout=2)
    
    if camera:
        camera.release()
    
    return jsonify({'message': 'Detection stopped successfully'})

@app.route('/api/history', methods=['GET'])
def get_history():
    """Get detection history"""
    try:
        conn = sqlite3.connect('detections.db')
        cursor = conn.cursor()
        
        # Get last 100 detections
        cursor.execute('''
            SELECT timestamp, student_count, confidence, session_id
            FROM detections
            ORDER BY timestamp DESC
            LIMIT 100
        ''')
        
        rows = cursor.fetchall()
        history = []
        
        for row in rows:
            history.append({
                'timestamp': row[0],
                'student_count': row[1],
                'confidence': row[2],
                'session_id': row[3]
            })
        
        conn.close()
        return jsonify(history)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/stats', methods=['GET'])
def get_stats():
    """Get detection statistics"""
    try:
        conn = sqlite3.connect('detections.db')
        cursor = conn.cursor()
        
        # Get today's stats
        cursor.execute('''
            SELECT 
                COUNT(*) as total_detections,
                AVG(student_count) as avg_students,
                MAX(student_count) as max_students,
                MIN(student_count) as min_students
            FROM detections
            WHERE DATE(timestamp) = DATE('now')
        ''')
        
        row = cursor.fetchone()
        stats = {
            'total_detections': row[0],
            'average_students': round(row[1], 2) if row[1] else 0,
            'max_students': row[2] if row[2] else 0,
            'min_students': row[3] if row[3] else 0
        }
        
        conn.close()
        return jsonify(stats)
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@socketio.on('connect')
def handle_connect():
    """Handle client connection"""
    print('Client connected')
    emit('status', {'message': 'Connected to server'})

@socketio.on('disconnect')
def handle_disconnect():
    """Handle client disconnection"""
    print('Client disconnected')

if __name__ == '__main__':
    # Initialize database
    init_database()
    
    # Start the server
    print("Starting Classroom Detector Server...")
    print("Backend running on http://localhost:5000")
    socketio.run(app, host='0.0.0.0', port=5001, debug=True, allow_unsafe_werkzeug=True)
