import os
import cv2
import json
import numpy as np
import mediapipe as mp
import tensorflow as tf
from collections import deque, Counter
import pyttsx3
import threading
import time
from flask import Flask, Response, jsonify
from flask_cors import CORS
# hi lol
# ==========================================
# 🚀 PATH CORRECTION 
# ==========================================
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(BASE_DIR, "models", "best_model.keras") 
CLASS_PATH = os.path.join(BASE_DIR, "models", "class_names.json")

if not os.path.exists(MODEL_PATH):
    MODEL_PATH = os.path.join(BASE_DIR, "isl_model.keras")
    CLASS_PATH = os.path.join(BASE_DIR, "class_names.json")

# ==========================================
# INITIALIZE FLASK
# ==========================================
app = Flask(__name__)
CORS(app)

# ==========================================
# LOAD MODEL & CLASSES
# ==========================================
print("Loading model...")
model = tf.keras.models.load_model(MODEL_PATH)
with open(CLASS_PATH, "r") as f:
    class_names = json.load(f)
print(f"Loaded {len(class_names)} classes.")

# ==========================================
# TEXT-TO-SPEECH (NON-BLOCKING WITH DEBOUNCE)
# ==========================================
last_speech_time = 0.0
SPEECH_DEBOUNCE_DELAY = 1.5  

def speech_worker(text_to_speak):
    try:
        engine = pyttsx3.init()
        engine.setProperty('rate', 150)
        engine.say(text_to_speak)
        engine.runAndWait()
    except Exception as e:
        print(f"TTS Thread Error: {e}")

def speak(text):
    global last_speech_time
    current_time = time.time()
    if current_time - last_speech_time >= SPEECH_DEBOUNCE_DELAY:
        last_speech_time = current_time
        thread = threading.Thread(target=speech_worker, args=(text,), daemon=True)
        thread.start()

# ==========================================
# MEDIAPIPE SETUP
# ==========================================
mp_holistic = mp.solutions.holistic

def extract_landmarks(results):
    pose = np.array(
        [[lm.x, lm.y, lm.z, lm.visibility] for lm in results.pose_landmarks.landmark],
        dtype=np.float32
    ).flatten() if results.pose_landmarks else np.zeros(33 * 4, dtype=np.float32)

    left_hand = np.array(
        [[lm.x, lm.y, lm.z] for lm in results.left_hand_landmarks.landmark],
        dtype=np.float32
    ).flatten() if results.left_hand_landmarks else np.zeros(21 * 3, dtype=np.float32)

    right_hand = np.array(
        [[lm.x, lm.y, lm.z] for lm in results.right_hand_landmarks.landmark],
        dtype=np.float32
    ).flatten() if results.right_hand_landmarks else np.zeros(21 * 3, dtype=np.float32)
    
    return np.concatenate([pose, left_hand, right_hand])

# Global state sharing
global_prediction = "Waiting..."
global_confidence = 0.0
mirror_video = False

# ==========================================
# GENERATE FRAMES (STREAMING TO BROWSER)
# ==========================================
def generate_frames():
    global global_prediction, global_confidence, mirror_video
    
    # Explicitly define settings locally inside the thread worker
    SEQUENCE_LENGTH = 30
    CONFIDENCE_THRESHOLD = 0.50 
    
    cap = cv2.VideoCapture(0)
    if not cap.isOpened():
        print("ERROR: Could not open webcam.")
        return

    sequence = deque(maxlen=SEQUENCE_LENGTH)
    predictions_buffer = deque(maxlen=15)
    last_spoken_prediction = ""  

    with mp_holistic.Holistic(min_detection_confidence=0.5, min_tracking_confidence=0.5) as holistic:
        while True:
            ret, frame = cap.read()
            if not ret:
                break
            
            if mirror_video:
                frame = cv2.flip(frame, 1)

            image = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = holistic.process(image)

            landmarks = extract_landmarks(results)
            hands_visible = results.left_hand_landmarks or results.right_hand_landmarks

            if hands_visible:
                sequence.append(landmarks)
            else:
                sequence.clear()
                predictions_buffer.clear()
                global_prediction = "Waiting..."
                global_confidence = 0.0
                last_spoken_prediction = ""  

            if len(sequence) == SEQUENCE_LENGTH:
                input_data = np.expand_dims(np.array(sequence, dtype=np.float32), axis=0)
                
                probabilities = model.predict(input_data, verbose=0)[0]
                class_index = np.argmax(probabilities)
                raw_confidence = float(probabilities[class_index])
                raw_pred_name = class_names[class_index]

                if raw_confidence >= CONFIDENCE_THRESHOLD:
                    predictions_buffer.append(raw_pred_name)
                else:
                    predictions_buffer.append("Unknown")

                if len(predictions_buffer) == 15:
                    counts = Counter(predictions_buffer)
                    most_common, count = counts.most_common(1)[0]
                    
                    if most_common != "Unknown" and count >= 8:
                        global_prediction = most_common
                        global_confidence = raw_confidence
                        
                        # Speaks if it's a new sign and respects the 1.5s lock
                        if global_prediction != last_spoken_prediction:
                            print(f"🔊 Speaking: {global_prediction}")
                            speak(global_prediction)
                            last_spoken_prediction = global_prediction
                    else:
                        global_prediction = "Analyzing..."

            # --- DRAW UI ON THE WEB FEED ---
            cv2.rectangle(frame, (10, 10), (630, 95), (15, 15, 15), -1)
            mirror_status = "ON" if mirror_video else "OFF"
            cv2.putText(frame, f"Mirror: {mirror_status}", (400, 40), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1, cv2.LINE_AA)
            cv2.putText(frame, f"Active Frames: {len(sequence)}/{SEQUENCE_LENGTH}", (400, 70), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 255), 1, cv2.LINE_AA)

            cv2.putText(frame, f"Sign: {global_prediction}", (25, 50), 
                        cv2.FONT_HERSHEY_SIMPLEX, 1.0, (255, 255, 255), 2, cv2.LINE_AA)
            cv2.putText(frame, f"Confidence: {global_confidence * 100:.1f}%", (25, 80), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, (180, 180, 180), 1, cv2.LINE_AA)

            # Encode frame to stream to web
            ret, buffer = cv2.imencode('.jpg', frame)
            frame_bytes = buffer.tobytes()
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + frame_bytes + b'\r\n')

    cap.release()

# ==========================================
# FLASK ROUTES (FOR REACT FETCHING)
# ==========================================
@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(), mimetype='multipart/x-mixed-replace; boundary=frame')

@app.route('/prediction')
def get_prediction():
    return jsonify({
        "sign": global_prediction,
        "confidence": round(global_confidence * 100, 1)
    })

@app.route('/toggle_mirror', methods=['POST'])
def toggle_mirror():
    global mirror_video
    mirror_video = not mirror_video
    return jsonify({"mirrorMode": mirror_video})

if __name__ == '__main__':
    print("\n🚀 Starting Backend Server...")
    app.run(host='0.0.0.0', port=5000, debug=False)
