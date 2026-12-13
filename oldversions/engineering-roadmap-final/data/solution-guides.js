/* Interview-solution standards. Each row: problem(s), approach, target time / extra space. */
window.RM_SOLUTION_GUIDES = {
  1: { items: [
    ["Two Sum / Contains Duplicate", "Hash map or set while scanning once.", "O(n) / O(n)"],
    ["Valid Anagram", "Count characters in a dictionary, then compare counts.", "O(n) / O(n)"],
    ["Group Anagrams", "Use the sorted word or a 26-count tuple as the map key.", "O(n·k log k) / O(n·k)"],
    ["Top K Frequent", "Count first, then bucket by frequency (or use a size-k heap).", "O(n) / O(n)"],
    ["Longest Consecutive Sequence", "Put values in a set; expand only from sequence starts.", "O(n) / O(n)"],
    ["Product Except Self", "Build prefix products, then multiply by a reverse suffix pass.", "O(n) / O(1) extra"],
    ["Valid Sudoku", "Track seen digits for each row, column and 3×3 box.", "O(1) / O(1) for 9×9"]
  ]},
  2: { items: [
    ["Valid Palindrome / Two Sum II", "Move left/right pointers inward; skip non-alphanumeric characters when needed.", "O(n) / O(1)"],
    ["3Sum", "Sort, fix one value, then use two pointers; skip duplicates.", "O(n²) / O(1) extra"],
    ["Container With Most Water", "Move the pointer at the shorter wall after measuring area.", "O(n) / O(1)"],
    ["Best Time to Buy and Sell Stock", "Keep the lowest price so far and best profit so far.", "O(n) / O(1)"],
    ["Longest Substring / Character Replacement", "Use a sliding window with counts; shrink only when invalid.", "O(n) / O(alphabet)"],
    ["Minimum Window Substring", "Expand to satisfy counts, then shrink while still valid.", "O(n) / O(alphabet)"]
  ]},
  3: { items: [
    ["Valid Parentheses / Evaluate RPN", "Use a stack; pop only when an operator/closing bracket needs its last value.", "O(n) / O(n)"],
    ["Min Stack", "Store each value with the minimum at the time it was pushed.", "O(1) per operation / O(n)"],
    ["Daily Temperatures", "Keep a decreasing monotonic stack of unresolved indexes.", "O(n) / O(n)"],
    ["Binary Search / Rotated Search / Find Minimum", "Discard half the sorted search interval on every comparison.", "O(log n) / O(1)"],
    ["Koko Eating Bananas", "Binary-search the eating speed; test feasibility by summing hours.", "O(n log M) / O(1)"],
    ["Time Based Key-Value Store", "Map each key to sorted timestamp/value pairs; binary-search on get.", "O(log n) get / O(n) storage"]
  ]},
  4: { items: [
    ["Reverse / Merge / Remove Nth Linked List", "Rewire next pointers with previous/current pointers or a dummy node.", "O(n) / O(1)"],
    ["Reorder List", "Find middle, reverse second half, then weave the two halves.", "O(n) / O(1)"],
    ["Linked List Cycle", "Move slow by one and fast by two; a meeting proves a cycle.", "O(n) / O(1)"],
    ["Add Two Numbers", "Walk both lists with a carry; create one result node per digit.", "O(max(m,n)) / O(1) extra"],
    ["Copy List With Random Pointer", "Create clone nodes in a map, then wire next/random through it.", "O(n) / O(n)"],
    ["LRU Cache", "Combine a hash map with a doubly linked list; move used nodes to front.", "O(1) get/put / O(capacity)"]
  ]},
  5: { items: [
    ["Tree traversal: depth, diameter, balanced, same, subtree", "Use DFS returning the value the parent needs (height, match, or balance state).", "O(n) / O(h)"],
    ["Invert Binary Tree", "Swap children during DFS or BFS.", "O(n) / O(h)"],
    ["LCA of BST", "Use BST ordering: move left/right until the paths split.", "O(h) / O(1) iterative"],
    ["Level Order / Right Side View", "Use BFS one level at a time; keep the appropriate node per level.", "O(n) / O(width)"],
    ["Validate BST", "Carry lower and upper bounds through DFS, not just parent comparisons.", "O(n) / O(h)"]
  ]},
  6: { items: [
    ["Kth Largest Stream / K Closest / Kth Largest", "Keep a heap of only k useful candidates.", "O(n log k) / O(k)"],
    ["Last Stone Weight / Task Scheduler", "Use a max heap; model each repeated choice explicitly.", "O(n log n) / O(n)"],
    ["Design Twitter", "Store posts by user and merge followed users' latest posts with a heap.", "O((f+k) log f) feed / O(posts)"],
    ["Find Median From Data Stream", "Balance a max-heap lower half and min-heap upper half.", "O(log n) add, O(1) find / O(n)"],
    ["Merge K Sorted Lists", "Push current heads into a min-heap and advance the popped list.", "O(n log k) / O(k)"]
  ]},
  7: { items: [
    ["Islands / Max Area / Rotting Oranges / Surrounded Regions", "DFS or BFS from each unvisited cell; mark as visited immediately.", "O(rows·cols) / O(rows·cols)"],
    ["Clone Graph", "Map original nodes to clones while traversing neighbors.", "O(V+E) / O(V)"],
    ["Course Schedule I / II", "Use indegrees and topological BFS, or DFS states for cycle detection.", "O(V+E) / O(V)"],
    ["Pacific Atlantic / Walls and Gates", "Start BFS/DFS from the boundaries or gates, not every cell.", "O(rows·cols) / O(rows·cols)"],
    ["Graph Valid Tree", "Check edge count, then traverse once without finding a cycle.", "O(V+E) / O(V)"]
  ]},
  8: { items: [
    ["Climbing Stairs / House Robber", "Write the recurrence, then retain only the previous two states.", "O(n) / O(1)"],
    ["Coin Change / Word Break", "Build a DP table where each state represents a reachable amount/index.", "O(amount·coins) or O(n²) / O(n)"],
    ["Longest Increasing Subsequence", "Maintain smallest tails for each length; binary-search a replacement point.", "O(n log n) / O(n)"],
    ["Subsets / Combination Sum / Permutations / Partitioning", "Backtrack: choose, recurse, undo; state the branching factor clearly.", "Exponential / recursion + output"]
  ]},
  9: { items: [
    ["Implement Trie", "Store children per character and an end-of-word marker.", "O(L) per operation / O(total chars)"],
    ["Merge / Insert / Non-overlapping Intervals", "Sort by start, then merge based on the last output interval.", "O(n log n) / O(n)"],
    ["Meeting Rooms II", "Sort starts and ends (or use a min-heap) to count concurrent rooms.", "O(n log n) / O(n)"],
    ["Jump Game / Gas Station", "Maintain the greedy invariant: farthest reach or running tank.", "O(n) / O(1)"],
    ["Hand of Straights", "Count cards and always start groups from the smallest remaining value.", "O(n log n) / O(n)"]
  ]},
  10: { items: [
    ["Network Delay Time", "Run Dijkstra with a min-heap from the source.", "O(E log V) / O(V+E)"],
    ["Cheapest Flights Within K Stops", "Relax edges K+1 times, preserving the previous round's distances.", "O(K·E) / O(V)"],
    ["Components / Redundant Connection", "Use union-find with path compression and union by rank.", "O(E α(V)) / O(V)"],
    ["Unique Paths / LCS / Edit Distance / Coin Change II", "Define a 2D DP state, base cases, and dependency direction first.", "O(m·n) / O(m·n), often reducible"]
  ]},
  11: { items: [["Weak-pattern practice", "Name the pattern before coding; solve cold, then compare and redo from memory.", "State the Big-O of your chosen approach"]]},
  12: { items: [["Timed mixed set", "Spend 3–5 minutes on examples and a brute force before choosing a pattern.", "State time and space before coding"]]},
  13: { items: [["One problem per DSA pattern", "Use the same interview loop: clarify, examples, brute force, optimal pattern, code, test, Big-O.", "State the Big-O of your chosen approach"]]}
};
