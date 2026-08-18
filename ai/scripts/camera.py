import cv2

# Open the default webcam (0 = built-in webcam)
camera = cv2.VideoCapture(0)

# Check if webcam opened successfully
if not camera.isOpened():
    print("Error: Cannot access webcam.")
    exit()

while True:
    # Read one frame from the webcam
    success, frame = camera.read()

    if not success:
        print("Failed to capture frame.")
        break

    # Display the frame
    cv2.imshow("Camard AI - Camera", frame)

    # Press 'q' to quit
    if cv2.waitKey(1) & 0xFF == ord('q'):
        break

# Release the webcam
camera.release()

# Close all OpenCV windows
cv2.destroyAllWindows()