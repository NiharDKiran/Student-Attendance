# python/python_face_login.py
# Capture webcam frame, compute embedding, compare with stored embeddings in DB,
# and if matched, call backend to obtain a JWT and mark attendance.
# Requirements: pip install face_recognition opencv-python numpy requests

import sqlite3, os, pickle, numpy as np, requests
import cv2, face_recognition
from time import sleep

DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'backend', 'attendance.db')
BACKEND_URL = 'http://localhost:3000'

def capture_frame():
    cap = cv2.VideoCapture(0)
    print('Press SPACE to capture login frame. Press q to quit.')
    while True:
        ret, frame = cap.read()
        if not ret:
            print('No camera frame.')
            break
        cv2.imshow('Login - press SPACE', frame)
        k = cv2.waitKey(1)
        if k%256 == 32: # SPACE
            img = frame[:, :, ::-1]
            cap.release()
            cv2.destroyAllWindows()
            return img
        elif k & 0xFF == ord('q'):
            break
    cap.release()
    cv2.destroyAllWindows()
    return None

def load_embeddings():
    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.execute('SELECT student_id, embedding FROM face_embeddings')
    rows = cur.fetchall()
    conn.close()
    embeddings = {}
    for sid, blob in rows:
        enc = pickle.loads(blob)
        embeddings[sid] = enc
    return embeddings

def find_best_match(enc, embeddings):
    best_id = None
    best_dist = 1.0
    for sid, s_enc in embeddings.items():
        dist = np.linalg.norm(s_enc - enc)
        if dist < best_dist:
            best_dist = dist
            best_id = sid
    return best_id, best_dist

def main():
    img = capture_frame()
    if img is None:
        print('No frame captured.')
        return
    locs = face_recognition.face_locations(img)
    if len(locs) == 0:
        print('No face found.')
        return
    encs = face_recognition.face_encodings(img, locs)
    if len(encs) == 0:
        print('Failed to encode face.')
        return
    enc = encs[0]
    embeddings = load_embeddings()
    if not embeddings:
        print('No registered faces found. Register first.')
        return
    sid, dist = find_best_match(enc, embeddings)
    print('Best match:', sid, 'distance:', dist)
    if dist < 0.55:
        print('Match accepted. Requesting token from backend...')
        r = requests.post(BACKEND_URL + '/api/auth/issue_token_for_face', json={'student_id': sid})
        if r.status_code == 200:
            token = r.json().get('token')
            headers = {'Authorization': 'Bearer ' + token}
            m = requests.post(BACKEND_URL + '/api/attendance/mark', json={'method':'face'}, headers=headers)
            if m.status_code == 200:
                print('Attendance marked. Logged in as', sid)
            else:
                print('Failed to mark attendance:', m.text)
        else:
            print('Failed to get token:', r.text)
    else:
        print('No match (distance too large).')

if __name__ == '__main__':
    main()
