"""Inspect a five-choice OMR sheet; abstain on blank or multiply marked rows."""
import argparse
import json
from pathlib import Path

import cv2
import numpy as np


def rectify(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(cv2.GaussianBlur(gray, (5, 5), 0), 75, 200)
    contours, _ = cv2.findContours(edges, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    for contour in sorted(contours, key=cv2.contourArea, reverse=True):
        points = cv2.approxPolyDP(contour, 0.02 * cv2.arcLength(contour, True), True)
        if len(points) != 4 or not cv2.isContourConvex(points):
            continue
        vertices = points.reshape(4, 2).astype("float32")
        # These sheets are photographed upright.
        upper, lower = np.split(vertices[np.argsort(vertices[:, 1])], 2)
        tl, tr = upper[np.argsort(upper[:, 0])]
        bl, br = lower[np.argsort(lower[:, 0])]
        width = round(max(np.linalg.norm(tr-tl), np.linalg.norm(br-bl)))
        height = round(max(np.linalg.norm(bl-tl), np.linalg.norm(br-tr)))
        if min(width, height) < 40:
            continue
        source = np.array([tl, tr, br, bl], dtype="float32")
        target = np.array([[0, 0], [width-1, 0], [width-1, height-1], [0, height-1]], dtype="float32")
        return cv2.warpPerspective(gray, cv2.getPerspectiveTransform(source, target), (width, height))
    raise ValueError("No upright quadrilateral sheet detected")


def scan(path, answer_key):
    if not answer_key or any(c not in "ABCDE" for c in answer_key):
        raise ValueError("Answer key must contain one letter A-E per row")
    image = cv2.imdecode(np.fromfile(path, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("Unreadable sheet image")
    paper = rectify(image)
    _, binary = cv2.threshold(paper, 0, 255, cv2.THRESH_BINARY_INV | cv2.THRESH_OTSU)
    contours, _ = cv2.findContours(binary, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    boxes = []
    for contour in contours:
        x, y, w, h = cv2.boundingRect(contour)
        if min(w, h) >= 20 and 0.9 <= w / h <= 1.1:
            boxes.append((y + h/2, x, y, w, h))
    if len(boxes) != 5 * len(answer_key):
        raise ValueError(f"Found {len(boxes)} candidate bubbles, expected {5 * len(answer_key)}")
    boxes.sort()
    answers = []
    for i in range(0, len(boxes), 5):
        row = sorted(boxes[i:i+5], key=lambda box: box[1])
        if max(b[0] for b in row) - min(b[0] for b in row) > min(b[4] for b in row)/2:
            raise ValueError("Unaligned row; manual review required")
        marked = []
        for choice, (_, x, y, w, h) in zip("ABCDE", row):
            # An inner ellipse includes white space around the printed letter,
            # while excluding the printed outline and neighboring marks.
            yy, xx = np.ogrid[:h, :w]
            inner = ((xx - (w-1)/2)/(w*0.38))**2 + ((yy - (h-1)/2)/(h*0.38))**2 <= 1
            sample = binary[y:y+h, x:x+w][inner]
            if np.count_nonzero(sample) / sample.size >= 0.45:
                marked.append(choice)
        answers.append("".join(marked) or "blank")
    correct = sum(choice == key for choice, key in zip(answers, answer_key))
    return {"responses": answers, "correct": correct, "questions": len(answers)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("image", type=Path)
    parser.add_argument("answer_key", help="One letter A-E per row, supplied by examiner")
    args = parser.parse_args()
    print(json.dumps(scan(args.image, args.answer_key)))
