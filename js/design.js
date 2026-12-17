/* Choice design used in this draft: 16 tasks in 2 blocks of 8, two unlabelled programmes per task.
   Level codes point to the levels in ATTRIBUTES (config.js), counting from 0.
   Built with a D-efficient search (MNL, zero priors, dummy coding) and a check that
   no task shows the same level on more than two features.
   Replace with the final NGENE design when it is ready. */
window.DCE_DESIGN = {
  dError: 0.485,
  maxAbsCorr: 0.328,
  tasks: [
    {"id": 1, "block": 1, "A": [1, 2, 2, 0, 2, 0, 1], "B": [2, 1, 1, 2, 1, 2, 0]},
    {"id": 2, "block": 1, "A": [2, 2, 2, 2, 2, 1, 0], "B": [0, 0, 0, 1, 0, 0, 3]},
    {"id": 3, "block": 1, "A": [0, 1, 0, 2, 2, 1, 3], "B": [1, 2, 1, 1, 1, 2, 1]},
    {"id": 4, "block": 1, "A": [1, 1, 0, 1, 1, 0, 2], "B": [0, 2, 1, 0, 0, 1, 3]},
    {"id": 5, "block": 1, "A": [0, 2, 1, 2, 0, 0, 2], "B": [1, 0, 2, 1, 2, 2, 3]},
    {"id": 6, "block": 1, "A": [1, 0, 2, 1, 0, 1, 0], "B": [2, 1, 0, 0, 1, 2, 1]},
    {"id": 7, "block": 1, "A": [2, 0, 2, 0, 0, 0, 2], "B": [0, 1, 1, 1, 1, 1, 1]},
    {"id": 8, "block": 1, "A": [0, 0, 1, 2, 2, 2, 2], "B": [2, 1, 0, 0, 0, 1, 0]},
    {"id": 9, "block": 2, "A": [1, 0, 0, 2, 2, 1, 1], "B": [0, 2, 2, 1, 1, 0, 3]},
    {"id": 10, "block": 2, "A": [0, 0, 0, 0, 1, 1, 2], "B": [1, 1, 1, 2, 0, 0, 3]},
    {"id": 11, "block": 2, "A": [1, 0, 1, 0, 1, 0, 3], "B": [0, 1, 2, 1, 0, 2, 1]},
    {"id": 12, "block": 2, "A": [0, 0, 0, 2, 0, 2, 0], "B": [2, 1, 1, 1, 2, 1, 2]},
    {"id": 13, "block": 2, "A": [1, 2, 0, 2, 1, 1, 3], "B": [2, 0, 1, 0, 2, 0, 1]},
    {"id": 14, "block": 2, "A": [2, 0, 2, 2, 1, 1, 1], "B": [1, 2, 1, 0, 2, 2, 0]},
    {"id": 15, "block": 2, "A": [1, 1, 2, 0, 0, 2, 2], "B": [2, 2, 0, 1, 2, 0, 0]},
    {"id": 16, "block": 2, "A": [0, 1, 2, 0, 1, 0, 0], "B": [2, 2, 0, 1, 0, 2, 2]}
  ]
};
