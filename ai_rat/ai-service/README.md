# Camard AI - Python AI Detection Service

This service provides AI-powered detection capabilities for the Camard AI surveillance system.

## Features
- Violence Detection
- Fire Detection
- Intrusion Detection
- Real-time frame analysis

## Setup

### Prerequisites
- Python 3.8 or higher
- pip package manager

### Installation

1. Navigate to the ai-service directory:
```bash
cd ai-service
```

2. Create a virtual environment (recommended):
```bash
python -m venv venv

# Windows
venv\Scripts\activate

# Linux/Mac
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

### Running the Service

Start the Flask server:
```bash
python app.py
```

The service will start on `http://localhost:5000`

### API Endpoints

#### Health Check
```
GET /health
```

#### Violence Detection
```
POST /detect/violence
Content-Type: application/json

{
  "image": "base64_encoded_image",
  "threshold": 0.7
}
```

#### Fire Detection
```
POST /detect/fire
Content-Type: application/json

{
  "image": "base64_encoded_image",
  "threshold": 0.7
}
```

#### Intrusion Detection
```
POST /detect/intrusion
Content-Type: application/json

{
  "image": "base64_encoded_image",
  "threshold": 0.7
}
```

## Integrating Your Own Models

To integrate your custom AI models:

1. Add your model files to the `models/` directory
2. Update `app.py` to load your models
3. Replace the mock detection code with your model predictions

Example:
```python
# Load your model
from tensorflow.keras.models import load_model
violence_model = load_model('models/violence_detection.h5')

# Use in detection
def detect_violence():
    img = decode_image(image_base64)
    preprocessed = preprocess_image(img)
    prediction = violence_model.predict(preprocessed)
    confidence = float(prediction[0][0])
    return confidence
```

## Configuration

Edit the following variables in `app.py`:
- `DEFAULT_THRESHOLD`: Detection confidence threshold (default: 0.7)
- Port and host in `app.run()`

## Testing

Test the service with curl:
```bash
# Health check
curl http://localhost:5000/health

# Test detection (replace with actual base64 image)
curl -X POST http://localhost:5000/detect/violence \
  -H "Content-Type: application/json" \
  -d '{"image": "your_base64_image", "threshold": 0.7}'
```
