"""Find the center(s) of an undirected tree, with vertices numbered 1 to n."""

from collections import deque


def tree_centers(n, edges):
    if n < 1:
        raise ValueError("A tree needs at least one vertex")
    neighbors = [[] for _ in range(n + 1)]
    count = 0
    for a, b in edges:
        if not 1 <= a <= n or not 1 <= b <= n or a == b:
            raise ValueError("Invalid edge")
        neighbors[a].append(b)
        neighbors[b].append(a)
        count += 1
    if count != n - 1:
        raise ValueError("Expected n - 1 edges")
    seen = {1}
    stack = [1]
    while stack:
        for other in neighbors[stack.pop()]:
            if other not in seen:
                seen.add(other)
                stack.append(other)
    if len(seen) != n:
        raise ValueError("Tree must be connected")
    if n == 1:
        return [1]
    degree = [len(row) for row in neighbors]
    leaves = deque(i for i in range(1, n + 1) if degree[i] == 1)
    remaining = n
    while remaining > 2:
        layer_size = len(leaves)
        remaining -= layer_size
        for _ in range(layer_size):
            leaf = leaves.popleft()
            for other in neighbors[leaf]:
                degree[other] -= 1
                if degree[other] == 1:
                    leaves.append(other)
    return sorted(leaves)


if __name__ == "__main__":
    import sys

    size = int(input())
    edges = (map(int, line.split()) for line in sys.stdin if line.strip())
    print(*tree_centers(size, edges))
