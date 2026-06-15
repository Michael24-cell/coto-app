// Optimistic update pattern — implement inline per component using useState.
//
// const previous = currentState
// setState(optimisticValue)       // update immediately
// try {
//   await serverMutation()        // sync in background
// } catch {
//   setState(previous)            // roll back on failure
// }
