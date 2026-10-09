from ultralytics import YOLO
import cv2
import os
import time
from datetime import datetime

# =========================
# Load YOLO Model
# =========================
model = YOLO("yolov8n.pt")

# =========================
# Open Webcam
# =========================
cap = cv2.VideoCapture(0)

if not cap.isOpened():
    print("❌ Cannot access webcam.")
    exit()

# =========================
# Output Folder
# =========================
output_folder = "ai/outputs"
os.makedirs(output_folder, exist_ok=True)

# =========================
# Settings
# =========================
crowd_threshold = 5
capture_interval = 10
last_capture_time = 0

# =========================
# Video Recording Settings
# =========================
recording = False
video_writer = None
video_filepath = None

# =========================
# Main Loop
# =========================
while True:

    success, frame = cap.read()

    if not success:
        print("❌ Failed to capture frame.")
        break

    # Get actual camera frame dimensions
    frame_height, frame_width = frame.shape[:2]

    # Get FPS
    fps = cap.get(cv2.CAP_PROP_FPS)

    if fps <= 0:
        fps = 20.0

    # =========================
    # YOLO Detection
    # =========================
    results = model(frame, verbose=False)

    person_count = 0

    for result in results:

         for box in result.boxes:

            class_id = int(box.cls[0])

            # Class 0 = Person
            if class_id == 0:

                person_count += 1

                x1, y1, x2, y2 = map(int, box.xyxy[0])

                confidence = float(box.conf[0])

                # Draw bounding box
                cv2.rectangle(
                    frame,
                    (x1, y1),
                    (x2, y2),
                    (0, 255, 0),
                    2
                )

                # Display confidence
                cv2.putText(
                    frame,
                    f"Person {confidence:.2f}",
                    (x1, y1 - 10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0, 255, 0),
                    2
                )

    # =========================
    # Display Person Count
    # =========================
    cv2.putText(
        frame,
        f"Persons: {person_count}",
        (20, 40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (255, 255, 0),
        2
    )

    # =========================
    # Crowd Detection
    # =========================
    if person_count > crowd_threshold:

        # Display warning
        cv2.putText(
            frame,
            "WARNING! Crowd Detected",
            (20, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 0, 255),
            3
        )

        current_time = time.time()

        # =========================
        # Start Video Recording
        # =========================
        if not recording:

            video_filename = datetime.now().strftime(
                "crowd_event_%Y%m%d_%H%M%S.mp4"
            )

            video_filepath = os.path.join(
                output_folder,
                video_filename
            )

            fourcc = cv2.VideoWriter_fourcc(*"mp4v")

            video_writer = cv2.VideoWriter(
                video_filepath,
                fourcc,
                fps,
                (frame_width, frame_height)
            )

            if video_writer.isOpened():

                recording = True

                print("\n==============================")
                print("🎥 Crowd Video Recording Started")
                print("📁 Location :", video_filepath)
                print("👥 Persons  :", person_count)
                print("==============================\n")

            else:

                print("❌ Video writer failed to open!")

                video_writer.release()
                video_writer = None
                video_filepath = None

        # =========================
        # Write Frame to Video
        # =========================
        if recording and video_writer is not None:

            video_writer.write(frame)

        # =========================
        # Screenshot Capture
        # =========================
        if current_time - last_capture_time >= capture_interval:

            filename = datetime.now().strftime(
                "crowd_%Y%m%d_%H%M%S.jpg"
            )

            filepath = os.path.join(
                output_folder,
                filename
            )

            saved = cv2.imwrite(filepath, frame)

            if saved:

                print("\n==============================")
                print("✅ Screenshot Saved Successfully")
                print("📁 Location :", filepath)
                print("👥 Persons  :", person_count)
                print("==============================\n")

            else:

                print("❌ Screenshot Save Failed")

            last_capture_time = current_time

    # =========================
    # Normal Situation
    # =========================
    else:

        cv2.putText(
            frame,
            "Status: Normal",
            (20, 80),
            cv2.FONT_HERSHEY_SIMPLEX,
            1,
            (0, 255, 0),
            2
        )

        # =========================
        # Stop Video Recording
        # =========================
        if recording:

            if video_writer is not None:

                video_writer.release()
                video_writer = None

            recording = False

            print("\n==============================")
            print("🎥 Crowd Video Saved Successfully")
            print("📁 Location :", video_filepath)
            print("==============================\n")

            video_filepath = None

    # =========================
    # Display Camera
    # =========================
    cv2.imshow(
        "Camard AI - Smart Surveillance",
        frame
    )

    # =========================
    # Quit
    # =========================
    if cv2.waitKey(1) & 0xFF == ord("q"):
        break


# =========================
# Cleanup
# =========================

if video_writer is not None:
    video_writer.release()

cap.release()
cv2.destroyAllWindows()

print("\nCamard AI stopped successfully.")