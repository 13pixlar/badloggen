import {
  createChore,
  createChoreLog,
  createPerson,
  deleteChore,
  deleteChoreLog,
  deletePerson,
  getLeaderboard,
  listChoreLogs,
  listChores,
  listPersons,
  updateChore,
  type Chore,
  type ChoreLog,
  type ChoreLogInput,
  type LeaderboardEntry,
  type Person,
} from "@/lib/db/browser-db";

export type { Person, Chore, ChoreLog, ChoreLogInput, LeaderboardEntry };

export const api = {
  persons: {
    list: listPersons,
    create: createPerson,
    delete: deletePerson,
  },
  chores: {
    list: listChores,
    create: createChore,
    update: updateChore,
    delete: deleteChore,
  },
  logs: {
    list: listChoreLogs,
    create: createChoreLog,
    delete: deleteChoreLog,
  },
  leaderboard: {
    get: getLeaderboard,
  },
};
