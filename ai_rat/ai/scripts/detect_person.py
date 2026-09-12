from ultralytics import YOLO
import cv2

# Load YOLO model
model = YOLO("yolov8n.pt")

# Open webcam
camera = cv2.VideoCapture(0)

if not camera.isOpened():
    print("Cannot access webcam.")
    exit()

while True:
    success, frame = camera.read()

    if not success:
        break

    # Run YOLO
    results = model(frame, verbose=False)

    # Count persons
    person_count = 0

    for result in results:
        for box in result.boxes:

            class_id = int(box.cls[0])

            # Class 0 = Person
            if class_id == 0:

                person_count += 1

                x1, y1, x2, y2 = map(int, box.xyxy[0])

                confidence = float(box.conf[0])

                cv2.rectangle(frame, (x1, y1), (x2, y2), (0,255,0), 2)

                cv2.putText(
                    frame,
                    f"Person {confidence:.2f}",
                    (x1, y1-10),
                    cv2.FONT_HERSHEY_SIMPLEX,
                    0.6,
                    (0,255,0),
                    2
                )

    cv2.putText(
        frame,
        f"Total Persons: {person_count}",
        (20,40),
        cv2.FONT_HERSHEY_SIMPLEX,
        1,
        (255,0,0),
        2
    )

    cv2.imshow("Camard AI - Person Detection", frame)

    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

camera.release()
cv2.destroyAllWindows()