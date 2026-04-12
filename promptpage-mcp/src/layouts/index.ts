import { YAML as BLANK } from "./blank.js";
import { YAML as BUDGETTRACKER } from "./budget-tracker.js";
import { YAML as CORNELLNOTES } from "./cornell-notes.js";
import { YAML as DAILYPLANNER } from "./daily-planner.js";
import { YAML as DOTGRID } from "./dot-grid.js";
import { YAML as GRAPH } from "./graph.js";
import { YAML as GRATITUDEJOURNAL } from "./gratitude-journal.js";
import { YAML as HABITTRACKER } from "./habit-tracker.js";
import { YAML as MEETINGNOTES } from "./meeting-notes.js";
import { YAML as MONTHLYCALENDAR } from "./monthly-calendar.js";
import { YAML as MOODTRACKER } from "./mood-tracker.js";
import { YAML as MUSICSTAFF } from "./music-staff.js";
import { YAML as PROJECTCANVAS } from "./project-canvas.js";
import { YAML as READINGLOG } from "./reading-log.js";
import { YAML as RECIPECARD } from "./recipe-card.js";
import { YAML as RULED } from "./ruled.js";
import { YAML as STORYBOARD } from "./storyboard.js";
import { YAML as TODO } from "./todo.js";
import { YAML as TRAVELJOURNAL } from "./travel-journal.js";
import { YAML as WEEKLYPLANNER } from "./weekly-planner.js";
import { YAML as WORKOUTLOG } from "./workout-log.js";

export const LAYOUTS: Record<string, string> = {
  blank: BLANK,
  budget_tracker: BUDGETTRACKER,
  cornell_notes: CORNELLNOTES,
  daily_planner: DAILYPLANNER,
  dot_grid: DOTGRID,
  graph: GRAPH,
  gratitude_journal: GRATITUDEJOURNAL,
  habit_tracker: HABITTRACKER,
  meeting_notes: MEETINGNOTES,
  monthly_calendar: MONTHLYCALENDAR,
  mood_tracker: MOODTRACKER,
  music_staff: MUSICSTAFF,
  project_canvas: PROJECTCANVAS,
  reading_log: READINGLOG,
  recipe_card: RECIPECARD,
  ruled: RULED,
  storyboard: STORYBOARD,
  todo: TODO,
  travel_journal: TRAVELJOURNAL,
  weekly_planner: WEEKLYPLANNER,
  workout_log: WORKOUTLOG,
};
