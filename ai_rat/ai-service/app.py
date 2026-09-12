"""
Camard AI - Python AI Detection Service
This service provides AI-powered detection for violence, fire, and intrusion
Integrated with YOLO for person detection
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
import cv2
import logging
from ultralytics import YOLO

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Detection threshold (can be configured)
DEFAULT_THRESHOLD = 0.7

# Load YOLO model for person detection
logger.info("Loading YOLO model...")
try:
    yolo_model = YOLO("yolov8n.pt")
    logger.info("YOLO model loaded successfully!")
except Exception as e:
    logger.error(f"Failed to load YOLO model: {e}")
    yolo_model = None


def decode_image(base64_string):
    """Decode base64 image to numpy array"""
    try:
        img_data = base64.b64decode(base64_string)
        nparr = np.frombuffer(img_data, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        return img
    except Exception as e:
        logger.error(f"Error decoding image: {str(e)}")
        return None


@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'healthy': True,
        'service': 'Camard AI Detection Service',
        'status': 'running'
    })


@app.route('/detect/violence', methods=['POST'])
def detect_violence():
    """Detect violence (crowd detection) in image using YOLO"""
    try:
        data = request.json
        image_base64 = data.get('image')
        threshold = data.get('threshold', DEFAULT_THRESHOLD)
        
        if not image_base64:
            return jsonify({'error': 'No image provided'}), 400
        
        # Decode image
        img = decode_image(image_base64)
        if img is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        if yolo_model is None:
            return jsonify({'error': 'YOLO model not loaded'}), 500
        
        # Run YOLO detection
        results = yolo_model(img, verbose=False)
        
        person_count = 0
        detected_objects = []
        
        for result in results:
            for box in result.boxes:
                cls = int(box.cls[0])
                # Person class = 0 in COCO dataset
                if cls == 0:
                    person_count += 1
                    conf = float(box.conf[0])
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    detected_objects.append({
                        'class': 'person',
                        'confidence': conf,
                        'bbox': [x1, y1, x2, y2]
                    })
        
        # Crowd threshold (from teammate's code)
        crowd_threshold = 5
        detected = person_count > crowd_threshold
        confidence = min(person_count / (crowd_threshold + 5), 1.0)
        
        return jsonify({
            'detected': detected,
            'confidence': float(confidence),
            'details': {
                'model': 'yolov8n',
                'threshold': threshold,
                'person_count': person_count,
                'crowd_threshold': crowd_threshold,
                'objects': detected_objects,
                'message': f'Crowd detected: {person_count} persons' if detected else f'Normal: {person_count} persons'
            }
        })
        
    except Exception as e:
        logger.error(f"Error in violence detection: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/detect/fire', methods=['POST'])
def detect_fire():
    """Detect fire in image"""
    try:
        data = request.json
        image_base64 = data.get('image')
        threshold = data.get('threshold', DEFAULT_THRESHOLD)
        
        if not image_base64:
            return jsonify({'error': 'No image provided'}), 400
        
        # Decode image
        img = decode_image(image_base64)
        if img is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        # TODO: Run your fire detection model
        # prediction = fire_model.predict(preprocess_image(img))
        # confidence = float(prediction[0][0])
        
        # Mock detection using simple color detection (red-orange tones)
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        lower_fire = np.array([0, 50, 50])
        upper_fire = np.array([35, 255, 255])
        mask = cv2.inRange(hsv, lower_fire, upper_fire)
        fire_percentage = np.sum(mask > 0) / mask.size
        
        confidence = min(fire_percentage * 10, 1.0)  # Simple heuristic
        detected = confidence >= threshold
        
        return jsonify({
            'detected': detected,
            'confidence': float(confidence),
            'details': {
                'model': 'fire_detection_v1',
                'threshold': threshold,
                'fire_pixels_percentage': float(fire_percentage)
            }
        })
        
    except Exception as e:
        logger.error(f"Error in fire detection: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/detect/intrusion', methods=['POST'])
def detect_intrusion():
    """Detect intrusion/unauthorized person in image using YOLO"""
    try:
        data = request.json
        image_base64 = data.get('image')
        threshold = data.get('threshold', DEFAULT_THRESHOLD)
        
        if not image_base64:
            return jsonify({'error': 'No image provided'}), 400
        
        # Decode image
        img = decode_image(image_base64)
        if img is None:
            return jsonify({'error': 'Invalid image data'}), 400
        
        if yolo_model is None:
            return jsonify({'error': 'YOLO model not loaded'}), 500
        
        # Run YOLO detection
        results = yolo_model(img, verbose=False)
        
        person_count = 0
        detected_objects = []
        
        for result in results:
            for box in result.boxes:
                cls = int(box.cls[0])
                # Person class = 0 in COCO dataset
                if cls == 0:
                    person_count += 1
                    conf = float(box.conf[0])
                    x1, y1, x2, y2 = map(int, box.xyxy[0])
                    detected_objects.append({
                        'class': 'person',
                        'confidence': conf,
                        'bbox': [x1, y1, x2, y2]
                    })
        
        # Any person detected = intrusion
        detected = person_count > 0
        confidence = max([obj['confidence'] for obj in detected_objects]) if detected_objects else 0.0
        
        return jsonify({
            'detected': detected,
            'confidence': float(confidence),
            'details': {
                'model': 'yolov8n',
                'threshold': threshold,
                'persons_detected': person_count,
                'objects': detected_objects,
                'message': f'Intrusion detected: {person_count} person(s)' if detected else 'No intrusion detected'
            }
        })
        
    except Exception as e:
        logger.error(f"Error in intrusion detection: {str(e)}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    logger.info("Starting Camard AI Detection Service on port 5000")
    app.run(host='0.0.0.0', port=5000, debug=True)
