# python/python_register_face.py
# Capture a face via webcam, compute embedding, and store it into backend SQLite DB.
# Requirements: pip install face_recognition opencv-python numpy pillow

import sqlite3, os, pickle
import cv2, face_recognition
db_path = os.path.join(os.path.dirname(__file__), '..', 'backend', 'attendance.db')

def capture_face():
    cap = cv2.VideoCapture(0)
    print('Press SPACE to capture your face. Press q to quit.')
    while True:
        ret, frame = cap.read()
        if not ret:
            print('No camera frame.')
            break
        cv2.imshow('Capture - press SPACE', frame)
        k = cv2.waitKey(1)
        if k%256 == 32: # SPACE
            img = frame[:, :, ::-1]  # BGR to RGB
            cap.release()
            cv2.destroyAllWindows()
            return img
        elif k & 0xFF == ord('q'):
            break
    cap.release()
    cv2.destroyAllWindows()
    return None

def register():
    student_id = input('Enter student_id to register face for: ').strip()
    if not student_id:
        print('student_id required.')
        return
    img = capture_face()
    if img is None:
        print('No image captured.')
        return
    locs = face_recognition.face_locations(img)
    if len(locs) != 1:
        print('Please ensure exactly one face is visible. Found', len(locs))
        return
    enc = face_recognition.face_encodings(img, locs)[0]
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    cur.execute('INSERT OR REPLACE INTO face_embeddings (student_id, embedding) VALUES (?, ?)', (student_id, sqlite3.Binary(pickle.dumps(enc))))
    conn.commit()
    conn.close()
    print('Face registered for', student_id)

if __name__ == '__main__':
    register()
