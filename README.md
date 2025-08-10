# Classroom Student Detector

A full-stack web application that detects and counts the number of students in a classroom using computer vision and a fixed camera.

## Features

- **Real-time Person Detection**: Uses YOLO (You Only Look Once) model for accurate person detection
- **Live Video Stream**: Real-time camera feed with detection overlays
- **Student Count Tracking**: Displays current number of students detected
- **Historical Data**: Stores detection history in SQLite database
- **Web Interface**: Modern React frontend with real-time updates
- **RESTful API**: Flask backend with WebSocket support

## Tech Stack

### Backend
- **Python Flask**: Web framework for API
- **OpenCV**: Computer vision and image processing
- **YOLO (Ultralytics)**: Real-time object detection
- **SQLite**: Database for storing detection data
- **Flask-SocketIO**: Real-time communication

### Frontend
- **React**: Modern UI framework
- **Socket.IO Client**: Real-time updates
- **Chart.js**: Data visualization
- **Tailwind CSS**: Styling

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd classroom_detector
   ```

2. **Set up Python environment**
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```

3. **Set up Node.js environment**
   ```bash
   cd frontend
   npm install
   ```

## Usage

1. **Start the backend server**
   ```bash
   python app.py
   ```
   The Flask server will start on `http://localhost:5000`

2. **Start the frontend development server**
   ```bash
   cd frontend
   npm start
   ```
   The React app will start on `http://localhost:3000`

3. **Access the application**
   - Open your browser and go to `http://localhost:3000`
   - The application will automatically connect to your camera
   - View real-time student detection and count

## Configuration

### Camera Setup
- The application uses your default webcam
- For a fixed classroom camera, modify the camera source in `app.py`
- Supported camera sources: USB camera, IP camera, or video file

### Detection Settings
- Adjust confidence threshold in `detector.py`
- Modify detection area in the frontend
- Configure detection intervals in the backend

## API Endpoints

- `GET /api/status`: Get current detection status
- `GET /api/history`: Get historical detection data
- `POST /api/start`: Start detection
- `POST /api/stop`: Stop detection
- `WebSocket /socket.io`: Real-time updates

## Database Schema

The SQLite database stores:
- Detection timestamps
- Student counts
- Detection confidence scores
- Session information

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

MIT License - see LICENSE file for details
