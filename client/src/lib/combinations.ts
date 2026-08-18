export interface Combination {
  id: number;
  name: string;
  callout: string;
  level: "beginner" | "intermediate" | "advanced";
  punches: string[];
}

export const combinations: Combination[] = [
  { id: 1, name: "Jab", callout: "JAB!", level: "beginner", punches: ["1"] },
  { id: 2, name: "Cross", callout: "CROSS!", level: "beginner", punches: ["2"] },
  { id: 3, name: "Jab-Cross", callout: "ONE-TWO!", level: "beginner", punches: ["1", "2"] },
  { id: 4, name: "Double Jab", callout: "DOUBLE JAB!", level: "beginner", punches: ["1", "1"] },
  { id: 5, name: "Jab-Jab-Cross", callout: "JAB JAB CROSS!", level: "beginner", punches: ["1", "1", "2"] },
  { id: 6, name: "Left Hook", callout: "LEFT HOOK!", level: "beginner", punches: ["3"] },
  { id: 7, name: "Right Hook", callout: "RIGHT HOOK!", level: "beginner", punches: ["4"] },
  { id: 8, name: "Left Uppercut", callout: "LEFT UPPERCUT!", level: "beginner", punches: ["5"] },
  { id: 9, name: "Right Uppercut", callout: "RIGHT UPPERCUT!", level: "beginner", punches: ["6"] },
  { id: 10, name: "Jab-Hook", callout: "JAB HOOK!", level: "beginner", punches: ["1", "3"] },
  { id: 11, name: "Cross-Hook", callout: "CROSS HOOK!", level: "beginner", punches: ["2", "3"] },
  { id: 12, name: "One-Two-Three", callout: "ONE TWO THREE!", level: "beginner", punches: ["1", "2", "3"] },
  { id: 13, name: "Body Jab", callout: "BODY JAB!", level: "beginner", punches: ["1b"] },
  { id: 14, name: "Body Cross", callout: "BODY CROSS!", level: "beginner", punches: ["2b"] },
  { id: 15, name: "Jab to Body", callout: "JAB TO THE BODY!", level: "beginner", punches: ["1", "2b"] },
  { id: 16, name: "Triple Jab", callout: "TRIPLE JAB!", level: "beginner", punches: ["1", "1", "1"] },
  { id: 17, name: "Jab-Cross-Jab", callout: "ONE TWO ONE!", level: "beginner", punches: ["1", "2", "1"] },
  { id: 18, name: "Hook-Cross", callout: "HOOK CROSS!", level: "beginner", punches: ["3", "2"] },
  { id: 19, name: "Uppercut-Hook", callout: "UPPERCUT HOOK!", level: "beginner", punches: ["5", "3"] },
  { id: 20, name: "Cross-Hook-Cross", callout: "TWO THREE TWO!", level: "beginner", punches: ["2", "3", "2"] },
  { id: 21, name: "Jab-Uppercut", callout: "JAB UPPERCUT!", level: "beginner", punches: ["1", "6"] },
  { id: 22, name: "Body Hook", callout: "BODY HOOK!", level: "beginner", punches: ["3b"] },
  { id: 23, name: "Jab-Body Hook", callout: "JAB BODY HOOK!", level: "beginner", punches: ["1", "3b"] },
  { id: 24, name: "One-Two-Body", callout: "ONE TWO BODY!", level: "beginner", punches: ["1", "2", "3b"] },
  { id: 25, name: "Double Cross", callout: "DOUBLE CROSS!", level: "beginner", punches: ["2", "2"] },
  { id: 26, name: "Jab-Cross-Hook", callout: "ONE TWO HOOK!", level: "beginner", punches: ["1", "2", "3"] },
  { id: 27, name: "Lead Hook", callout: "LEAD HOOK!", level: "beginner", punches: ["3"] },
  { id: 28, name: "Rear Uppercut", callout: "REAR UPPERCUT!", level: "beginner", punches: ["6"] },
  { id: 29, name: "Jab-Slip-Cross", callout: "JAB SLIP CROSS!", level: "beginner", punches: ["1", "slip", "2"] },
  { id: 30, name: "Power Cross", callout: "POWER CROSS!", level: "beginner", punches: ["2!"] },
  { id: 31, name: "Check Hook", callout: "CHECK HOOK!", level: "beginner", punches: ["3"] },
  { id: 32, name: "Flicker Jab", callout: "FLICKER JAB!", level: "beginner", punches: ["1f", "1f", "1f"] },
  { id: 33, name: "One-One-Two", callout: "JAB JAB CROSS!", level: "beginner", punches: ["1", "1", "2"] },

  { id: 34, name: "Four Punch", callout: "ONE TWO THREE FOUR!", level: "intermediate", punches: ["1", "2", "3", "4"] },
  { id: 35, name: "Classic Six", callout: "ONE TWO THREE TWO THREE TWO!", level: "intermediate", punches: ["1", "2", "3", "2", "3", "2"] },
  { id: 36, name: "Hook to Body Cross", callout: "HOOK BODY CROSS!", level: "intermediate", punches: ["3b", "2"] },
  { id: 37, name: "Uppercut-Cross-Hook", callout: "UPPERCUT CROSS HOOK!", level: "intermediate", punches: ["5", "2", "3"] },
  { id: 38, name: "Double Jab Cross Hook", callout: "JAB JAB CROSS HOOK!", level: "intermediate", punches: ["1", "1", "2", "3"] },
  { id: 39, name: "Body Rip", callout: "BODY RIP!", level: "intermediate", punches: ["3b", "3b", "2"] },
  { id: 40, name: "Power Combo", callout: "POWER COMBO!", level: "intermediate", punches: ["2", "3", "2", "3"] },
  { id: 41, name: "Hook Upper Hook", callout: "HOOK UPPER HOOK!", level: "intermediate", punches: ["3", "6", "3"] },
  { id: 42, name: "Jab Cross Upper", callout: "JAB CROSS UPPERCUT!", level: "intermediate", punches: ["1", "2", "5"] },
  { id: 43, name: "Cross Hook Upper", callout: "CROSS HOOK UPPER!", level: "intermediate", punches: ["2", "3", "6"] },
  { id: 44, name: "Five Punch", callout: "ONE TWO THREE FOUR FIVE!", level: "intermediate", punches: ["1", "2", "3", "4", "5"] },
  { id: 45, name: "Body Attack", callout: "BODY ATTACK!", level: "intermediate", punches: ["1", "2b", "3b", "2"] },
  { id: 46, name: "Lead Hook Cross", callout: "LEAD HOOK CROSS!", level: "intermediate", punches: ["3", "2", "3"] },
  { id: 47, name: "Jab Upper Cross", callout: "JAB UPPER CROSS!", level: "intermediate", punches: ["1", "5", "2"] },
  { id: 48, name: "Double Hook", callout: "DOUBLE HOOK!", level: "intermediate", punches: ["3", "4"] },
  { id: 49, name: "Shovel Hook", callout: "SHOVEL HOOK!", level: "intermediate", punches: ["5", "3", "2"] },
  { id: 50, name: "Cross Upper Cross", callout: "CROSS UPPER CROSS!", level: "intermediate", punches: ["2", "5", "2"] },
  { id: 51, name: "Triple Attack", callout: "TRIPLE ATTACK!", level: "intermediate", punches: ["1", "1", "2", "3", "2"] },
  { id: 52, name: "Inside Fighter", callout: "INSIDE FIGHT!", level: "intermediate", punches: ["3", "6", "3", "6"] },
  { id: 53, name: "Counterpunch", callout: "COUNTER!", level: "intermediate", punches: ["slip", "2", "3", "2"] },
  { id: 54, name: "Step Jab Cross", callout: "STEP JAB CROSS!", level: "intermediate", punches: ["step", "1", "2", "3"] },
  { id: 55, name: "Pivot Attack", callout: "PIVOT ATTACK!", level: "intermediate", punches: ["pivot", "2", "3", "2"] },
  { id: 56, name: "Double Up", callout: "DOUBLE UP!", level: "intermediate", punches: ["1", "2", "1", "2"] },
  { id: 57, name: "Hook Combo", callout: "HOOK COMBO!", level: "intermediate", punches: ["3", "3", "2", "3"] },
  { id: 58, name: "Pressure Fighter", callout: "PRESSURE!", level: "intermediate", punches: ["1", "1", "2", "3", "2", "3"] },
  { id: 59, name: "Range Finder", callout: "FIND THE RANGE!", level: "intermediate", punches: ["1", "1", "1", "2", "3"] },
  { id: 60, name: "Body Breaker", callout: "BREAK THE BODY!", level: "intermediate", punches: ["1", "2b", "3b", "3b", "2"] },
  { id: 61, name: "Overhand Right", callout: "OVERHAND!", level: "intermediate", punches: ["1", "overhand"] },
  { id: 62, name: "Step Back Cross", callout: "STEP BACK CROSS!", level: "intermediate", punches: ["back", "2", "3"] },
  { id: 63, name: "Angle Attack", callout: "ANGLE ATTACK!", level: "intermediate", punches: ["angle", "2", "3", "2"] },
  { id: 64, name: "In and Out", callout: "IN AND OUT!", level: "intermediate", punches: ["1", "2", "3", "back", "1"] },
  { id: 65, name: "Feint Cross", callout: "FEINT CROSS!", level: "intermediate", punches: ["feint", "2", "3", "2"] },
  { id: 66, name: "Speed Combo", callout: "SPEED COMBO!", level: "intermediate", punches: ["1", "2", "1", "2", "3"] },

  { id: 67, name: "Filipino Flash", callout: "FILIPINO FLASH!", level: "advanced", punches: ["1", "2", "3", "2", "5", "2", "3"] },
  { id: 68, name: "Mike Tyson Special", callout: "TYSON SPECIAL!", level: "advanced", punches: ["slip", "slip", "3b", "6", "3"] },
  { id: 69, name: "Ali Shuffle", callout: "ALI SHUFFLE!", level: "advanced", punches: ["1", "1", "2", "shuffle", "1", "2", "3"] },
  { id: 70, name: "Canelo Counter", callout: "CANELO COUNTER!", level: "advanced", punches: ["slip", "3b", "2", "3", "2"] },
  { id: 71, name: "Mexican Style", callout: "MEXICAN STYLE!", level: "advanced", punches: ["3b", "3b", "6", "3", "2", "3"] },
  { id: 72, name: "Philly Shell", callout: "PHILLY SHELL!", level: "advanced", punches: ["shoulder", "2", "3", "pull", "2"] },
  { id: 73, name: "Destruction Combo", callout: "DESTRUCTION!", level: "advanced", punches: ["1", "2", "5", "2", "3", "2", "3", "2"] },
  { id: 74, name: "Southpaw Killer", callout: "SOUTHPAW KILLER!", level: "advanced", punches: ["1", "1", "2", "3", "overhand", "3"] },
  { id: 75, name: "Pressure Sequence", callout: "PRESSURE SEQUENCE!", level: "advanced", punches: ["1", "3b", "2", "3", "6", "3", "2"] },
  { id: 76, name: "Body Destruction", callout: "BODY DESTRUCTION!", level: "advanced", punches: ["1", "2b", "3b", "6", "3b", "2"] },
  { id: 77, name: "Eight Punch", callout: "EIGHT PUNCH COMBO!", level: "advanced", punches: ["1", "2", "3", "2", "3", "6", "3", "2"] },
  { id: 78, name: "Defensive Attack", callout: "DEFENSIVE ATTACK!", level: "advanced", punches: ["slip", "slip", "roll", "3", "2", "3"] },
  { id: 79, name: "Finisher", callout: "FINISH HIM!", level: "advanced", punches: ["1", "2", "5", "3", "2", "3", "2", "3", "2"] },
  { id: 80, name: "Close Range War", callout: "CLOSE RANGE!", level: "advanced", punches: ["3", "6", "3", "6", "3", "6", "2"] },
  { id: 81, name: "Counter Fighter", callout: "COUNTER FIGHTER!", level: "advanced", punches: ["pull", "2", "slip", "3", "2", "3"] },
  { id: 82, name: "Ring General", callout: "RING GENERAL!", level: "advanced", punches: ["1", "1", "pivot", "2", "3", "pivot", "1", "2"] },
  { id: 83, name: "Killer Instinct", callout: "KILLER INSTINCT!", level: "advanced", punches: ["1", "2", "3", "overhand", "3", "6", "3"] },
  { id: 84, name: "Championship Combo", callout: "CHAMPIONSHIP COMBO!", level: "advanced", punches: ["1", "1", "2", "3", "2", "5", "2", "3", "2"] },
  { id: 85, name: "Toe to Toe", callout: "TOE TO TOE!", level: "advanced", punches: ["3", "4", "5", "6", "3", "4", "2"] },
  { id: 86, name: "Surgeon", callout: "BE A SURGEON!", level: "advanced", punches: ["1", "feint", "1", "2", "slip", "2", "3"] },
  { id: 87, name: "Angle Master", callout: "ANGLE MASTER!", level: "advanced", punches: ["angle", "3", "2", "angle", "1", "2", "3"] },
  { id: 88, name: "Speed Demon", callout: "SPEED DEMON!", level: "advanced", punches: ["1", "1", "2", "1", "2", "3", "2", "1", "2"] },
  { id: 89, name: "Power Puncher", callout: "POWER PUNCHER!", level: "advanced", punches: ["1", "overhand", "3b", "6", "overhand"] },
  { id: 90, name: "Complete Fighter", callout: "COMPLETE FIGHTER!", level: "advanced", punches: ["1", "2", "3", "duck", "3b", "6", "3", "2"] },
  { id: 91, name: "Warrior Combo", callout: "WARRIOR COMBO!", level: "advanced", punches: ["1", "2", "3", "4", "5", "6", "3", "2"] },
  { id: 92, name: "Ring IQ", callout: "USE YOUR RING IQ!", level: "advanced", punches: ["feint", "1", "pivot", "2", "3", "back", "1", "2"] },
  { id: 93, name: "Flow State", callout: "FLOW STATE!", level: "advanced", punches: ["1", "2", "slip", "2", "3", "slip", "2", "3", "2"] },
  { id: 94, name: "Nightmare", callout: "NIGHTMARE COMBO!", level: "advanced", punches: ["1", "1", "2", "3", "6", "3", "2", "3", "2", "3"] },
  { id: 95, name: "Legend", callout: "FIGHT LIKE A LEGEND!", level: "advanced", punches: ["1", "2", "roll", "3", "2", "duck", "6", "3", "2"] },
  { id: 96, name: "Immortal", callout: "IMMORTAL COMBO!", level: "advanced", punches: ["1", "2", "3", "4", "5", "6", "3", "2", "3", "2"] },
  { id: 97, name: "Main Event", callout: "MAIN EVENT!", level: "advanced", punches: ["step", "1", "2", "3", "2", "pivot", "1", "2", "3"] },
  { id: 98, name: "Pay Per View", callout: "PAY PER VIEW!", level: "advanced", punches: ["1", "feint", "2", "3", "6", "3", "overhand", "3"] },
  { id: 99, name: "Champion", callout: "FIGHT LIKE A CHAMPION!", level: "advanced", punches: ["1", "1", "2", "3", "2", "5", "6", "3", "2", "3", "2"] },
];

export const coachPhrases = {
  relaxed: ["Nice work, keep it up!", "Good form, stay focused.", "That's the way!", "Keep breathing.", "Looking good!"],
  moderate: ["Faster! Let's go!", "Push through it!", "Don't stop now!", "Dig deep!", "Stay sharp!"],
  aggressive: ["HARDER! GIVE ME MORE!", "IS THAT ALL YOU GOT?!", "PUSH IT! NO EXCUSES!", "WORK! WORK! WORK!", "CHAMPIONS DON'T QUIT!"],
};

export function getCombinationsForLevel(level: string): Combination[] {
  if (level === "advanced") return combinations;
  if (level === "intermediate") return combinations.filter((c) => c.id <= 66);
  return combinations.filter((c) => c.id <= 33);
}

export function getRandomCombination(level: string): Combination {
  const pool = getCombinationsForLevel(level);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function punchLabel(token: string): string {
  const map: Record<string, string> = {
    "1": "Jab",
    "2": "Cross",
    "3": "Left Hook",
    "4": "Right Hook",
    "5": "Left Uppercut",
    "6": "Right Uppercut",
    "1b": "Body Jab",
    "2b": "Body Cross",
    "3b": "Body Hook",
    "1f": "Flicker Jab",
    "2!": "Power Cross",
    slip: "Slip",
    roll: "Roll",
    duck: "Duck",
    pivot: "Pivot",
    step: "Step",
    back: "Step Back",
    angle: "Angle",
    feint: "Feint",
    shoulder: "Shoulder Roll",
    pull: "Pull",
    overhand: "Overhand",
    shuffle: "Shuffle",
  };
  return map[token] || token;
}

export function calloutDelayMs(punchCount: number): number {
  if (punchCount <= 1) return 1500 + Math.random() * 500;
  if (punchCount <= 3) return 2500;
  if (punchCount <= 5) return 3000 + Math.random() * 500;
  return 4000;
}
