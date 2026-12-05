"""Calculate mean and median while preserving the order of the student records."""

from statistics import mean, median


def summarize(students):
    scores = [score for _, score in students]
    if not scores:
        raise ValueError("At least one score is required")
    return mean(scores), median(scores)


def find_score(students, name):
    return next((score for student, score in students if student == name), None)


if __name__ == "__main__":
    students = [("A", 10), ("B", 9), ("D", 10), ("C", 8), ("E", 7)]
    name = input().strip()
    score = find_score(students, name)
    print(f"Điểm của {name}: {score}" if score is not None else "Không tìm thấy học sinh")
    average, middle = summarize(students)
    print("Điểm trung bình:", average)
    print("Trung vị:", middle)
