import cv2
import numpy as np
from ultralytics import YOLO
import torch

class PersonDetector:
    def __init__(self, model_path='yolov8n.pt', confidence_threshold=0.5):
        """
        Initialize the person detector with YOLO model
        
        Args:
            model_path (str): Path to YOLO model file
            confidence_threshold (float): Minimum confidence for detection
        """
        self.confidence_threshold = confidence_threshold
        
        # Load YOLO model
        try:
            self.model = YOLO(model_path)
            print(f"Loaded YOLO model: {model_path}")
        except Exception as e:
            print(f"Error loading model: {e}")
            # Download model if not available
            self.model = YOLO('yolov8n.pt')
        
        # Person class ID in COCO dataset
        self.person_class_id = 0
        
    def detect(self, frame):
        """
        Detect people in the given frame
        
        Args:
            frame: OpenCV frame (numpy array)
            
        Returns:
            list: List of detection dictionaries with bbox, confidence, and center
        """
        try:
            # Run YOLO detection
            results = self.model(frame, verbose=False)
            
            detections = []
            
            for result in results:
                boxes = result.boxes
                if boxes is not None:
                    for box in boxes:
                        # Get box coordinates
                        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                        
                        # Get confidence and class
                        confidence = float(box.conf[0].cpu().numpy())
                        class_id = int(box.cls[0].cpu().numpy())
                        
                        # Only detect people (class 0 in COCO)
                        if class_id == self.person_class_id and confidence >= self.confidence_threshold:
                            detection = {
                                'bbox': [int(x1), int(y1), int(x2), int(y2)],
                                'confidence': confidence,
                                'center': [int(float((x1 + x2) / 2)), int(float((y1 + y2) / 2))],
                                "area": float((x2 - x1) * (y2 - y1))
                            }
                            detections.append(detection)
            
            return detections
            
        except Exception as e:
            print(f"Error in detection: {e}")
            return []
    
    def draw_detections(self, frame, detections):
        """
        Draw detection boxes and labels on the frame
        
        Args:
            frame: OpenCV frame
            detections: List of detection dictionaries
            
        Returns:
            frame: Frame with detections drawn
        """
        for detection in detections:
            x1, y1, x2, y2 = detection['bbox']
            confidence = detection['confidence']
            
            # Draw bounding box
            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)
            
            # Draw confidence label
            label = f"Person: {confidence:.2f}"
            cv2.putText(frame, label, (x1, y1 - 10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 2)
            
            # Draw center point
            center_x, center_y = detection['center']
            cv2.circle(frame, (center_x, center_y), 3, (255, 0, 0), -1)
        
        # Draw total count
        count_text = f"Students: {len(detections)}"
        cv2.putText(frame, count_text, (10, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 2)
        
        return frame
    
    def filter_detections_by_area(self, detections, min_area=1000, max_area=50000):
        """
        Filter detections based on bounding box area to remove false positives
        
        Args:
            detections: List of detection dictionaries
            min_area: Minimum area threshold
            max_area: Maximum area threshold
            
        Returns:
            list: Filtered detections
        """
        filtered_detections = []
        
        for detection in detections:
            area = detection['area']
            if min_area <= area <= max_area:
                filtered_detections.append(detection)
        
        return filtered_detections
    
    def remove_overlapping_detections(self, detections, iou_threshold=0.5):
        """
        Remove overlapping detections using Non-Maximum Suppression
        
        Args:
            detections: List of detection dictionaries
            iou_threshold: IoU threshold for suppression
            
        Returns:
            list: Non-overlapping detections
        """
        if not detections:
            return []
        
        # Sort by confidence (highest first)
        detections = sorted(detections, key=lambda x: x['confidence'], reverse=True)
        
        filtered_detections = []
        
        for detection in detections:
            should_keep = True
            
            for kept_detection in filtered_detections:
                iou = self.calculate_iou(detection['bbox'], kept_detection['bbox'])
                if iou > iou_threshold:
                    should_keep = False
                    break
            
            if should_keep:
                filtered_detections.append(detection)
        
        return filtered_detections
    
    def calculate_iou(self, bbox1, bbox2):
        """
        Calculate Intersection over Union between two bounding boxes
        
        Args:
            bbox1: [x1, y1, x2, y2]
            bbox2: [x1, y1, x2, y2]
            
        Returns:
            float: IoU value
        """
        x1_1, y1_1, x2_1, y2_1 = bbox1
        x1_2, y1_2, x2_2, y2_2 = bbox2
        
        # Calculate intersection
        x1_i = max(x1_1, x1_2)
        y1_i = max(y1_1, y1_2)
        x2_i = min(x2_1, x2_2)
        y2_i = min(y2_1, y2_2)
        
        if x2_i <= x1_i or y2_i <= y1_i:
            return 0.0
        
        intersection = (x2_i - x1_i) * (y2_i - y1_i)
        
        # Calculate union
        area1 = (x2_1 - x1_1) * (y2_1 - y1_1)
        area2 = (x2_2 - x1_2) * (y2_2 - y1_2)
        union = area1 + area2 - intersection
        
        return intersection / union if union > 0 else 0.0
