# Design Decisions: Circular Dependency Detection Algorithm

## Problem Statement

When adding a dependency between tasks, we need to detect if this would create a circular dependency. A circular dependency occurs when:
- Task A depends on Task B
- Task B depends on Task C
- Task C depends on Task A (or any task in the chain back to A)

Example: If we already have:
- Task 2 → depends on → Task 1
- Task 3 → depends on → Task 2

Then trying to add:
- Task 1 → depends on → Task 3

Would create a cycle: Task 1 → Task 3 → Task 2 → Task 1

## Algorithm Choice: Depth-First Search (DFS)

### Why DFS?

I chose **Depth-First Search (DFS)** for the following reasons:

1. **Efficiency**: DFS explores each dependency path completely before backtracking, making it ideal for detecting cycles in directed graphs.

2. **Path Tracking**: DFS naturally maintains the current path being explored (recursion stack), which allows us to:
   - Detect when we revisit a node already in the current path (cycle detected)
   - Return the exact cycle path to the user

3. **Time Complexity**: O(V + E) where V = number of tasks, E = number of dependencies
   - This is optimal for graph traversal
   - For 20-30 tasks (as per requirements), this is extremely fast

4. **Space Complexity**: O(V) for the recursion stack
   - Acceptable for our use case
   - Maximum depth = number of tasks

### Alternative Approaches Considered

#### 1. Topological Sort
- **Pros**: Can detect cycles, works well for full graph analysis
- **Cons**: Requires analyzing the entire graph, overkill for single dependency check
- **Decision**: Not chosen because we only need to validate one new edge, not sort the entire graph

#### 2. Union-Find (Disjoint Set)
- **Pros**: Fast for connectivity checks
- **Cons**: Doesn't maintain directed edges, harder to get cycle path
- **Decision**: Not suitable for directed dependency graphs

#### 3. Breadth-First Search (BFS)
- **Pros**: Can detect cycles, iterative implementation
- **Cons**: Less intuitive for path tracking, requires more memory for queue
- **Decision**: DFS is more natural for this problem

## Algorithm Implementation

### Core Logic

```
When adding dependency: Task A depends on Task B

1. Start DFS from Task B (the dependency)
2. Explore all dependencies of Task B recursively
3. If we reach Task A during exploration:
   → Cycle detected! (Because A → B → ... → A)
4. If we exhaust all paths without reaching A:
   → No cycle, safe to add dependency
```

### Detailed Steps

```python
def detect_cycle(task_id: int, new_dependency_id: int):
    """
    Check if adding new_dependency_id as a dependency of task_id 
    would create a cycle.
    """
    
    # Step 1: Edge case - self-dependency
    if task_id == new_dependency_id:
        return True, [task_id, task_id]
    
    # Step 2: Initialize DFS
    visited = set()  # All visited nodes (optimization)
    rec_stack = []   # Current path (for cycle detection)
    
    # Step 3: Start DFS from new_dependency_id
    has_cycle = dfs(new_dependency_id, target=task_id)
    
    # Step 4: Return result with cycle path if found
    if has_cycle:
        cycle_path = rec_stack + [task_id]
        return True, cycle_path
    
    return False, None


def dfs(current_id: int, target_id: int):
    """
    Recursive DFS to check if target_id is reachable from current_id
    """
    
    # Base case: Found the target (cycle detected)
    if current_id == target_id:
        return True
    
    # Already visited (optimization)
    if current_id in visited:
        return False
    
    # Mark as visited and add to current path
    visited.add(current_id)
    rec_stack.append(current_id)
    
    # Recursively check all dependencies
    for dependency_id in get_dependencies(current_id):
        if dfs(dependency_id, target_id):
            return True  # Cycle found in recursive call
    
    # Backtrack: remove from current path
    rec_stack.pop()
    
    return False  # No cycle found in this path
```

## Example Walkthrough

### Scenario: Detecting a Cycle

**Existing Dependencies:**
- Task 2 depends on Task 1: `2 → 1`
- Task 3 depends on Task 2: `3 → 2`

**New Dependency Request:**
- Task 1 depends on Task 3: `1 → 3`

**DFS Execution:**

```
detect_cycle(task_id=1, new_dependency_id=3)

1. Start DFS from Task 3
   rec_stack = [3]
   
2. Task 3 depends on Task 2, explore Task 2
   rec_stack = [3, 2]
   
3. Task 2 depends on Task 1, explore Task 1
   rec_stack = [3, 2, 1]
   
4. current_id (1) == target_id (1)
   → CYCLE DETECTED!
   
5. Return cycle path: [3, 2, 1] + [1] = [3, 2, 1, 1]
   Simplified to: [1, 3, 2, 1] (starting from requester)
```

**Result:** Dependency is **rejected**, cycle path returned to user.

### Scenario: No Cycle

**Existing Dependencies:**
- Task 2 depends on Task 1: `2 → 1`
- Task 3 depends on Task 1: `3 → 1`

**New Dependency Request:**
- Task 4 depends on Task 2: `4 → 2`

**DFS Execution:**

```
detect_cycle(task_id=4, new_dependency_id=2)

1. Start DFS from Task 2
   rec_stack = [2]
   
2. Task 2 depends on Task 1, explore Task 1
   rec_stack = [2, 1]
   
3. Task 1 has no dependencies
   Backtrack: rec_stack = [2]
   
4. No more paths from Task 2
   Backtrack: rec_stack = []
   
5. Never reached Task 4 (target)
   → NO CYCLE
```

**Result:** Dependency is **accepted**.

## Performance Analysis

### Time Complexity: O(V + E)
- V = number of tasks (vertices)
- E = number of dependencies (edges)
- Each task is visited at most once
- Each dependency is checked at most once

**For our requirements:**
- 20-30 tasks: V ≈ 25
- Average 2-3 dependencies per task: E ≈ 60
- Total operations: ≈ 85 operations
- Execution time: < 1ms

### Space Complexity: O(V)
- Recursion stack: O(V) in worst case (linear chain)
- Visited set: O(V)
- Total: O(V)

**For 30 tasks:** ≈ 30 integers = 240 bytes (negligible)

## Edge Cases Handled

1. **Self-Dependency**
   - Input: Task 5 depends on Task 5
   - Detection: Immediate check before DFS
   - Result: Rejected with path [5, 5]

2. **Direct Cycle**
   - Input: A → B, B → A
   - Detection: One DFS step
   - Result: Rejected with path [A, B, A]

3. **Long Cycle**
   - Input: A → B → C → D → E → A
   - Detection: Full DFS traversal
   - Result: Rejected with full cycle path

4. **Diamond Pattern (No Cycle)**
   - Structure: A → B, A → C, B → D, C → D
   - Input: D → E (no cycle)
   - Detection: Multiple paths explored, no cycle found
   - Result: Accepted

5. **Disconnected Graph**
   - Structure: A → B, C → D (separate chains)
   - Input: C → E
   - Detection: Only explores C's dependencies
   - Result: Accepted

## Trade-offs and Design Decisions

### Decision 1: When to Check for Cycles
**Chosen:** Check on dependency addition (before saving to database)

**Alternatives:**
- Check periodically in background → Delayed detection
- Check on task status update → Too late, cycle already exists

**Rationale:** Prevent invalid state from entering the system.

### Decision 2: How to Report Cycles
**Chosen:** Return exact cycle path as list of task IDs

**Alternatives:**
- Boolean only (cycle exists: yes/no) → Less helpful for users
- Full graph traversal → Unnecessary information

**Rationale:** Users need to know which tasks form the cycle to fix it.

### Decision 3: Algorithm vs. Database Constraints
**Chosen:** Application-level DFS algorithm

**Alternatives:**
- Database recursive queries → Database-dependent, complex SQL
- Database constraints → Can't prevent cycles in directed graphs

**Rationale:** More portable, easier to test, returns detailed cycle information.

## Testing Strategy

### Unit Tests
1. Test self-dependency detection
2. Test direct cycle (A → B → A)
3. Test indirect cycle (A → B → C → A)
4. Test no cycle scenarios
5. Test performance with 30 tasks

### Integration Tests
1. Create tasks via API
2. Add valid dependencies
3. Attempt to create cycle via API
4. Verify error response with cycle path
5. Verify dependency not saved

### Edge Case Tests
1. Empty dependency list
2. Single task with dependency on itself
3. Long chain of dependencies (10+ levels)
4. Multiple dependency paths to same task

## Conclusion

The DFS-based circular dependency detection algorithm provides:
- ✅ Efficient cycle detection: O(V + E)
- ✅ Exact cycle path reporting
- ✅ Real-time validation before database writes
- ✅ Clear, maintainable implementation
- ✅ Excellent performance for required scale (20-30 tasks)

This approach balances simplicity, efficiency, and user experience, making it the ideal choice for this task dependency management system.
