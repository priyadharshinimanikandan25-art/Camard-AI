"""
Camard AI - Simplified Python AI Detection Service (without YOLO for now)
This service provides basic detection capabilities without requiring heavy YOLO/torch dependencies
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
import cv2
import logging

app = Flask(__name__)
CORS(app)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Detection threshold
DEFAULT_THRESHOLD = 0.7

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
        'status': 'running',
        'note': 'Simplified version - install ultralytics for full YOLO support'
    })


@app.route('/detect/violence', methods=['POST'])
def detect_violence():
    """Detect violence (crowd detection) using OpenCV person detection"""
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
        
        # Simple person detection using OpenCV Haar Cascade
        try:
            person_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_fullbody.xml'
            )
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            persons = person_cascade.detectMultiScale(gray, 1.1, 4)
            
            person_count = len(persons)
            crowd_threshold = 5  # From teammate's code
            detected = person_count > crowd_threshold
            confidence = min(person_count / (crowd_threshold + 5), 1.0) if detected else 0.3
            
            return jsonify({
                'detected': detected,
                'confidence': float(confidence),
                'details': {
                    'model': 'opencv_haarcascade',
                    'threshold': threshold,
                    'person_count': person_count,
                    'crowd_threshold': crowd_threshold,
                    'message': f'Crowd detected: {person_count} persons' if detected else f'Normal: {person_count} persons',
                    'note': 'Install ultralytics for YOLO-based detection'
                }
            })
            
        except Exception as e:
            logger.error(f"Person detection error: {e}")
            return jsonify({
                'detected': False,
                'confidence': 0.0,
                'details': {
                    'model': 'opencv_haarcascade',
                    'error': str(e)
                }
            })
        
    except Exception as e:
        logger.error(f"Error in violence detection: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/detect/fire', methods=['POST'])
def detect_fire():
    """Detect fire using color-based detection"""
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
        
        # Fire detection using color analysis (red-orange tones)
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        lower_fire = np.array([0, 50, 50])
        upper_fire = np.array([35, 255, 255])
        mask = cv2.inRange(hsv, lower_fire, upper_fire)
        fire_percentage = np.sum(mask > 0) / mask.size
        
        confidence = min(fire_percentage * 10, 1.0)
        detected = confidence >= threshold
        
        return jsonify({
            'detected': detected,
            'confidence': float(confidence),
            'details': {
                'model': 'color_based_fire_detection',
                'threshold': threshold,
                'fire_pixels_percentage': float(fire_percentage),
                'message': 'Fire detected!' if detected else 'No fire detected'
            }
        })
        
    except Exception as e:
        logger.error(f"Error in fire detection: {str(e)}")
        return jsonify({'error': str(e)}), 500


@app.route('/detect/intrusion', methods=['POST'])
def detect_intrusion():
    """Detect intrusion/unauthorized person"""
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
        
        # Person detection using OpenCV Haar Cascade
        try:
            person_cascade = cv2.CascadeClassifier(
                cv2.data.haarcascades + 'haarcascade_fullbody.xml'
            )
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            persons = person_cascade.detectMultiScale(gray, 1.1, 4)
            
            person_count = len(persons)
            detected = person_count > 0
            confidence = 0.8 if detected else 0.0
            
            return jsonify({
                'detected': detected,
                'confidence': float(confidence),
                'details': {
                    'model': 'opencv_haarcascade',
                    'threshold': threshold,
                    'persons_detected': person_count,
                    'message': f'Intrusion detected: {person_count} person(s)' if detected else 'No intrusion detected',
                    'note': 'Install ultralytics for YOLO-based detection'
                }
            })
            
        except Exception as e:
            logger.error(f"Person detection error: {e}")
            return jsonify({
                'detected': False,
                'confidence': 0.0,
                'details': {
                    'model': 'opencv_haarcascade',
                    'error': str(e)
                }
            })
        
    except Exception as e:
        logger.error(f"Error in intrusion detection: {str(e)}")
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    logger.info("Starting Camard AI Detection Service (Simplified) on port 5000")
    logger.info("Note: This is a simplified version without YOLO")
    logger.info("To use YOLO: pip install ultralytics torch and use app.py instead")
    app.run(host='0.0.0.0', port=5000, debug=True)
