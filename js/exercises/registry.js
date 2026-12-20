import { mountAnatomyViewer } from "../viewer/anatomy-viewer.js";
import { ROW_ANATOMY } from "./anatomy-row.js";
import { PULLDOWN_ANATOMY } from "./anatomy-pulldown.js";
import { INCLINE_PRESS_ANATOMY } from "./anatomy-incline-press.js";
import { CABLE_FLY_ANATOMY } from "./anatomy-cable-fly.js";
import { PUSHDOWN_ANATOMY } from "./anatomy-pushdown.js";
import { EZ_CURL_ANATOMY } from "./anatomy-ez-curl.js";
import { HAMMER_CURL_ANATOMY } from "./anatomy-hammer-curl.js";
import { ASSISTED_DIP_ANATOMY } from "./anatomy-assisted-dip.js";
import { BACK_SQUAT_ANATOMY } from "./anatomy-back-squat.js";
import { RDL_ANATOMY } from "./anatomy-rdl.js";
import { LEG_CURL_ANATOMY } from "./anatomy-leg-curl.js";
import { CALF_RAISE_ANATOMY } from "./anatomy-calf-raise.js";
import { DB_PRESS_ANATOMY } from "./anatomy-db-press.js";
import { LATERAL_RAISE_ANATOMY, WATER_BOTTLE_LATERAL_RAISE_ANATOMY } from "./anatomy-lateral-raise.js";
import { FACE_PULL_ANATOMY } from "./anatomy-face-pull.js";
import { CABLE_CRUNCH_ANATOMY } from "./anatomy-cable-crunch.js";
import { INCLINE_MACHINE_PRESS_ANATOMY } from "./anatomy-incline-machine-press.js";
import { CHEST_ROW_ANATOMY } from "./anatomy-chest-row.js";
import { INVERTED_ROW_ANATOMY } from "./anatomy-inverted-row.js";
import { WATER_BOTTLE_CURL_ANATOMY } from "./anatomy-water-bottle-curl.js";
import { CHAIR_DIP_ANATOMY } from "./anatomy-chair-dip.js";
import { GOBLET_SQUAT_ANATOMY } from "./anatomy-goblet-squat.js";
import { BACKPACK_RDL_ANATOMY } from "./anatomy-backpack-rdl.js";
import { GLUTE_BRIDGE_ANATOMY } from "./anatomy-glute-bridge.js";
import { PIKE_PUSH_UP_ANATOMY } from "./anatomy-pike-push-up.js";
import { PRONE_Y_RAISE_ANATOMY } from "./anatomy-prone-y-raise.js";
import { DEAD_BUG_ANATOMY } from "./anatomy-dead-bug.js";
import { ONE_ARM_BACKPACK_ROW_ANATOMY } from "./anatomy-one-arm-backpack-row.js";
import { INCLINE_DB_PRESS_ANATOMY } from "./anatomy-incline-db-press.js";
import { PULL_UP_ANATOMY } from "./anatomy-pull-up.js";
import { DB_FLY_ANATOMY } from "./anatomy-db-fly.js";
import { SKULL_CRUSHER_ANATOMY } from "./anatomy-skull-crusher.js";
import { DB_CURL_ANATOMY } from "./anatomy-db-curl.js";
import { DB_RDL_ANATOMY } from "./anatomy-db-rdl.js";
import { DB_GOBLET_SQUAT_ANATOMY } from "./anatomy-db-goblet-squat.js";
import { DB_LEG_CURL_ANATOMY } from "./anatomy-db-leg-curl.js";
import { DB_CALF_RAISE_ANATOMY } from "./anatomy-db-calf-raise.js";
import { WEIGHTED_CRUNCH_ANATOMY } from "./anatomy-weighted-crunch.js";
import { REAR_DELT_FLY_ANATOMY } from "./anatomy-rear-delt-fly.js";
import { WEIGHTED_DIP_ANATOMY } from "./anatomy-weighted-dip.js";
import { BENCH_PRESS_ANATOMY, CLOSE_GRIP_BENCH_PRESS_ANATOMY } from "./anatomy-bench-press.js";
import { STRAIGHT_ARM_PULLDOWN_ANATOMY } from "./anatomy-straight-arm-pulldown.js";
import { HANGING_KNEE_RAISE_ANATOMY } from "./anatomy-hanging-knee-raise.js";
import { LEG_EXTENSION_ANATOMY } from "./anatomy-leg-extension.js";
import { SIDE_PLANK_ANATOMY } from "./anatomy-side-plank.js";
import { WALKING_LUNGE_ANATOMY } from "./anatomy-walking-lunge.js";
import { SEATED_CABLE_ROW_ANATOMY } from "./anatomy-seated-cable-row.js";
import { PLANK_ANATOMY } from "./anatomy-plank.js";
import { DB_BENCH_PRESS_ANATOMY, CLOSE_GRIP_DB_PRESS_ANATOMY, SQUEEZE_PRESS_ANATOMY } from "./anatomy-db-bench-press.js";
import { ONE_ARM_DB_ROW_ANATOMY } from "./anatomy-one-arm-db-row.js";
import { LYING_LEG_RAISE_ANATOMY } from "./anatomy-lying-leg-raise.js";
import { REVERSE_LUNGE_ANATOMY } from "./anatomy-reverse-lunge.js";
import { DB_PULLOVER_ANATOMY } from "./anatomy-db-pullover.js";
import { STEP_UP_ANATOMY } from "./anatomy-step-up.js";
import { PUSH_UP_ANATOMY, WIDE_PUSH_UP_ANATOMY, DIAMOND_PUSH_UP_ANATOMY, INCLINE_PUSH_UP_ANATOMY, DECLINE_PUSH_UP_ANATOMY, CLOSE_PUSH_UP_ANATOMY } from "./anatomy-push-up.js";
import { STANDING_BARBELL_PRESS_ANATOMY, STANDING_DB_PRESS_ANATOMY } from "./anatomy-standing-press.js";
import { ARNOLD_PRESS_ANATOMY } from "./anatomy-arnold-press.js";
import { KICKBACK_ANATOMY } from "./anatomy-kickback.js";
import { OVERHEAD_EXTENSION_ANATOMY } from "./anatomy-overhead-extension.js";
import { PEC_DECK_ANATOMY } from "./anatomy-pec-deck.js";
import { SHOULDER_TAP_ANATOMY } from "./anatomy-shoulder-tap.js";
import { HANDSTAND_HOLD_ANATOMY } from "./anatomy-handstand-hold.js";
import { HIP_THRUST_ANATOMY } from "./anatomy-hip-thrust.js";
import { BACKPACK_PULLOVER_ANATOMY } from "./anatomy-backpack-pullover.js";
import { CONCENTRATION_CURL_ANATOMY } from "./anatomy-concentration-curl.js";
import { FRONT_SQUAT_ANATOMY } from "./anatomy-front-squat.js";
import { BULGARIAN_SPLIT_SQUAT_ANATOMY } from "./anatomy-bulgarian-split-squat.js";
import { AB_WHEEL_ANATOMY } from "./anatomy-ab-wheel.js";
import { MEADOWS_ROW_ANATOMY } from "./anatomy-meadows-row.js";
import { PREACHER_CURL_ANATOMY } from "./anatomy-preacher-curl.js";
import { REVERSE_PEC_DECK_ANATOMY } from "./anatomy-reverse-pec-deck.js";
import { INCLINE_CURL_ANATOMY } from "./anatomy-incline-curl.js";
import { PENDLAY_ROW_ANATOMY } from "./anatomy-pendlay-row.js";
import { LYING_LEG_CURL_ANATOMY } from "./anatomy-lying-leg-curl.js";
import { SEATED_CALF_RAISE_ANATOMY } from "./anatomy-seated-calf-raise.js";
import { PALLOF_PRESS_ANATOMY } from "./anatomy-pallof-press.js";
import { LEG_PRESS_ANATOMY } from "./anatomy-leg-press.js";
import { BIRD_DOG_ANATOMY } from "./anatomy-bird-dog.js";
import { PLANK_SAW_ANATOMY } from "./anatomy-plank-saw.js";
import { BICYCLE_CRUNCH_ANATOMY } from "./anatomy-bicycle-crunch.js";
import { TRAP_BAR_DEADLIFT_ANATOMY } from "./anatomy-trap-bar-deadlift.js";
import { DB_HIP_THRUST_ANATOMY } from "./anatomy-db-hip-thrust.js";

const ANATOMY_DEMOS = [[/^(dumbbell )?skull crusher$/i, SKULL_CRUSHER_ANATOMY], [/^bicycle crunch$/i, BICYCLE_CRUNCH_ANATOMY], [/^dumbbell shoulder press$/i, DB_PRESS_ANATOMY], [/^glute-?bridge walkout$/i, GLUTE_BRIDGE_ANATOMY], [/^seated dumbbell curl(, elbow on the thigh)?$/i, DB_CURL_ANATOMY], [/^dumbbell hip thrust/i, DB_HIP_THRUST_ANATOMY], [/^trap[ -]?bar deadlift/i, TRAP_BAR_DEADLIFT_ANATOMY], [/^leg press$/i, LEG_PRESS_ANATOMY], [/^bird dog$/i, BIRD_DOG_ANATOMY], [/^plank saw$/i, PLANK_SAW_ANATOMY], [/^slow bicycle crunch$/i, BICYCLE_CRUNCH_ANATOMY], [/^pallof press/i, PALLOF_PRESS_ANATOMY], [/^pendlay row/i, PENDLAY_ROW_ANATOMY], [/^(barbell row|bent-over (dumbbell|backpack) row|backpack row)/i, ROW_ANATOMY], [/^(lat|neutral-grip) pulldown/i, PULLDOWN_ANATOMY], [/^incline barbell press/i, INCLINE_PRESS_ANATOMY], [/^cable fly/i, CABLE_FLY_ANATOMY], [/^rope pushdown/i, PUSHDOWN_ANATOMY], [/^ez-bar curl/i, EZ_CURL_ANATOMY], [/^(hammer|water-bottle hammer) curl/i, HAMMER_CURL_ANATOMY], [/^assisted dip/i, ASSISTED_DIP_ANATOMY], [/^(back squat|hack squat( or back squat)?)/i, BACK_SQUAT_ANATOMY], [/^romanian deadlift/i, RDL_ANATOMY], [/^seated leg curl/i, LEG_CURL_ANATOMY], [/^lying (\/ seated )?leg curl/i, LYING_LEG_CURL_ANATOMY], [/^(standing calf raise|calf raises)/i, CALF_RAISE_ANATOMY], [/^seated (db|dumbbell) shoulder press/i, DB_PRESS_ANATOMY], [/^(db|dumbbell) lateral raise/i, LATERAL_RAISE_ANATOMY], [/^face pulls?/i, FACE_PULL_ANATOMY], [/^band face pull/i, FACE_PULL_ANATOMY], [/^meadows row/i, MEADOWS_ROW_ANATOMY], [/^one-arm dumbbell row, elbow out/i, MEADOWS_ROW_ANATOMY], [/^front squat/i, FRONT_SQUAT_ANATOMY], [/^(bulgarian |rear-foot-elevated )?split squat/i, BULGARIAN_SPLIT_SQUAT_ANATOMY], [/^sissy squat or leg extension/i, LEG_EXTENSION_ANATOMY], [/^heels-elevated squat/i, BACK_SQUAT_ANATOMY], [/^single-leg (dumbbell )?calf raise/i, CALF_RAISE_ANATOMY], [/^seated (dumbbell )?calf raise/i, SEATED_CALF_RAISE_ANATOMY], [/^ab wheel rollout/i, AB_WHEEL_ANATOMY], [/^slow dead bug/i, DEAD_BUG_ANATOMY], [/^preacher curl/i, PREACHER_CURL_ANATOMY], [/^cable crunch/i, CABLE_CRUNCH_ANATOMY], [/^incline machine press/i, INCLINE_MACHINE_PRESS_ANATOMY], [/^chest-supported (db |dumbbell )?row/i, CHEST_ROW_ANATOMY], [/^push-?up$/i, PUSH_UP_ANATOMY], [/^wide push-?up$/i, WIDE_PUSH_UP_ANATOMY], [/^diamond push-?up$/i, DIAMOND_PUSH_UP_ANATOMY], [/^incline push-?up$/i, INCLINE_PUSH_UP_ANATOMY], [/^decline push-?up$/i, DECLINE_PUSH_UP_ANATOMY], [/^inverted row/i, INVERTED_ROW_ANATOMY], [/^water-bottle curl$/i, WATER_BOTTLE_CURL_ANATOMY], [/^(chair|bench) dip$/i, CHAIR_DIP_ANATOMY], [/^backpack goblet squat$/i, GOBLET_SQUAT_ANATOMY], [/^backpack romanian deadlift$/i, BACKPACK_RDL_ANATOMY], [/^glute bridge$/i, GLUTE_BRIDGE_ANATOMY], [/hip thrust/i, HIP_THRUST_ANATOMY], [/backpack pullover/i, BACKPACK_PULLOVER_ANATOMY], [/concentration curl/i, CONCENTRATION_CURL_ANATOMY], [/^pike push-?up$/i, PIKE_PUSH_UP_ANATOMY], [/^prone y raise$/i, PRONE_Y_RAISE_ANATOMY], [/dead bug/i, DEAD_BUG_ANATOMY], [/^one-arm backpack row$/i, ONE_ARM_BACKPACK_ROW_ANATOMY], [/^incline (db|dumbbell) press$/i, INCLINE_DB_PRESS_ANATOMY], [/^(pull-?up or assisted pull-?up|(band-)?assisted pull-?up|weighted pull-?up|neutral-grip pull-?up|chin-?up|pull-?up)$/i, PULL_UP_ANATOMY], [/^(db|dumbbell) fly$/i, DB_FLY_ANATOMY], [/^(db|dumbbell) skull crusher$/i, SKULL_CRUSHER_ANATOMY], [/^((db|dumbbell|water-bottle) curl( \+ overhead (dumbbell|backpack|cable) extension)?|seated water-bottle curl, elbow on the thigh)$/i, DB_CURL_ANATOMY], [/^(db|dumbbell) romanian deadlift$/i, DB_RDL_ANATOMY], [/^((db|dumbbell) )?goblet squat$/i, DB_GOBLET_SQUAT_ANATOMY], [/^(db|dumbbell) leg curl$/i, DB_LEG_CURL_ANATOMY], [/^standing (db|dumbbell) calf raise$/i, DB_CALF_RAISE_ANATOMY], [/^water-bottle lateral raise$/i, WATER_BOTTLE_LATERAL_RAISE_ANATOMY], [/^weighted crunch$/i, WEIGHTED_CRUNCH_ANATOMY], [/^(rear-delt ((db|dumbbell) )?fly(, elbows high)?|bent-over (water-bottle )?rear-delt raise)$/i, REAR_DELT_FLY_ANATOMY], [/^weighted dips?$/i, WEIGHTED_DIP_ANATOMY], [/^(barbell )?bench press$/i, BENCH_PRESS_ANATOMY], [/^straight-arm pulldown$/i, STRAIGHT_ARM_PULLDOWN_ANATOMY], [/^hanging (knee|leg) raise$/i, HANGING_KNEE_RAISE_ANATOMY], [/^leg extension$/i, LEG_EXTENSION_ANATOMY], [/^side plank$/i, SIDE_PLANK_ANATOMY], [/^walking lunge$/i, WALKING_LUNGE_ANATOMY], [/^seated cable row$/i, SEATED_CABLE_ROW_ANATOMY], [/^plank$/i, PLANK_ANATOMY], [/^(db|dumbbell) bench press$/i, DB_BENCH_PRESS_ANATOMY], [/^(one-arm (db|dumbbell)|single-arm cable) row$/i, ONE_ARM_DB_ROW_ANATOMY], [/^lying leg raise$/i, LYING_LEG_RAISE_ANATOMY], [/^reverse lunge$/i, REVERSE_LUNGE_ANATOMY], [/^(db|dumbbell) pullover$/i, DB_PULLOVER_ANATOMY], [/^step-?up$/i, STEP_UP_ANATOMY], [/^(flat barbell bench press|flat machine press)$/i, BENCH_PRESS_ANATOMY], [/^close-grip bench press$/i, CLOSE_GRIP_BENCH_PRESS_ANATOMY], [/^flat dumbbell press$/i, DB_BENCH_PRESS_ANATOMY], [/^close-grip dumbbell press$/i, CLOSE_GRIP_DB_PRESS_ANATOMY], [/^squeeze press$/i, SQUEEZE_PRESS_ANATOMY], [/^incline barbell or dumbbell press$/i, INCLINE_PRESS_ANATOMY], [/^cable crossovers$/i, CABLE_FLY_ANATOMY], [/^pec deck$/i, PEC_DECK_ANATOMY], [/^reverse pec deck$/i, REVERSE_PEC_DECK_ANATOMY], [/^incline (dumbbell|db) curl/i, INCLINE_CURL_ANATOMY], [/^dumbbell fly on the floor$/i, DB_FLY_ANATOMY], [/^(push-up finisher|push-up with a pause|slow push-up)$/i, PUSH_UP_ANATOMY], [/^slow wide push-up$/i, WIDE_PUSH_UP_ANATOMY], [/^close push-up$/i, CLOSE_PUSH_UP_ANATOMY], [/^(push-up to plank shoulder tap|plank shoulder tap)$/i, SHOULDER_TAP_ANATOMY], [/^diamond push-up \+ overhead (backpack|dumbbell) extension$/i, DIAMOND_PUSH_UP_ANATOMY], [/^pike push-up \+ diamond push-up \+ (water-bottle|dumbbell) curl$/i, PIKE_PUSH_UP_ANATOMY], [/^dumbbell skull crusher \+ overhead extension$/i, SKULL_CRUSHER_ANATOMY], [/^(triceps rope pushdown|straight-bar pushdown)$/i, PUSHDOWN_ANATOMY], [/^dumbbell kickback$/i, KICKBACK_ANATOMY], [/^overhead (dumbbell|cable|backpack|water-bottle) extension$/i, OVERHEAD_EXTENSION_ANATOMY], [/^standing barbell press$/i, STANDING_BARBELL_PRESS_ANATOMY], [/^standing dumbbell press$/i, STANDING_DB_PRESS_ANATOMY], [/^(machine shoulder press|water-bottle shoulder press)$/i, DB_PRESS_ANATOMY], [/^arnold press$/i, ARNOLD_PRESS_ANATOMY], [/^handstand hold against the wall$/i, HANDSTAND_HOLD_ANATOMY], [/^(cable lateral raises?|lateral raises|leaning dumbbell lateral raise|machine lateral raise|seated dumbbell lateral raise|lateral raise \+ skull crusher \+ (dumbbell curl|cable curl \(giant set\)))$/i, LATERAL_RAISE_ANATOMY], [/^(leaning water-bottle raise|slow water-bottle lateral raise)$/i, WATER_BOTTLE_LATERAL_RAISE_ANATOMY]];

export function exerciseDemo(anim, name) {
  const label = String(name || "");
  const anatomy = ANATOMY_DEMOS.find(function (entry) { return entry[0].test(label); });
  if(!anatomy)return null;
  const classicOnly=/^(a^)$/.test(label.trim()); // exercises that must keep the classic renderer — add names here
  return {anatomy:anatomy[1],studio:!classicOnly}
}

export function mountExerciseViewer(container, spec) {
  return mountAnatomyViewer(container, spec);
}
export { setGender, getGender } from "../viewer/anatomy-engine.js";
