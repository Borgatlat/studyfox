// The Desmos course (canvas: DesmosCourse): each move with problems solved in Desmos and by hand.
// Text uses $...$ for math and **...** for bold. A step's `latex` is typed into the live calculator.
// Generated once from the redesign canvas; edit here from now on.
export const DESMOS_LESSONS = [
 {
  "g": "Basics",
  "title": "Type it in",
  "when": "ANY QUESTION WITH A FUNCTION",
  "sub": "Functions, powers, plugging in",
  "idea": "Desmos is a calculator that remembers. **Name a function once**, then ask it for any value.",
  "mistakes": [
   "Typing 2x2 for $2x^2$. Use **^** for powers: 2x^2.",
   "Forgetting the parentheses: f(4), not f4.",
   "Using y= when you mean f(x)= . You can’t ask y for a value."
  ],
  "useOn": "Any “what is $f(4)$?” question, and checking answers you got by hand.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 1 · Q9",
    "tag": "Algebra",
    "text": "The function $h$ is defined by $h(x) = \\sqrt{x} + 250$. What is the value of $h(x)$ when $x = 64$?",
    "opts": [
     "8",
     "250",
     "258",
     "314"
    ],
    "correct": 2,
    "whys": [
     "$8$ is $\\sqrt{64}$ alone. You still have to add $250$.",
     "$250$ leaves out the $\\sqrt{x}$ part.",
     "",
     "$314$ adds $64$ instead of $\\sqrt{64}$."
    ],
    "answer": "258",
    "after": "$\\sqrt{64} = 8$, and $8 + 250 = 258$.",
    "win": [
     -10,
     100,
     -20,
     300
    ],
    "steps": [
     {
      "say": "Name the function. Type sqrt for the square root.",
      "type": "h(x)=sqrt(x)+250",
      "latex": "h(x)=\\sqrt{x}+250",
      "shows": "A curve that starts at height 250.",
      "value": "",
      "why": "Naming it $h$ saves it, so you can ask for any input without retyping.",
      "not": "Typing sqrt(x+250). That puts the $250$ under the square root."
     },
     {
      "say": "Ask for $h(64)$.",
      "type": "h(64)",
      "latex": "h(64)",
      "shows": "$= 258$",
      "value": "= 258",
      "why": "“The value of $h(x)$ when $x = 64$” means put $64$ in for $x$.",
      "not": "Answering $64$. That’s the input, not the output."
     }
    ],
    "hand": [
     {
      "h": "Put 64 in for x",
      "t": "$h(64) = \\sqrt{64} + 250$",
      "why": "“When $x = 64$” means replace every $x$ with $64$."
     },
     {
      "h": "Take the square root first",
      "t": "$\\sqrt{64} = 8$",
      "why": "The root applies to x before anything is added."
     },
     {
      "h": "Add",
      "t": "$8 + 250 = 258$",
      "why": ""
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 2 · Q5",
    "tag": "Algebra",
    "text": "The function $f$ is defined by $f(x) = 7(3x + 2)$. For what value of $x$ does $f(x) = 77$?",
    "opts": [
     "3",
     "11",
     "25",
     "1,631"
    ],
    "correct": 0,
    "whys": [
     "",
     "$11$ is what $3x + 2$ equals. Keep going: $3x + 2 = 11$ gives $x = 3$.",
     "$25$ comes from dropping the $7$: $3x + 2 = 77$.",
     "$1{,}631$ is $f(77)$. Here $77$ is the output, and the question asks for the input."
    ],
    "answer": "3",
    "after": "$7(3 \\cdot 3 + 2) = 7(11) = 77$",
    "win": [
     -2,
     6,
     -20,
     120
    ],
    "steps": [
     {
      "say": "Name the function.",
      "type": "f(x)=7(3x+2)",
      "latex": "f(x)=7(3x+2)",
      "shows": "A steep line.",
      "value": "",
      "why": "With $f$ named, you can compare its height to $77$."
     },
     {
      "say": "Graph the output they give you.",
      "type": "y=77",
      "latex": "y=77",
      "shows": "A flat line at 77.",
      "value": "",
      "why": "“$f(x) = 77$” asks where the function’s height is $77$. A horizontal line marks that height.",
      "not": "Typing f(77). That puts $77$ in as the input; here $77$ is the output."
     },
     {
      "say": "Click where they cross. Read the x.",
      "type": "",
      "latex": "",
      "shows": "$(3, 77)$, so $x = 3$.",
      "value": "",
      "why": "At the crossing the function’s height is exactly $77$, and the $x$ there is the input that produces it.",
      "not": "Answering $77$, the $y$ of the crossing."
     }
    ],
    "hand": [
     {
      "h": "Set the function equal to 77",
      "t": "$7(3x + 2) = 77$",
      "why": ""
     },
     {
      "h": "Divide both sides by 7",
      "t": "$3x + 2 = 11$",
      "why": "The 7 is the last thing done to x, so undo it first."
     },
     {
      "h": "Subtract 2, then divide by 3",
      "t": "$3x = 9$, so $x = 3$",
      "why": "Check: $7(3 \\cdot 3 + 2) = 7 \\cdot 11 = 77$."
     }
    ]
   },
   {
    "tab": "Plug in",
    "tag": "Algebra",
    "text": "If $f(x) = 2x^2 - 3x + 1$, what is the value of $f(4)$?",
    "answer": "21",
    "after": "$2(16) - 12 + 1 = 21$",
    "win": [
     -3,
     6,
     -5,
     30
    ],
    "steps": [
     {
      "say": "Name the function.",
      "type": "f(x)=2x^2-3x+1",
      "latex": "f(x)=2x^{2}-3x+1",
      "shows": "The parabola, and $f$ is saved.",
      "value": "",
      "not": "Type **2x^2**, not 2x2. Without the ^, Desmos doesn’t square anything, and you get a straight line instead of a parabola.",
      "why": "Naming it $f$ saves it, so you can ask for any input without retyping."
     },
     {
      "say": "Ask for $f(4)$.",
      "type": "f(4)",
      "latex": "f(4)",
      "shows": "$= 21$ on the right of the line.",
      "value": "= 21",
      "not": "Type **f(4)**, not f4 or y(4). Without parentheses Desmos sees $f$ times $4$, and $y$ isn’t a function name, so it can’t take an input.",
      "why": "$f(4)$ puts $4$ in for every $x$."
     }
    ],
    "whyNot": "Not $45$: that comes from losing the minus in $-3x$, so $+12$ instead of $-12$.",
    "hand": [
     {
      "h": "Put 4 in for x",
      "t": "$f(4) = 2(4)^2 - 3(4) + 1$"
     },
     {
      "h": "Square first",
      "t": "$2(16) - 12 + 1$",
      "why": "Exponents come before multiplying: $4^2 = 16$, then times $2$."
     },
     {
      "h": "Finish",
      "t": "$32 - 12 + 1 = 21$"
     }
    ]
   }
  ]
 },
 {
  "g": "Basics",
  "title": "Solve by graphing",
  "when": "ONE EQUATION, ONE UNKNOWN",
  "sub": "Where two sides meet",
  "idea": "Graph each side of the equation. **Where they cross, the x-value is a solution.**",
  "mistakes": [
   "Reading the $y$-value. For “solve for $x$,” the answer is the first number.",
   "Missing a second crossing off-screen. Zoom out once before you answer.",
   "Picking the negative one when the question asks for the positive solution."
  ],
  "useOn": "Quadratics, absolute value, radicals, and any equation that’s slow to solve by hand.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 1 · Q4",
    "tag": "Advanced Math",
    "text": "$6x^2 - 30 = 120$. What is the positive solution to the given equation?",
    "opts": [
     "5",
     "15",
     "25",
     "150"
    ],
    "correct": 0,
    "whys": [
     "",
     "$15$ comes from $6x^2 = 90$: the $30$ was subtracted instead of added.",
     "$25$ is $x^2$. Take the square root.",
     "$150$ is $6x^2$. Divide by $6$, then take the square root."
    ],
    "answer": "5",
    "after": "$6(25) - 30 = 120$",
    "win": [
     -8,
     8,
     -40,
     160
    ],
    "steps": [
     {
      "say": "Graph the left side.",
      "type": "y=6x^2-30",
      "latex": "y=6x^{2}-30",
      "shows": "A parabola.",
      "value": "",
      "why": "Each side of the equation is a function of $x$. Where they’re equal, their graphs meet.",
      "not": "Typing 6x2. Without the ^ it isn’t squared."
     },
     {
      "say": "Graph the right side.",
      "type": "y=120",
      "latex": "y=120",
      "shows": "A flat line at 120.",
      "value": "",
      "why": "The right side is a number, so its graph is a horizontal line at that height.",
      "not": "Graphing only the left side and reading its $x$-intercepts. Those solve $6x^2 - 30 = 0$, not $= 120$."
     },
     {
      "say": "Click both crossings. Pick the positive x.",
      "type": "",
      "latex": "",
      "shows": "$(-5, 120)$ and $(5, 120)$. Positive: $5$.",
      "value": "",
      "why": "A parabola that opens up crosses a high horizontal line twice, once on each side.",
      "not": "Answering $120$, the height of both crossings."
     }
    ],
    "hand": [
     {
      "h": "Add 30 to both sides",
      "t": "$6x^2 = 150$",
      "why": "Get the $x^2$ term alone first."
     },
     {
      "h": "Divide by 6",
      "t": "$x^2 = 25$",
      "why": ""
     },
     {
      "h": "Take the square root",
      "t": "$x = 5$ or $x = -5$",
      "why": "Both $5^2$ and $(-5)^2$ are $25$. The question wants the positive one."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 1 · Q19",
    "tag": "Advanced Math",
    "text": "$x^2 + 9x + 11 = 0$. One solution to the given equation can be written as $x = \\dfrac{-9 + \\sqrt{k}}{2}$, where $k$ is a constant. What is the value of $k$?",
    "answer": "37",
    "after": "$k = 9^2 - 4(1)(11) = 81 - 44 = 37$",
    "whyNot": "Not $125$: that adds $44$ instead of subtracting it. Not $-1.459$: that’s the solution $x$, not $k$.",
    "win": [
     -10,
     3,
     -12,
     12
    ],
    "steps": [
     {
      "say": "Graph the left side as y =.",
      "type": "y=x^2+9x+11",
      "latex": "y=x^{2}+9x+11",
      "shows": "A parabola crossing the x-axis twice.",
      "value": "",
      "why": "Solutions of “$= 0$” are where the graph crosses the $x$-axis, because there $y = 0$."
     },
     {
      "say": "Click the crossing on the right.",
      "type": "",
      "latex": "",
      "shows": "$(-1.459, 0)$. Click it for more digits: $-1.45862$.",
      "value": "",
      "why": "$\\dfrac{-9 + \\sqrt{k}}{2}$ adds the square root, so it’s the larger solution: the crossing on the right.",
      "not": "Using the left crossing, $-7.541$. That one is $\\dfrac{-9 - \\sqrt{k}}{2}$."
     },
     {
      "say": "Let **~** find $k$: the form on the left, the crossing on the right.",
      "type": "[(-9+sqrt(k))/2]~[-1.45862]",
      "latex": "\\left[\\frac{-9+\\sqrt{k}}{2}\\right]\\sim\\left[-1.45862\\right]",
      "shows": "$k \\approx 37.0000$, so $k = 37$.",
      "value": "k = 37",
      "why": "~ finds the $k$ that makes the formula equal the solution you just read. The tiny leftover decimal comes from rounding the crossing.",
      "not": "Stopping at $-1.459$. That’s $x$; the question asks for $k$."
     }
    ],
    "hand": [
     {
      "h": "Match it to the quadratic formula",
      "t": "$x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$ with $a = 1$, $b = 9$, $c = 11$",
      "why": "The given form is the quadratic formula with the $+$ sign, so $k$ is whatever is under the root."
     },
     {
      "h": "Compute what’s under the root",
      "t": "$k = b^2 - 4ac = 81 - 4(1)(11) = 81 - 44 = 37$",
      "why": "Watch the minus: $-4ac$ subtracts $44$."
     }
    ]
   },
   {
    "tab": "Quadratic",
    "tag": "Advanced Math",
    "text": "What is the positive solution to $x^2 + 2x = 15$?",
    "answer": "3",
    "after": "The graphs cross at $x = -5$ and $x = 3$. The positive one is $3$.",
    "win": [
     -8,
     6,
     -5,
     30
    ],
    "steps": [
     {
      "say": "Graph the left side.",
      "type": "y=x^2+2x",
      "latex": "y=x^{2}+2x",
      "shows": "A parabola.",
      "value": "",
      "not": "Graph the left side as it is, then the right side. Don’t graph only $y = x^2 + 2x$ and read its $x$-intercepts: those are $0$ and $-2$, the solutions to $x^2 + 2x = 0$, not $= 15$.",
      "why": "Each side is a function of $x$. Where they’re equal, the graphs meet."
     },
     {
      "say": "Graph the right side.",
      "type": "y=15",
      "latex": "y=15",
      "shows": "A flat line at 15.",
      "value": "",
      "not": "Type **y=15**, not x=15. $x = 15$ is a vertical line and doesn’t show where the left side reaches $15$.",
      "why": "The right side is a number, so its graph is a horizontal line."
     },
     {
      "say": "Click both gray points where they cross.",
      "type": "",
      "latex": "",
      "shows": "$(-5, 15)$ and $(3, 15)$. The $x$-values are the solutions.",
      "value": "",
      "not": "The solutions are the **$x$-values**, $-5$ and $3$, not the $y$-value $15$. Every crossing has $y = 15$ because that’s the line you drew.",
      "why": "At each crossing the two sides are equal, so its $x$ solves the equation."
     }
    ],
    "whyNot": "Not $-5$: it is a solution, but the question asks for the positive one. Not $15$: that’s the height of the line.",
    "hand": [
     {
      "h": "Move everything to one side",
      "t": "$x^2 + 2x - 15 = 0$"
     },
     {
      "h": "Factor",
      "t": "$(x + 5)(x - 3) = 0$",
      "why": "Two numbers that multiply to $-15$ and add to $2$: $5$ and $-3$."
     },
     {
      "h": "Solve",
      "t": "$x = -5$ or $x = 3$. The positive one is $3$."
     }
    ]
   }
  ]
 },
 {
  "g": "Solving",
  "title": "Systems of equations",
  "when": "TWO EQUATIONS, TWO UNKNOWNS",
  "sub": "Click the crossing",
  "idea": "Type both equations as they are. **The crossing point is $(x, y)$** for the whole system.",
  "mistakes": [
   "Answering $x$ when the question asks for $x + y$, or for $y$.",
   "A sign typo. Check each line against the question before you click.",
   "No crossing? Parallel lines mean **no solution**. Same line means **infinitely many**."
  ],
  "useOn": "Every linear system, plus line-and-parabola systems.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 1 · Q5",
    "tag": "Algebra",
    "text": "$x + y = 118$ and $x + y + y = 150$. The solution to the given system of equations is $(x, y)$. What is the value of $y$?",
    "answer": "32",
    "after": "The lines cross at $(86, 32)$.",
    "whyNot": "Not $86$: that’s $x$.",
    "win": [
     -10,
     160,
     -20,
     140
    ],
    "steps": [
     {
      "say": "Type the first equation as it is.",
      "type": "x+y=118",
      "latex": "x+y=118",
      "shows": "A line.",
      "value": "",
      "why": "Desmos graphs equations in any form, so there’s nothing to rearrange."
     },
     {
      "say": "Type the second exactly as written, with both $y$’s.",
      "type": "x+y+y=150",
      "latex": "x+y+y=150",
      "shows": "A second line.",
      "value": "",
      "why": "$x + y + y$ is $x + 2y$. Typing it as written avoids a slip.",
      "not": "Reading it as $x + y = 150$. Then the lines are parallel and never cross."
     },
     {
      "say": "Click the crossing. Read the y.",
      "type": "",
      "latex": "",
      "shows": "$(86, 32)$, so $y = 32$.",
      "value": "",
      "why": "The crossing is the one point on both lines, so it makes both equations true.",
      "not": "Answering $86$, the $x$."
     }
    ],
    "hand": [
     {
      "h": "Notice what changed",
      "t": "The second equation is the first one plus one more $y$: $(x + y) + y = 150$.",
      "why": ""
     },
     {
      "h": "Substitute",
      "t": "$118 + y = 150$",
      "why": "The first equation says $x + y = 118$."
     },
     {
      "h": "Solve",
      "t": "$y = 32$",
      "why": ""
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 1 · Q12",
    "tag": "Advanced Math",
    "text": "$x + 7 = 15$ and $y = 3x^2 - 2$. At what point $(x, y)$ do the graphs of the equations in the given system intersect?",
    "opts": [
     "(8, 190)",
     "(8, 194)",
     "(15, 673)",
     "(22, 1,450)"
    ],
    "correct": 0,
    "whys": [
     "",
     "$194$ adds the $2$: $3(64) + 2$.",
     "$x = 15$ skips solving $x + 7 = 15$.",
     "$x = 22$ adds $7$ instead of subtracting it."
    ],
    "answer": "$(8, 190)$",
    "after": "$x = 8$, and $3(64) - 2 = 190$.",
    "win": [
     -2,
     12,
     -20,
     260
    ],
    "steps": [
     {
      "say": "Type the first equation.",
      "type": "x+7=15",
      "latex": "x+7=15",
      "shows": "A vertical line at $x = 8$.",
      "value": "",
      "why": "An equation with only $x$ is a vertical line: every point on it has the same $x$.",
      "not": "Expecting a slanted line. There’s no $y$ in this equation."
     },
     {
      "say": "Type the second.",
      "type": "y=3x^2-2",
      "latex": "y=3x^{2}-2",
      "shows": "A steep parabola.",
      "value": "",
      "why": ""
     },
     {
      "say": "Zoom out if needed. Click the crossing.",
      "type": "",
      "latex": "",
      "shows": "$(8, 190)$",
      "value": "",
      "why": "The parabola is steep, so the crossing is high up.",
      "not": "Deciding there’s no crossing because it’s off the screen. Zoom out once first."
     }
    ],
    "hand": [
     {
      "h": "Solve the first equation",
      "t": "$x = 15 - 7 = 8$",
      "why": ""
     },
     {
      "h": "Put x into the second",
      "t": "$y = 3(8)^2 - 2 = 3(64) - 2 = 190$",
      "why": "Square first, then multiply by 3, then subtract."
     },
     {
      "h": "Write the point",
      "t": "$(8, 190)$",
      "why": ""
     }
    ]
   },
   {
    "tab": "Linear",
    "tag": "Algebra",
    "text": "$3x + 2y = 16$ and $x - y = 2$. What is the value of $x + y$?",
    "answer": "6",
    "after": "The lines cross at $(4, 2)$, and $4 + 2 = 6$.",
    "win": [
     -2,
     9,
     -4,
     9
    ],
    "steps": [
     {
      "say": "Type the first equation as it is. No need to solve for y.",
      "type": "3x+2y=16",
      "latex": "3x+2y=16",
      "shows": "A line.",
      "value": "",
      "not": "Solving for $y$ by hand first ($y = 8 - 1.5x$). It’s an extra step where signs slip, and Desmos graphs $3x + 2y = 16$ just as it is.",
      "why": "Desmos graphs any linear equation, so there’s nothing to rearrange."
     },
     {
      "say": "Type the second one.",
      "type": "x-y=2",
      "latex": "x-y=2",
      "shows": "A second line.",
      "value": "",
      "not": "$x - y = 2$, not $y - x = 2$. Swapping the order gives a different line, and the crossing moves to $(2.4, 4.4)$."
     },
     {
      "say": "Click the crossing, then answer what they asked.",
      "type": "4+2",
      "latex": "4+2",
      "shows": "$(4, 2)$, then $4 + 2 = 6$.",
      "value": "= 6",
      "not": "The crossing is $(4, 2)$, but the answer isn’t $4$ or $2$. The question asks for $x + y$. Reread the last line before you answer.",
      "why": "The crossing is on both lines, so it solves both equations."
     }
    ],
    "whyNot": "Not $4$ (that’s $x$) and not $2$ (that’s $y$).",
    "hand": [
     {
      "h": "Solve the simpler one for x",
      "t": "$x - y = 2$ gives $x = y + 2$"
     },
     {
      "h": "Substitute",
      "t": "$3(y + 2) + 2y = 16$, so $5y = 10$ and $y = 2$"
     },
     {
      "h": "Find x, then add",
      "t": "$x = 4$, so $x + y = 6$"
     }
    ]
   }
  ]
 },
 {
  "g": "Solving",
  "title": "Vertex, max and min",
  "when": "MINIMUM, MAXIMUM, VERTEX",
  "sub": "Click the turning point",
  "idea": "Desmos marks the turning point of a parabola. **Click it to see both numbers.**",
  "mistakes": [
   "Giving the $x$-value when they ask for the minimum **value**. The value is the $y$.",
   "Giving $f(0)$, the $y$-intercept, instead of the lowest point.",
   "A maximum only exists when the $x^2$ term is negative."
  ],
  "useOn": "Minimum or maximum value, vertex, “at what $x$ does the height peak?”",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 2 · Q22 (simpler)",
    "tag": "Advanced Math",
    "text": "$f(x) = 2x^2 - 16x + 35$. What is the minimum value of $f(x)$?",
    "answer": "3",
    "after": "The lowest point is $(4, 3)$.",
    "whyNot": "Not $4$: that’s where the minimum happens. Not $35$: that’s $f(0)$.",
    "win": [
     -2,
     10,
     -5,
     40
    ],
    "steps": [
     {
      "say": "Type the function.",
      "type": "f(x)=2x^2-16x+35",
      "latex": "f(x)=2x^{2}-16x+35",
      "shows": "A parabola opening up.",
      "value": "",
      "why": "The $x^2$ term is positive, so it opens up and has a lowest point."
     },
     {
      "say": "Click the lowest point.",
      "type": "",
      "latex": "",
      "shows": "$(4, 3)$. Minimum value: $3$.",
      "value": "",
      "why": "The minimum value is the smallest output: the $y$ of the lowest point.",
      "not": "Answering $4$, the $x$."
     }
    ],
    "hand": [
     {
      "h": "Find the x of the vertex",
      "t": "$x = -\\dfrac{b}{2a} = -\\dfrac{-16}{2(2)} = 4$",
      "why": "A parabola is symmetric, and its turning point is at $-\\tfrac{b}{2a}$."
     },
     {
      "h": "Plug it in",
      "t": "$f(4) = 2(16) - 64 + 35 = 3$",
      "why": "The minimum value is the output at that x."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 2 · Q22",
    "tag": "Advanced Math",
    "text": "$f(x) = -5x^2 + 40x - 60$. The function $f$ is defined by the given equation. Which of the following equivalent forms of the equation displays the maximum value of the function as a constant or coefficient?",
    "opts": [
     "$f(x) = -5x^2 + 30x + 10x - 60$",
     "$f(x) = -5x(x - 6) + 10(x - 6)$",
     "$f(x) = -5(x - 4)^2 + 20$",
     "$f(x) = -5(x - 6)(x - 2)$"
    ],
    "correct": 2,
    "whys": [
     "This only splits $40x$ into two terms. No number in it is the maximum.",
     "Factoring by grouping shows the root $6$, not the maximum.",
     "",
     "Factored form shows the roots, $6$ and $2$. The maximum is between them but isn’t written."
    ],
    "answer": "(C)",
    "after": "The vertex is $(4, 20)$, and only C shows the $20$.",
    "win": [
     -1,
     8,
     -10,
     30
    ],
    "steps": [
     {
      "say": "Type the function.",
      "type": "f(x)=-5x^2+40x-60",
      "latex": "f(x)=-5x^{2}+40x-60",
      "shows": "A parabola opening down.",
      "value": "",
      "why": "A negative $x^2$ term means it opens down, so it has a maximum."
     },
     {
      "say": "Click the top point.",
      "type": "",
      "latex": "",
      "shows": "$(4, 20)$. The maximum value is $20$.",
      "value": "",
      "why": "The maximum value is the $y$ of the vertex.",
      "not": "Looking for a $4$ in the choices. The question asks for the maximum **value**, $20$."
     },
     {
      "say": "Find the choice with $20$ written in it.",
      "type": "",
      "latex": "",
      "shows": "Only C: $-5(x - 4)^2 + 20$.",
      "value": "",
      "why": "Vertex form $a(x - h)^2 + k$ shows the vertex $(h, k)$, so $k = 20$ is the maximum.",
      "not": "Picking D because it’s factored. Factored form shows the roots, not the maximum."
     }
    ],
    "hand": [
     {
      "h": "Find the vertex x",
      "t": "$x = -\\dfrac{40}{2(-5)} = 4$",
      "why": ""
     },
     {
      "h": "Find the maximum value",
      "t": "$f(4) = -5(16) + 160 - 60 = 20$",
      "why": ""
     },
     {
      "h": "Write vertex form",
      "t": "$-5(x - 4)^2 + 20$: choice C",
      "why": "In $a(x - h)^2 + k$, the constant $k$ is the maximum or minimum value."
     }
    ]
   },
   {
    "tab": "Minimum",
    "tag": "Advanced Math",
    "text": "$f(x) = 3x^2 - 12x + 7$. What is the minimum value of $f(x)$?",
    "answer": "−5",
    "after": "The lowest point is $(2, -5)$. The value is the $y$: $-5$.",
    "win": [
     -2,
     6,
     -8,
     14
    ],
    "steps": [
     {
      "say": "Type the function.",
      "type": "f(x)=3x^2-12x+7",
      "latex": "f(x)=3x^{2}-12x+7",
      "shows": "A parabola opening up.",
      "value": "",
      "not": "Type the whole function, including the $3$. Without it, $x^2 - 12x + 7$ has its lowest point at $(6, -29)$: a different parabola.",
      "why": "A positive $x^2$ term means it opens up and has a lowest point."
     },
     {
      "say": "Click the lowest point.",
      "type": "",
      "latex": "",
      "shows": "$(2, -5)$. Minimum value: $-5$. It happens at $x = 2$.",
      "value": "",
      "not": "The minimum **value** is the $y$-coordinate, $-5$, not the $x$-coordinate $2$. And not $7$: that’s where the curve crosses the $y$-axis, $f(0)$, which isn’t the lowest point.",
      "why": "The minimum value is the smallest output: the $y$ of the vertex."
     }
    ],
    "whyNot": "Not $2$: that’s where the minimum happens, not what it is. Not $7$: that’s $f(0)$.",
    "hand": [
     {
      "h": "x of the vertex",
      "t": "$x = -\\dfrac{-12}{2(3)} = 2$"
     },
     {
      "h": "Plug it in",
      "t": "$f(2) = 12 - 24 + 7 = -5$"
     }
    ]
   }
  ]
 },
 {
  "g": "Solving",
  "title": "Sliders for “how many solutions”",
  "when": "A CONSTANT YOU HAVE TO FIND",
  "sub": "Drag until it fits",
  "idea": "Type the letter you don’t know. Desmos makes it a **slider**. Drag it and watch what changes.",
  "mistakes": [
   "**No solution** means parallel: same slope, different intercept.",
   "**Infinitely many** means the same line: same slope and same intercept.",
   "Sliders move in steps of 0.1. Type the value into the slider if you need it exact."
  ],
  "useOn": "“For what value of $k$ does the system have no solution?” and other questions with a letter constant.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 1 · Q16",
    "tag": "Advanced Math",
    "text": "Which quadratic equation has exactly one distinct real solution?",
    "opts": [
     "$(x - 9)^2 = 0$",
     "$(x - 9)^2 = -36$",
     "$(x - 9)^2 = 36$",
     "$(x - 9)^2 = 81$"
    ],
    "correct": 0,
    "whys": [
     "",
     "A square can’t be negative, so this has no real solutions.",
     "$x - 9 = 6$ or $-6$: two solutions.",
     "$x - 9 = 9$ or $-9$: two solutions."
    ],
    "answer": "(A)",
    "after": "Only $0$ touches the parabola at exactly one point, its vertex.",
    "win": [
     0,
     18,
     -40,
     90
    ],
    "steps": [
     {
      "say": "Type the left side once.",
      "type": "y=(x-9)^2",
      "latex": "y=(x-9)^{2}",
      "shows": "A parabola with its lowest point at (9, 0).",
      "value": "",
      "why": "Every choice has the same left side. Only the right side changes."
     },
     {
      "say": "Type the right side as a slider, $c$.",
      "type": "y=c",
      "latex": "y=c",
      "shows": "A flat line you can drag.",
      "value": "",
      "why": "Each choice is “$(x - 9)^2 = $ a number.” One slider tries all four numbers on one graph."
     },
     {
      "say": "Set $c$ to $-36$, $0$, $36$, $81$. Count crossings.",
      "type": "c=0",
      "latex": "c=0",
      "shows": "At $c = 0$ the line just touches the vertex: one crossing. Negative: none. Positive: two.",
      "value": "",
      "why": "The number of crossings is the number of real solutions.",
      "not": "Thinking a negative number gives one solution. That line sits below the whole parabola, so it gives none."
     }
    ],
    "hand": [
     {
      "h": "Undo the square",
      "t": "$(x - 9)^2 = c$ means $x - 9 = \\pm\\sqrt{c}$",
      "why": ""
     },
     {
      "h": "Check each c",
      "t": "$c > 0$: two answers. $c = 0$: one, $x = 9$. $c < 0$: none.",
      "why": "$+\\sqrt{0}$ and $-\\sqrt{0}$ are the same number, so they make one solution."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 1 · Q25",
    "tag": "Algebra",
    "text": "$4x + 6y = 9$. The given equation is one equation in a system of two linear equations. If the system of equations has at least one solution, which of the following equations could be the other equation in the system? I. $6x + 9y = 13.5$ II. $2x + 3y = 5$",
    "opts": [
     "I only",
     "II only",
     "I and II",
     "Neither I nor II"
    ],
    "correct": 0,
    "whys": [
     "",
     "II has the same slope but a different intercept: parallel lines, no solution.",
     "II is parallel to the given line, so it never meets it.",
     "I is the same line as the given one, so every point on it is a solution."
    ],
    "answer": "(A) I only",
    "after": "I is the given equation times $1.5$: the same line. II is parallel: no solution.",
    "win": [
     -4,
     6,
     -4,
     6
    ],
    "steps": [
     {
      "say": "Type the given equation.",
      "type": "4x+6y=9",
      "latex": "4x+6y=9",
      "shows": "A line.",
      "value": "",
      "why": ""
     },
     {
      "say": "Type equation I.",
      "type": "6x+9y=13.5",
      "latex": "6x+9y=13.5",
      "shows": "It lands exactly on top of the first line.",
      "value": "",
      "why": "The same line shares every point: infinitely many solutions, which counts as “at least one.”",
      "not": "Thinking Desmos didn’t graph it. Turn the first line off and you’ll see I is right there."
     },
     {
      "say": "Type equation II.",
      "type": "2x+3y=5",
      "latex": "2x+3y=5",
      "shows": "A separate line, parallel to the first.",
      "value": "",
      "why": "Parallel lines never meet: no solution.",
      "not": "Picking II because $2x + 3y$ is half of $4x + 6y$. Half of $9$ is $4.5$, not $5$."
     }
    ],
    "hand": [
     {
      "h": "Scale I to compare",
      "t": "$6x + 9y = 13.5$ divided by $1.5$ is $4x + 6y = 9$.",
      "why": "Same equation, so the same line."
     },
     {
      "h": "Scale II to compare",
      "t": "$2x + 3y = 5$ times $2$ is $4x + 6y = 10$.",
      "why": "Same left side, different right side: parallel lines."
     },
     {
      "h": "Answer",
      "t": "I only.",
      "why": ""
     }
    ]
   },
   {
    "tab": "No solution",
    "tag": "Algebra",
    "text": "In the system $y = 4x + 1$ and $y = kx - 3$, $k$ is a constant. For what value of $k$ does the system have no solution?",
    "answer": "4",
    "after": "At $k = 4$ the lines are parallel and never cross.",
    "win": [
     -5,
     5,
     -8,
     8
    ],
    "steps": [
     {
      "say": "Type the first line.",
      "type": "y=4x+1",
      "latex": "y=4x+1",
      "shows": "A line with slope $4$.",
      "value": "",
      "not": "Read the slope off this line now: $4$. You’ll compare the second line’s slope to it."
     },
     {
      "say": "Type the second. Click “add slider: $k$”.",
      "type": "y=kx-3",
      "latex": "y=kx-3",
      "shows": "A slider for $k$ under the line.",
      "value": "",
      "not": "Click “add slider” instead of typing a number for $k$. The point is to watch the second line change as $k$ changes.",
      "why": "A slider lets you try every $k$ instead of guessing one."
     },
     {
      "say": "Drag $k$ until the lines never meet.",
      "type": "k=4",
      "latex": "k=4",
      "shows": "At $k = 4$ the lines are parallel.",
      "value": "",
      "not": "No solution means **same slope, different intercepts**, so $k = 4$. Not $k = -3$: that’s the second line’s intercept, and changing $k$ doesn’t move it. Not $-\\tfrac14$: perpendicular lines still cross.",
      "why": "Parallel lines never meet, so there’s no solution."
     }
    ],
    "whyNot": "Not $-3$ (that’s an intercept) and not $-\\tfrac14$ (perpendicular lines cross once).",
    "hand": [
     {
      "h": "No solution means parallel",
      "t": "Equal slopes, different intercepts."
     },
     {
      "h": "Match the slopes",
      "t": "$k = 4$. The intercepts, $1$ and $-3$, are already different."
     }
    ]
   }
  ]
 },
 {
  "g": "Solving",
  "title": "Let ~ do the algebra",
  "when": "SOLVE FOR A LETTER, ANY EQUATION",
  "sub": "Regression as an equation solver",
  "idea": "Put the **left side in one list** and the **right side in another**, joined by **~**. Desmos finds the letters that make both sides equal, even when there are several equations.",
  "rule": [
   {
    "w": "Left list",
    "m": "[left side, left side, …]"
   },
   {
    "w": "~",
    "m": "means “equals” here"
   },
   {
    "w": "Right list",
    "m": "[right side, right side, …]"
   },
   {
    "w": "Unknowns",
    "m": "any letter except x and y"
   }
  ],
  "mistakes": [
   "Using **=** instead of **~**. With =, Desmos only graphs; ~ makes it solve.",
   "Calling the unknown $x$ or $y$. Rename it, like $k$ or $n$.",
   "Not checking **RMSE = 0**. If it isn’t 0, there’s a typo, or no exact solution.",
   "Equations with two answers, like quadratics: ~ gives you one of them. Graph it to see both."
  ],
  "useOn": "Linear equations with fractions or parentheses, systems of two or three equations, finding constants like $a$ and $c$ from points, and exponent equations. Works the same on the ACT.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 1 · Q2 (one step further)",
    "tag": "Algebra",
    "text": "If $3(x - 4) + 2 = 2x + 9$, what is the value of $x$?",
    "answer": "19",
    "after": "$3(15) + 2 = 47$ and $2(19) + 9 = 47$.",
    "whyNot": "Not $11$: that comes from distributing $3(x - 4)$ as $3x - 4$.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Rename $x$ to $k$.",
      "type": "",
      "latex": "",
      "shows": "You’ll solve $3(k - 4) + 2 = 2k + 9$.",
      "value": "",
      "why": "Desmos uses $x$ for the graph’s horizontal axis. Any other letter is an unknown it can solve for.",
      "not": "Keeping $x$. Desmos then draws a vertical line instead of giving a number."
     },
     {
      "say": "Left side in one list, right side in the other, **~** between.",
      "type": "[3(k-4)+2]~[2k+9]",
      "latex": "\\left[3\\left(k-4\\right)+2\\right]\\sim\\left[2k+9\\right]",
      "shows": "$k = 19$, RMSE $= 0$.",
      "value": "k = 19",
      "why": "~ asks for the $k$ that makes the two sides match. RMSE $= 0$ means they match exactly, so $19$ really is the solution.",
      "not": "Using = instead of ~. With =, Desmos makes a slider for $k$ and waits for you."
     }
    ],
    "hand": [
     {
      "h": "Distribute the 3",
      "t": "$3x - 12 + 2 = 2x + 9$",
      "why": "The $3$ multiplies both $x$ and $-4$."
     },
     {
      "h": "Combine like terms",
      "t": "$3x - 10 = 2x + 9$",
      "why": ""
     },
     {
      "h": "Get x alone",
      "t": "$x - 10 = 9$, so $x = 19$",
      "why": "Subtract $2x$ from both sides, then add $10$."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 1 · Q27",
    "tag": "Algebra",
    "text": "For a particular phone, the linear function $f$ gives the predicted battery life, in hours, for screen brightness settings between 100 and 500 nits. According to this function, the battery life is $25$ hours at $140$ nits and $13$ hours at $380$ nits. The equation $f(x) = -\\tfrac{1}{20}(x - a) + 25$ defines $f$, where $x$ is the brightness and $a$ is a constant. What is the value of $a$?",
    "answer": "140",
    "after": "When $x = a$, $f(x) = 25$, and the text says $f = 25$ at $x = 140$.",
    "whyNot": "Not $380$: that’s where $f = 13$. Not $25$: that’s an output.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Write one fact as a sentence: at $x = 380$, $f = 13$. Leave $a$ as the unknown.",
      "type": "[-1/20(380-a)+25]~[13]",
      "latex": "\\left[-\\frac{1}{20}\\left(380-a\\right)+25\\right]\\sim\\left[13\\right]",
      "shows": "$a = 140$, RMSE $= 0$.",
      "value": "a = 140",
      "why": "Plugging in a known input and output leaves $a$ as the only unknown, so ~ can find it.",
      "not": "Typing $x$ in the list. Plug in the number, $380$."
     },
     {
      "say": "Check it with the other fact.",
      "type": "-1/20(140-a)+25",
      "latex": "-\\frac{1}{20}\\left(140-a\\right)+25",
      "shows": "$= 25$. Both facts work.",
      "value": "= 25",
      "why": "A second fact catches a typo: if this weren’t 25, something was typed wrong."
     }
    ],
    "hand": [
     {
      "h": "Look at the form",
      "t": "$f(x) = -\\tfrac{1}{20}(x - a) + 25$",
      "why": "When $x = a$, the parentheses are $0$, so $f(a) = 25$."
     },
     {
      "h": "Find where f is 25",
      "t": "The text says $f = 25$ at $x = 140$.",
      "why": ""
     },
     {
      "h": "Conclude",
      "t": "$a = 140$",
      "why": "That’s the shortcut the test rewards: no algebra once you see it."
     }
    ]
   },
   {
    "tab": "Harder: exponents",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 2 · Q19",
    "tag": "Advanced Math",
    "text": "$\\sqrt{p^5} = t^4$. In the given equation, $p > 1$ and $t > 1$. If $t = p^{n - 1}$, where $n$ is a constant, what is the value of $n$?",
    "answer": "$\\tfrac{13}{8}$, or $1.625$",
    "after": "$p^{5/2} = p^{4(n - 1)}$, so $4n - 4 = \\tfrac52$ and $n = \\tfrac{13}{8}$.",
    "whyNot": "Not $\\tfrac{9}{4}$: that comes from $4(n - 1) = 5$, forgetting that the square root halves the exponent.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Any $p > 1$ works. Pick an easy one.",
      "type": "p=2",
      "latex": "p=2",
      "shows": "$p = 2$",
      "value": "",
      "why": "The equation holds for every $p > 1$, so $n$ can’t depend on which $p$ you choose. A number lets Desmos compute.",
      "not": "Leaving $p$ as a letter in the ~ line. Then there are two unknowns and one sentence."
     },
     {
      "say": "Replace $t$ with $p^{n-1}$, then use **~**.",
      "type": "[sqrt(p^5)]~[(p^(n-1))^4]",
      "latex": "\\left[\\sqrt{p^{5}}\\right]\\sim\\left[\\left(p^{n-1}\\right)^{4}\\right]",
      "shows": "$n = 1.625$, RMSE $= 0$.",
      "value": "n = 1.625",
      "why": "Substituting $t = p^{n-1}$ leaves one unknown, $n$."
     }
    ],
    "hand": [
     {
      "h": "Write the root as a power",
      "t": "$\\sqrt{p^5} = p^{5/2}$",
      "why": "A square root is the $\\tfrac12$ power."
     },
     {
      "h": "Substitute for t",
      "t": "$t^4 = (p^{n-1})^4 = p^{4(n-1)}$",
      "why": "Power of a power: multiply the exponents."
     },
     {
      "h": "Same base, so equal exponents",
      "t": "$\\tfrac52 = 4n - 4$",
      "why": "$p > 1$, so equal powers of $p$ need equal exponents."
     },
     {
      "h": "Solve",
      "t": "$4n = \\tfrac{13}{2}$, so $n = \\tfrac{13}{8}$",
      "why": ""
     }
    ]
   },
   {
    "tab": "One equation",
    "tag": "Algebra",
    "text": "If $3(2k - 5) = 4k + 7$, what is the value of $k$?",
    "answer": "11",
    "after": "$3(22 - 5) = 51$ and $4(11) + 7 = 51$. Both sides match.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Left side in one list, right side in the other, **~** between. Use $k$, not $x$.",
      "type": "[3(2k-5)]~[4k+7]",
      "latex": "\\left[3\\left(2k-5\\right)\\right]\\sim\\left[4k+7\\right]",
      "shows": "Parameter $k = 11$. **RMSE = 0**, so it’s exact.",
      "value": "k = 11",
      "not": "Use **~**, not =. With =, Desmos tries to graph the equation and offers a slider for $k$; ~ tells it to solve. And use $k$, not $x$: Desmos treats $x$ as the graph’s axis, not an unknown to find.",
      "why": "~ finds the $k$ that makes both lists match. RMSE $= 0$ means an exact match."
     }
    ],
    "whyNot": "Not $6$: that’s what you get by hand if you distribute $3(2k - 5)$ as $6k - 5$ instead of $6k - 15$.",
    "hand": [
     {
      "h": "Distribute",
      "t": "$6k - 15 = 4k + 7$",
      "why": "$3$ multiplies both $2k$ and $-5$."
     },
     {
      "h": "Collect the k terms",
      "t": "$2k - 15 = 7$",
      "why": "Subtract $4k$ from both sides."
     },
     {
      "h": "Solve",
      "t": "$2k = 22$, so $k = 11$"
     }
    ]
   },
   {
    "tab": "System",
    "tag": "Algebra",
    "text": "$2a + 3b = 19$ and $5a - b = 5$. What is the value of $a + b$?",
    "answer": "7",
    "after": "$a = 2$, $b = 5$, so $a + b = 7$.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Both left sides in one list, both right sides in the other, in the same order.",
      "type": "[2a+3b,5a-b]~[19,5]",
      "latex": "\\left[2a+3b,5a-b\\right]\\sim\\left[19,5\\right]",
      "shows": "$a = 2$, $b = 5$, RMSE $= 0$.",
      "value": "a = 2   b = 5",
      "not": "Keep the two lists in the same order: $2a + 3b$ pairs with $19$ because both are first. Typing $[5, 19]$ on the right would pair each left side with the wrong number and give a different answer.",
      "why": "Each spot on the left pairs with the same spot on the right: two sentences, two unknowns."
     },
     {
      "say": "Answer what they asked.",
      "type": "2+5",
      "latex": "2+5",
      "shows": "$= 7$",
      "value": "= 7",
      "not": "Answer $a + b$, not $a$ or $b$ alone. Reread what the question asks."
     }
    ],
    "whyNot": "Not $2$ or $5$: those are $a$ and $b$ separately.",
    "hand": [
     {
      "h": "Solve the second for b",
      "t": "$b = 5a - 5$"
     },
     {
      "h": "Substitute",
      "t": "$2a + 3(5a - 5) = 19$, so $17a = 34$ and $a = 2$"
     },
     {
      "h": "Find b and add",
      "t": "$b = 5$, so $a + b = 7$"
     }
    ]
   },
   {
    "tab": "Find the constants",
    "tag": "Advanced Math",
    "text": "$f(x) = ax^2 - 3x + c$, where $a$ and $c$ are constants. If $f(1) = 4$ and $f(2) = 13$, what is the value of $a$?",
    "answer": "4",
    "after": "$a + c = 7$ and $4a + c = 19$, so $a = 4$ and $c = 3$.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Write each fact with the numbers already plugged in for $x$.",
      "type": "[a(1)^2-3(1)+c,a(2)^2-3(2)+c]~[4,13]",
      "latex": "\\left[a\\left(1\\right)^{2}-3\\left(1\\right)+c,a\\left(2\\right)^{2}-3\\left(2\\right)+c\\right]\\sim\\left[4,13\\right]",
      "shows": "$a = 4$, $c = 3$, RMSE $= 0$.",
      "value": "a = 4   c = 3",
      "not": "Plug in the inputs yourself: $f(1) = 4$ becomes $a(1)^2 - 3(1) + c$ on the left and $4$ on the right. Don’t type $x$ in the list: Desmos treats $x$ as the graph variable, not a number.",
      "why": "Each fact becomes one sentence with numbers in place of $x$: two sentences, two unknowns."
     }
    ],
    "whyNot": "Not $3$: that’s $c$. The question asks for $a$.",
    "hand": [
     {
      "h": "Use f(1) = 4",
      "t": "$a - 3 + c = 4$, so $a + c = 7$"
     },
     {
      "h": "Use f(2) = 13",
      "t": "$4a - 6 + c = 13$, so $4a + c = 19$"
     },
     {
      "h": "Subtract the first from the second",
      "t": "$3a = 12$, so $a = 4$",
      "why": "Subtracting removes $c$."
     }
    ]
   },
   {
    "tab": "Exponent",
    "tag": "Advanced Math",
    "text": "If $2^{n + 3} = 128$, what is the value of $n$?",
    "answer": "4",
    "after": "$2^7 = 128$, so $n + 3 = 7$ and $n = 4$.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Same move. It works on exponents too.",
      "type": "[2^(n+3)]~[128]",
      "latex": "\\left[2^{n+3}\\right]\\sim\\left[128\\right]",
      "shows": "$n = 4$, RMSE $= 0$.",
      "value": "n = 4",
      "not": "Keep the parentheses: 2^(n+3), not 2^n+3. Without them Desmos solves $2^n + 3 = 128$ and gives $n \\approx 6.97$.",
      "why": "~ finds the $n$ that makes $2^{n+3}$ equal $128$."
     }
    ],
    "whyNot": "Not $7$: that’s $n + 3$, the whole exponent. Subtract $3$.",
    "hand": [
     {
      "h": "Write 128 as a power of 2",
      "t": "$128 = 2^7$"
     },
     {
      "h": "Same base, so equal exponents",
      "t": "$n + 3 = 7$"
     },
     {
      "h": "Solve",
      "t": "$n = 4$"
     }
    ]
   }
  ]
 },
 {
  "g": "Data",
  "title": "Percent chains",
  "when": "“A IS 35% OF B…”",
  "sub": "Lists + ~ solve them all at once",
  "idea": "Put **the letters in one list**, put **what each one equals in a second list**, and join them with **~**. Desmos solves every unknown at once.",
  "rule": [
   {
    "w": "Left list",
    "m": "[A, B, C]"
   },
   {
    "w": "~",
    "m": "means “is”"
   },
   {
    "w": "Right list",
    "m": "[35% of B, 120% of C, …]"
   },
   {
    "w": "Known number",
    "m": "its own line: A=3"
   }
  ],
  "mistakes": [
   "Using **=** instead of **~**. Only ~ makes Desmos solve for the letters.",
   "More unknowns than sentences. Count them: each letter you don’t know needs one relationship.",
   "Naming an unknown $x$ or $y$. Those are graph variables. Use any other letter, like $n$ or $p$.",
   "Not checking **RMSE = 0**. If it isn’t 0, a sentence was typed wrong."
  ],
  "useOn": "Percent of, percent chains, “is what percent of,” and “what number” questions. Works the same on the ACT.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 2 · Q20 (simpler)",
    "tag": "Problem-Solving and Data Analysis",
    "text": "The number $a$ is $40\\%$ less than the number $b$. The number $b$ is $150\\%$ greater than $80$. What is the value of $a$?",
    "answer": "120",
    "after": "$b = 2.5 \\times 80 = 200$ and $a = 0.6 \\times 200 = 120$.",
    "whyNot": "Not $72$: that uses $b = 150\\%$ of $80 = 120$. “$150\\%$ greater than” means $250\\%$ of.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Translate “$40\\%$ less than $b$.”",
      "type": "",
      "latex": "",
      "shows": "$a$ is $60\\%$ of $b$.",
      "value": "",
      "why": "$40\\%$ less leaves $100\\% - 40\\% = 60\\%$.",
      "not": "Writing $40\\%$ of $b$. That’s how much smaller $a$ is, not what $a$ is."
     },
     {
      "say": "Translate “$150\\%$ greater than $80$.”",
      "type": "",
      "latex": "",
      "shows": "$b$ is $250\\%$ of $80$.",
      "value": "",
      "why": "Greater by $150\\%$ means the original $100\\%$ plus $150\\%$ more.",
      "not": "Writing $150\\%$ of $80$. That’s $1.5$ times $80$, not $150\\%$ more."
     },
     {
      "say": "Both sentences, **~** between the lists.",
      "type": "[a,b]~[60% of b,250% of 80]",
      "latex": "\\left[a,b\\right]\\sim\\left[60\\%\\operatorname{of}b,250\\%\\operatorname{of}80\\right]",
      "shows": "$a = 120$, $b = 200$, RMSE $= 0$.",
      "value": "a = 120   b = 200",
      "why": "Each letter on the left is matched with the sentence in the same position on the right, so Desmos solves both at once."
     }
    ],
    "hand": [
     {
      "h": "Find b",
      "t": "$b = 80 + 1.5(80) = 2.5(80) = 200$",
      "why": ""
     },
     {
      "h": "Find a",
      "t": "$a = 200 - 0.4(200) = 0.6(200) = 120$",
      "why": ""
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 2 · Q20",
    "tag": "Problem-Solving and Data Analysis",
    "text": "The number $a$ is $35\\%$ less than the number $b$. The number $b$ is $240\\%$ greater than $150$. What is the value of $a$?",
    "answer": "331.5",
    "after": "$b = 3.4 \\times 150 = 510$ and $a = 0.65 \\times 510 = 331.5$.",
    "whyNot": "Not $234$: that uses $b = 240\\%$ of $150 = 360$. Not $178.5$: that’s $35\\%$ of $510$, how much less, not $a$.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Translate “$35\\%$ less than $b$.”",
      "type": "",
      "latex": "",
      "shows": "$a$ is $65\\%$ of $b$.",
      "value": "",
      "why": "$100\\% - 35\\% = 65\\%$.",
      "not": "Writing $35\\%$ of $b$."
     },
     {
      "say": "Translate “$240\\%$ greater than $150$.”",
      "type": "",
      "latex": "",
      "shows": "$b$ is $340\\%$ of $150$.",
      "value": "",
      "why": "$100\\% + 240\\% = 340\\%$.",
      "not": "Writing $240\\%$ of $150$. That’s $360$, not $510$."
     },
     {
      "say": "Both sentences, **~** between.",
      "type": "[a,b]~[65% of b,340% of 150]",
      "latex": "\\left[a,b\\right]\\sim\\left[65\\%\\operatorname{of}b,340\\%\\operatorname{of}150\\right]",
      "shows": "$a = 331.5$, $b = 510$, RMSE $= 0$.",
      "value": "a = 331.5   b = 510",
      "why": ""
     }
    ],
    "hand": [
     {
      "h": "Find b",
      "t": "$b = 150 \\times 3.4 = 510$",
      "why": ""
     },
     {
      "h": "Find a",
      "t": "$a = 510 \\times 0.65 = 331.5$",
      "why": ""
     }
    ]
   },
   {
    "tab": "Three links",
    "tag": "Problem-Solving and Data Analysis",
    "text": "$A$ is $35\\%$ of $B$, $B$ is $120\\%$ of $C$, and $C$ is $p\\%$ of $A$. If $A = 3$, what is the value of $p$?",
    "answer": "about 238.1",
    "after": "$B = \\dfrac{3}{0.35} \\approx 8.571$, $C = \\dfrac{8.571}{1.2} \\approx 7.143$, and $p = \\dfrac{7.143}{3} \\cdot 100 \\approx 238.1$",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Type the number you know on its own line.",
      "type": "A=3",
      "latex": "A=3",
      "shows": "$A = 3$. Desmos adds a slider. Leave it.",
      "value": "",
      "not": "Use **=** for the number you know, not ~. $A = 3$ is a fact, not something for Desmos to solve.",
      "why": "A number you know is a fact, so it gets its own line with =."
     },
     {
      "say": "Letters on the left, what each one is on the right, **~** in the middle.",
      "type": "[A,B,C]~[35% of B,120% of C,p% of A]",
      "latex": "\\left[A,B,C\\right]\\sim\\left[35\\%\\operatorname{of}B,120\\%\\operatorname{of}C,p\\%\\operatorname{of}A\\right]",
      "shows": "Regression parameters: $B = 8.57143$, $C = 7.14286$, $p = 238.09524$. **RMSE = 0**, so every sentence is exactly true.",
      "value": "B = 8.57143   C = 7.14286   p = 238.09524",
      "not": "“$A$ is $35\\%$ of $B$” puts $A$ on the left and “$35\\%$ of $B$” on the right. Flipped, it says $B$ is $35\\%$ of $A$, a different sentence, and every number after it is wrong.",
      "why": "Each letter on the left is matched with the sentence in the same spot on the right."
     }
    ],
    "whyNot": "Not about $42$: that’s $A$ as a percent of $C$ ($3 \\div 7.143$). The question asks for $C$ as a percent of $A$.",
    "hand": [
     {
      "h": "B from A",
      "t": "$3 = 0.35B$, so $B \\approx 8.571$"
     },
     {
      "h": "C from B",
      "t": "$B = 1.2C$, so $C \\approx 7.143$"
     },
     {
      "h": "p from C",
      "t": "$C = \\tfrac{p}{100}A$, so $p = \\tfrac{7.143}{3} \\times 100 \\approx 238.1$"
     }
    ]
   },
   {
    "tab": "What percent",
    "tag": "Problem-Solving and Data Analysis",
    "text": "$A$ is $60\\%$ of $B$, and $B$ is $30\\%$ of $C$. $A$ is what percent of $C$?",
    "answer": "18%",
    "after": "$0.60 \\times 0.30 = 0.18$, so $A$ is always $18\\%$ of $C$, whatever $C$ is.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "No number given? Pick an easy one for $C$.",
      "type": "C=100",
      "latex": "C=100",
      "shows": "$C = 100$.",
      "value": "",
      "not": "Any number works for $C$ because the answer is a percent, not an amount; $100$ just makes it easy. Don’t skip this line: without it there are more unknowns than sentences.",
      "why": "The answer is a percent, so any starting number works. 100 is easy to read."
     },
     {
      "say": "Add the question as a third sentence: “$A$ is $p\\%$ of $C$.” $A$ shows up twice because two sentences are about it.",
      "type": "[A,B,A]~[60% of B,30% of C,p% of C]",
      "latex": "\\left[A,B,A\\right]\\sim\\left[60\\%\\operatorname{of}B,30\\%\\operatorname{of}C,p\\%\\operatorname{of}C\\right]",
      "shows": "$p = 18$, so $18\\%$.",
      "value": "A = 18   B = 30   p = 18",
      "not": "Don’t leave out the third sentence. It’s the question itself, and it’s what makes Desmos find $p$.",
      "why": "The third sentence is the question itself."
     }
    ],
    "whyNot": "Not $90\\%$: percents in a chain multiply ($0.6 \\times 0.3$); they don’t add.",
    "hand": [
     {
      "h": "Chain the percents",
      "t": "$A = 0.6B = 0.6(0.3C) = 0.18C$",
      "why": "Percents along a chain multiply."
     },
     {
      "h": "Answer",
      "t": "$18\\%$"
     }
    ]
   },
   {
    "tab": "P% of what",
    "tag": "Problem-Solving and Data Analysis",
    "text": "$18$ is $45\\%$ of what number?",
    "answer": "40",
    "after": "$0.45 \\times 40 = 18$",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "One sentence works too. Call the unknown $n$, not $x$.",
      "type": "[18]~[45% of n]",
      "latex": "\\left[18\\right]\\sim\\left[45\\%\\operatorname{of}n\\right]",
      "shows": "$n = 40$.",
      "value": "n = 40",
      "not": "$18$ goes on the left because “$18$ **is** $45\\%$ of $n$.” Not $[n] \\sim [45\\% \\text{ of } 18]$: that asks for $45\\%$ of $18$, which is $8.1$.",
      "why": "“$18$ is $45\\%$ of $n$” puts $18$ on the left and $45\\%$ of $n$ on the right."
     }
    ],
    "whyNot": "Not $8.1$: that’s $45\\%$ of $18$. Here $18$ is the part, not the whole.",
    "hand": [
     {
      "h": "Write the sentence",
      "t": "$18 = 0.45n$"
     },
     {
      "h": "Divide",
      "t": "$n = \\dfrac{18}{0.45} = 40$"
     }
    ]
   }
  ]
 },
 {
  "g": "Data",
  "title": "Regression",
  "when": "TABLES, “BEST MODEL”, PREDICT",
  "sub": "Fit a line or curve to a table",
  "idea": "Put the table in Desmos, then type the shape of the model with **~** instead of =. Desmos finds the numbers.",
  "mistakes": [
   "Using = instead of ~. With =, Desmos won’t fit anything.",
   "Typing x instead of $x_1$. Type x_1 to get the subscript that matches the table.",
   "Picking linear when the table grows by the **same percent** each step. That’s exponential: $y_1 \\sim ab^{x_1}$."
  ],
  "useOn": "Line of best fit, “which equation models the data,” predicting a value, and growth or decay tables.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 2 · Q17",
    "tag": "Algebra",
    "text": "For the linear function $g$, the table shows four values of $x$ and their corresponding values of $g(x)$. The function can be written as $g(x) = mx + b$, where $m$ and $b$ are constants. What is the value of $b$?",
    "table": {
     "tx": "x",
     "ty": "g(x)",
     "xs": [
      1,
      2,
      3,
      4
     ],
     "ys": [
      27,
      24,
      21,
      18
     ]
    },
    "opts": [
     "3",
     "27",
     "30",
     "33"
    ],
    "correct": 2,
    "whys": [
     "$3$ is the size of each step, not $b$.",
     "$27$ is $g(1)$. $b$ is $g(0)$.",
     "",
     "$33$ goes back two steps. From $x = 1$ to $x = 0$ is one step: $27 + 3 = 30$."
    ],
    "answer": "30",
    "after": "$m = -3$ and $b = 30$, so $g(0) = 30$.",
    "win": [
     -1,
     6,
     -2,
     35
    ],
    "steps": [
     {
      "say": "Make a table: $x$ in $x_1$, $g(x)$ in $y_1$.",
      "type": "table",
      "latex": "",
      "shows": "Four points in a line.",
      "value": "",
      "isTable": true,
      "why": ""
     },
     {
      "say": "Fit the line with **~**.",
      "type": "y_1~mx_1+b",
      "latex": "y_{1}\\sim mx_{1}+b",
      "shows": "$m = -3$, $b = 30$, $r^2 = 1$.",
      "value": "b = 30",
      "why": "~ finds the $m$ and $b$ that match the table. $r^2 = 1$ means the line passes through every point exactly.",
      "not": "Using = instead of ~. With =, Desmos makes sliders instead of fitting."
     }
    ],
    "hand": [
     {
      "h": "Find the slope",
      "t": "Each time $x$ goes up $1$, $g(x)$ goes down $3$: $m = -3$.",
      "why": ""
     },
     {
      "h": "Step back to x = 0",
      "t": "$b = g(0) = 27 + 3 = 30$",
      "why": "$b$ is the value at $x = 0$. Going from $x = 1$ back to $0$ undoes one step of $-3$."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 2 · Q18",
    "tag": "Advanced Math",
    "text": "For the quadratic function $f$, the table shows three values of $x$ and their corresponding values of $f(x)$. Which equation defines $f$?",
    "table": {
     "tx": "x",
     "ty": "f(x)",
     "xs": [
      10,
      16,
      18
     ],
     "ys": [
      -5,
      -5,
      11
     ]
    },
    "opts": [
     "$f(x) = (x - 10)(x - 16) + 11$",
     "$f(x) = (x - 10)(x - 16) - 5$",
     "$f(x) = (x - 5)(x - 18) + 11$",
     "$f(x) = (x - 5)(x - 18) - 5$"
    ],
    "correct": 1,
    "whys": [
     "At $x = 10$ this gives $11$, not $-5$.",
     "",
     "It works at $x = 18$, but at $x = 10$ it gives $-29$.",
     "At $x = 10$ this gives $-45$."
    ],
    "answer": "(B)",
    "after": "It gives $-5$ at $x = 10$ and $16$, and $(8)(2) - 5 = 11$ at $x = 18$.",
    "win": [
     0,
     22,
     -20,
     30
    ],
    "steps": [
     {
      "say": "Put the table in.",
      "type": "table",
      "latex": "",
      "shows": "Three points.",
      "value": "",
      "isTable": true,
      "why": ""
     },
     {
      "say": "Type choice B as a graph.",
      "type": "y=(x-10)(x-16)-5",
      "latex": "y=(x-10)(x-16)-5",
      "shows": "The curve passes through all three points.",
      "value": "",
      "why": "The right equation has to give every value in the table. A graph shows that at a glance.",
      "not": "Checking only one point. Choice C also works at $x = 18$; it fails at $x = 10$."
     },
     {
      "say": "Or let **~** find it.",
      "type": "y_1~ax_1^2+bx_1+c",
      "latex": "y_{1}\\sim ax_{1}^{2}+bx_{1}+c",
      "shows": "$a = 1$, $b = -26$, $c = 155$: choice B multiplied out.",
      "value": "a = 1",
      "why": "Three points fix exactly one parabola, so the fit is exact."
     }
    ],
    "hand": [
     {
      "h": "Spot the equal outputs",
      "t": "$f(10) = f(16) = -5$",
      "why": "So $f(x) + 5$ is zero at $10$ and $16$: $f(x) = a(x - 10)(x - 16) - 5$."
     },
     {
      "h": "Use the third point",
      "t": "$f(18) = a(8)(2) - 5 = 11$, so $16a = 16$ and $a = 1$",
      "why": ""
     },
     {
      "h": "Answer",
      "t": "$f(x) = (x - 10)(x - 16) - 5$: choice B",
      "why": ""
     }
    ]
   },
   {
    "tab": "Linear",
    "tag": "Problem-Solving and Data Analysis",
    "text": "The table shows the height of a plant, in centimeters, $w$ weeks after it was planted. Using a linear model, what is the best estimate of the height at week $10$?",
    "answer": "about 20.8 cm",
    "after": "$h \\approx 1.97w + 1.09$, so at $w = 10$, $h \\approx 20.8$",
    "win": [
     -1,
     12,
     -2,
     24
    ],
    "table": {
     "tx": "Week, w",
     "ty": "Height (cm)",
     "xs": [
      1,
      2,
      3,
      4,
      5,
      6
     ],
     "ys": [
      3.1,
      4.9,
      7.2,
      8.8,
      11,
      12.9
     ]
    },
    "steps": [
     {
      "say": "Add a table: click +, then table. Weeks go in $x_1$, heights in $y_1$.",
      "type": "table",
      "latex": "",
      "shows": "Six points.",
      "value": "",
      "isTable": true,
      "not": "Weeks go in $x_1$ and heights in $y_1$, not the other way around. Swapped, the model would predict the week from the height."
     },
     {
      "say": "Type the model. The **~** means “fit this.”",
      "type": "y_1~mx_1+b",
      "latex": "y_{1}\\sim mx_{1}+b",
      "shows": "$m \\approx 1.97$, $b \\approx 1.09$, $r^2 \\approx 0.999$",
      "value": "m = 1.97",
      "not": "Use **~**, not =, and $x_1$, $y_1$, not $x$, $y$. With $y = mx + b$, Desmos just draws a line with sliders; ~ with the subscripts fits the table.",
      "why": "~ finds the $m$ and $b$ that fit the points best."
     },
     {
      "say": "Use it: plug in week 10.",
      "type": "m*10+b",
      "latex": "m\\cdot10+b",
      "shows": "$\\approx 20.8$",
      "value": "= 20.78",
      "not": "Plug in week $10$. Don’t extend the last jump by hand ($12.9 + 1.9 \\times 4 = 20.5$): the model uses all six points, not just the last two.",
      "why": "The model is a formula. Plug in the week you want."
     }
    ],
    "whyNot": "Not $12.9$: that’s week $6$. Not $19.7$: that’s $m \\times 10$ without adding $b$.",
    "hand": [
     {
      "h": "Estimate the slope",
      "t": "$\\dfrac{12.9 - 3.1}{6 - 1} \\approx 1.96$ cm per week",
      "why": "By hand you can only estimate the best-fit line; Desmos finds it exactly."
     },
     {
      "h": "Extend to week 10",
      "t": "$3.1 + 1.96 \\times 9 \\approx 20.7$, close to Desmos’s $20.8$"
     }
    ]
   },
   {
    "tab": "Exponential",
    "tag": "Problem-Solving and Data Analysis",
    "text": "The table shows the number of bacteria in a sample $t$ hours after it was collected. Which equation best models the data? (A) $y = 200 + 1.3t$ (B) $y = 200(0.3)^t$ (C) $y = 200(1.3)^t$ (D) $y = 1.3(200)^t$",
    "answer": "(C)",
    "after": "$a \\approx 200$ and $b \\approx 1.30$: it grows about $30\\%$ each hour, so $y = 200(1.3)^t$.",
    "win": [
     -1,
     7,
     -50,
     900
    ],
    "table": {
     "tx": "Hours, t",
     "ty": "Bacteria",
     "xs": [
      0,
      1,
      2,
      3,
      4,
      5
     ],
     "ys": [
      200,
      260,
      341,
      439,
      571,
      742
     ]
    },
    "steps": [
     {
      "say": "Enter the table as $x_1$ and $y_1$.",
      "type": "table",
      "latex": "",
      "shows": "The points curve upward. Not a line.",
      "value": "",
      "isTable": true,
      "not": "Check the shape before choosing a model. Each value is about $1.3$ times the one before: equal **ratios** mean exponential. Equal **differences** would mean linear."
     },
     {
      "say": "Type the exponential model.",
      "type": "y_1~ab^x_1",
      "latex": "y_{1}\\sim ab^{x_{1}}",
      "shows": "$a \\approx 200.8$, $b \\approx 1.30$",
      "value": "b = 1.30",
      "not": "Type $ab^{x_1}$, not $a \\cdot b \\cdot x_1$ or $(ab)^{x_1}$. Only $b$ is raised to the power.",
      "why": "$ab^{x_1}$ is the shape of exponential growth; ~ finds $a$ and $b$."
     },
     {
      "say": "Match $a$ and $b$ to the choices.",
      "type": "",
      "latex": "",
      "shows": "Start at $200$, times $1.3$ each hour: choice C.",
      "value": "",
      "not": "$b \\approx 1.30$ means $+30\\%$ each hour: choice C. Not A: $1.3t$ adds $1.3$ each hour. Not B: $0.3^t$ shrinks. Not D: the $200$ and $1.3$ are swapped."
     }
    ],
    "whyNot": "Not (A): that grows by the same **amount** each hour, but this table grows by the same **percent**.",
    "hand": [
     {
      "h": "Check the ratios",
      "t": "$\\tfrac{260}{200} = 1.3$, $\\tfrac{341}{260} \\approx 1.31$, $\\tfrac{439}{341} \\approx 1.29$",
      "why": "Nearly equal ratios mean exponential, not linear."
     },
     {
      "h": "Read the model",
      "t": "Start at $200$, times $1.3$ each hour: choice C"
     }
    ]
   }
  ]
 },
 {
  "g": "Data",
  "title": "Mean and median with lists",
  "when": "A LIST OF NUMBERS",
  "sub": "mean( ) and median( )",
  "idea": "Put the numbers in **square brackets** once. Then ask for mean, median, or anything else.",
  "mistakes": [
   "Forgetting the square brackets. Lists need [ ].",
   "Typing “average.” Desmos uses mean( ).",
   "Leaving out a repeated value. 85 twice means typing 85 twice."
  ],
  "useOn": "Mean, median, range, and “how does the mean change if…” questions.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 1 · Q22",
    "tag": "Problem-Solving and Data Analysis",
    "text": "A biologist measured the lengths of $180$ turtles from Lake A and $60$ turtles from Lake B. The mean length of the Lake A turtles was $31$ centimeters, and the mean length of the Lake B turtles was $39$ centimeters. What was the mean length, in centimeters, of all $240$ turtles?",
    "opts": [
     "33",
     "34",
     "35",
     "36"
    ],
    "correct": 0,
    "whys": [
     "",
     "$34$ is too close to the middle. Lake A has three times as many turtles, so the mean leans toward $31$.",
     "$35$ is the average of $31$ and $39$. It treats $60$ turtles as if they counted as much as $180$.",
     "$36$ leans toward the smaller group: the wrong way."
    ],
    "answer": "33",
    "after": "$\\dfrac{180(31) + 60(39)}{240} = \\dfrac{7920}{240} = 33$",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Find the total length of all the turtles.",
      "type": "180*31+60*39",
      "latex": "180\\cdot31+60\\cdot39",
      "shows": "$= 7920$",
      "value": "= 7920",
      "why": "Mean times count gives a total. Totals can be added; means can’t.",
      "not": "Averaging $31$ and $39$. That ignores how many turtles are in each lake."
     },
     {
      "say": "Divide by the number of turtles.",
      "type": "7920/240",
      "latex": "\\frac{7920}{240}",
      "shows": "$= 33$",
      "value": "= 33",
      "why": ""
     }
    ],
    "hand": [
     {
      "h": "Totals",
      "t": "Lake A: $180 \\times 31 = 5580$. Lake B: $60 \\times 39 = 2340$.",
      "why": ""
     },
     {
      "h": "Combine",
      "t": "$\\dfrac{5580 + 2340}{240} = \\dfrac{7920}{240} = 33$",
      "why": "It sits closer to $31$ because three times as many turtles have that mean."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 2 · Q25",
    "tag": "Problem-Solving and Data Analysis",
    "text": "Data set A has $7$ values: $12, 15, 15, 18, 20, 22, 25$. A new value, $14$, is added to create data set B. Which of the following must be true? I. The median of data set B is less than the median of data set A. II. The mean of data set B is less than the mean of data set A.",
    "opts": [
     "I only",
     "II only",
     "I and II",
     "Neither I nor II"
    ],
    "correct": 2,
    "whys": [
     "II is true too: $14$ is below the mean of about $18.14$, so it pulls the mean down.",
     "I is true too: the median drops from $18$ to $16.5$.",
     "",
     "Both change. Check each one."
    ],
    "answer": "(C)",
    "after": "Median: $18 \\to 16.5$. Mean: about $18.14 \\to 17.625$.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Name data set A.",
      "type": "A=[12,15,15,18,20,22,25]",
      "latex": "A=\\left[12,15,15,18,20,22,25\\right]",
      "shows": "The list is saved.",
      "value": "",
      "why": ""
     },
     {
      "say": "Make B by adding $14$.",
      "type": "B=join(A,[14])",
      "latex": "B=\\operatorname{join}\\left(A,\\left[14\\right]\\right)",
      "shows": "B has 8 values.",
      "value": "",
      "why": "join( ) adds to a list without retyping it."
     },
     {
      "say": "Compare the medians.",
      "type": "[median(A),median(B)]",
      "latex": "\\left[\\operatorname{median}\\left(A\\right),\\operatorname{median}\\left(B\\right)\\right]",
      "shows": "$[18, 16.5]$: B’s is less.",
      "value": "= [18, 16.5]",
      "why": "With 8 values, the median is the average of the 4th and 5th: $\\tfrac{15 + 18}{2}$.",
      "not": "Expecting the median to stay $18$. Adding a low value shifts the middle down."
     },
     {
      "say": "Compare the means.",
      "type": "[mean(A),mean(B)]",
      "latex": "\\left[\\operatorname{mean}\\left(A\\right),\\operatorname{mean}\\left(B\\right)\\right]",
      "shows": "$[18.1429, 17.625]$: B’s is less.",
      "value": "= [18.1429, 17.625]",
      "why": "Any new value below the mean lowers the mean."
     }
    ],
    "hand": [
     {
      "h": "Median of A",
      "t": "The 4th of 7 sorted values: $18$",
      "why": ""
     },
     {
      "h": "Median of B",
      "t": "$12, 14, 15, 15, 18, 20, 22, 25$: the middle two are $15$ and $18$, so $16.5$",
      "why": ""
     },
     {
      "h": "Means",
      "t": "A: $\\tfrac{127}{7} \\approx 18.14$. B: $\\tfrac{141}{8} = 17.625$",
      "why": ""
     },
     {
      "h": "Answer",
      "t": "Both I and II",
      "why": ""
     }
    ]
   },
   {
    "tab": "Median vs. mean",
    "tag": "Problem-Solving and Data Analysis",
    "text": "A student’s quiz scores were $72$, $85$, $85$, $90$, $93$, $61$, and $88$. How much greater is the median of the scores than the mean?",
    "answer": "3",
    "after": "Median $85$, mean $82$: $85 - 82 = 3$",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Name the list.",
      "type": "L=[72,85,85,90,93,61,88]",
      "latex": "L=\\left[72,85,85,90,93,61,88\\right]",
      "shows": "The list is saved.",
      "value": "",
      "not": "Type all seven scores, including both $85$s, inside square brackets. Skip the repeat and the mean becomes $81.5$, not $82$.",
      "why": "A named list can be reused for every calculation."
     },
     {
      "say": "Ask for the median.",
      "type": "median(L)",
      "latex": "\\operatorname{median}\\left(L\\right)",
      "shows": "$= 85$",
      "value": "= 85",
      "not": "median( ) sorts the list for you. By hand, the median is the middle of the **sorted** list ($85$), not the middle of the list as written ($90$).",
      "why": "median( ) sorts the list for you."
     },
     {
      "say": "Ask for the mean.",
      "type": "mean(L)",
      "latex": "\\operatorname{mean}\\left(L\\right)",
      "shows": "$= 82$",
      "value": "= 82",
      "not": "Type mean( ), not average( ). Desmos doesn’t know “average.”"
     },
     {
      "say": "Subtract.",
      "type": "85-82",
      "latex": "85-82",
      "shows": "$= 3$",
      "value": "= 3",
      "not": "Median minus mean, in that order: the question asks how much **greater** the median is. Not $-3$."
     }
    ],
    "whyNot": "Not $8$: that uses $90$, the middle of the unsorted list, as the median.",
    "hand": [
     {
      "h": "Sort",
      "t": "$61, 72, 85, 85, 88, 90, 93$"
     },
     {
      "h": "Median",
      "t": "The 4th value: $85$"
     },
     {
      "h": "Mean",
      "t": "$\\tfrac{574}{7} = 82$"
     },
     {
      "h": "Subtract",
      "t": "$85 - 82 = 3$"
     }
    ]
   }
  ]
 },
 {
  "g": "More",
  "title": "Circles",
  "when": "CIRCLE EQUATIONS",
  "sub": "Center and radius",
  "idea": "Type the circle’s equation and Desmos draws it, so you can **see the center and the radius**. The number on the right is $r^2$, not $r$.",
  "mistakes": [
   "Reading the right side as the radius. In $(x - h)^2 + (y - k)^2 = r^2$, take the square root.",
   "Flipping the center’s signs. $(x + 3)^2$ means the center’s $x$ is $-3$.",
   "Multiplying $r^2$ by the scale factor. Three times the radius means $9$ times $r^2$."
  ],
  "useOn": "Radius, center, “same center but a different radius,” and whether a point is inside a circle.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 2 · Q14",
    "tag": "Geometry and Trigonometry",
    "text": "What is the radius of the circle in the $xy$-plane defined by $(x + 3)^2 + (y - 4)^2 = 144$?",
    "answer": "12",
    "after": "$r^2 = 144$, so $r = 12$.",
    "whyNot": "Not $144$: that’s $r^2$. Not $72$: that halves instead of taking the square root.",
    "win": [
     -20,
     14,
     -12,
     20
    ],
    "steps": [
     {
      "say": "Type the equation as it is.",
      "type": "(x+3)^2+(y-4)^2=144",
      "latex": "(x+3)^{2}+(y-4)^{2}=144",
      "shows": "A circle.",
      "value": "",
      "why": "Desmos graphs any equation in $x$ and $y$, not just $y = \\ldots$"
     },
     {
      "say": "Read the width.",
      "type": "",
      "latex": "",
      "shows": "It runs from $x = -15$ to $x = 9$: $24$ across, so the radius is $12$.",
      "value": "",
      "why": "The full width is the diameter; the radius is half of it.",
      "not": "Answering $144$, the number in the equation. That’s $r^2$."
     },
     {
      "say": "Check with the rule.",
      "type": "sqrt(144)",
      "latex": "\\sqrt{144}",
      "shows": "$= 12$",
      "value": "= 12",
      "why": "In $(x - h)^2 + (y - k)^2 = r^2$ the right side is the radius squared."
     }
    ],
    "hand": [
     {
      "h": "Match the form",
      "t": "$(x - h)^2 + (y - k)^2 = r^2$",
      "why": ""
     },
     {
      "h": "Take the square root",
      "t": "$r = \\sqrt{144} = 12$",
      "why": "The center is $(-3, 4)$, but the question only asks for $r$."
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 1 · Q20",
    "tag": "Geometry and Trigonometry",
    "text": "Circle A in the $xy$-plane has the equation $(x - 2)^2 + (y + 6)^2 = 16$. Circle B has the same center as circle A. The radius of circle B is three times the radius of circle A. The equation defining circle B in the $xy$-plane is $(x - 2)^2 + (y + 6)^2 = k$, where $k$ is a constant. What is the value of $k$?",
    "answer": "144",
    "after": "$r_A = 4$, $r_B = 12$, and $k = 12^2 = 144$.",
    "whyNot": "Not $48$: that triples $r^2$ instead of $r$. Not $12$: that’s the radius, and $k$ is the radius squared.",
    "win": [
     -14,
     18,
     -20,
     8
    ],
    "steps": [
     {
      "say": "Type circle A.",
      "type": "(x-2)^2+(y+6)^2=16",
      "latex": "(x-2)^{2}+(y+6)^{2}=16",
      "shows": "A circle of radius $4$ centered at $(2, -6)$.",
      "value": "",
      "why": ""
     },
     {
      "say": "Type circle B with a slider for $k$.",
      "type": "(x-2)^2+(y+6)^2=k",
      "latex": "(x-2)^{2}+(y+6)^{2}=k",
      "shows": "A second circle with the same center.",
      "value": "",
      "why": "Same center means the same $(x - 2)$ and $(y + 6)$. Only the right side changes."
     },
     {
      "say": "Set $k$ so B reaches 3 times as far.",
      "type": "k=144",
      "latex": "k=144",
      "shows": "B now reaches $12$ from the center, three times A’s $4$.",
      "value": "",
      "why": "Radius $12$ means $k = 12^2 = 144$.",
      "not": "Setting $k = 48$. That makes the radius $\\sqrt{48} \\approx 6.9$, not $12$."
     }
    ],
    "hand": [
     {
      "h": "Radius of A",
      "t": "$r_A = \\sqrt{16} = 4$",
      "why": ""
     },
     {
      "h": "Radius of B",
      "t": "$r_B = 3 \\times 4 = 12$",
      "why": ""
     },
     {
      "h": "Square it",
      "t": "$k = 12^2 = 144$",
      "why": "Tripling the radius multiplies $r^2$ by $9$: $16 \\times 9 = 144$."
     }
    ]
   }
  ]
 },
 {
  "g": "More",
  "title": "Exponential growth",
  "when": "DOUBLES, TRIPLES, % PER YEAR",
  "sub": "Starting value and growth",
  "idea": "In $y = a \\cdot b^x$, **$a$ is the starting amount** (the value at $x = 0$) and **$b$ is what it’s multiplied by each step**.",
  "mistakes": [
   "Calling $b$ the starting amount. The start is the value when $x = 0$, which is $a$.",
   "Counting years instead of steps. “Triples every 40 years” over 160 years is $4$ triplings, not $160$.",
   "Dividing by $3 \\times 4$ instead of $3^4$. Repeated tripling multiplies."
  ],
  "useOn": "Initial value, “doubles every …,” half-life, and percent growth or decay questions.",
  "probs": [
   {
    "tab": "Easy",
    "level": "Easy",
    "like": "Practice Test 11 · Math Module 2 · Q7",
    "tag": "Advanced Math",
    "text": "$y = 4{,}200(a)^x$. The given equation, where $a$ is a positive constant, gives the predicted number of bacteria, $y$, in a sample $x$ hours after the number of bacteria was first measured. According to the equation, what was the number of bacteria first measured?",
    "answer": "4,200",
    "after": "At $x = 0$, $a^0 = 1$, so $y = 4{,}200$.",
    "whyNot": "Not $a$: that’s the growth factor. Not $4{,}200a$: that’s the value after 1 hour.",
    "win": [
     -1,
     5,
     -500,
     12000
    ],
    "steps": [
     {
      "say": "Type it. Let $a$ be a slider.",
      "type": "y=4200a^x",
      "latex": "y=4200a^{x}",
      "shows": "A curve, plus a slider for $a$.",
      "value": "",
      "why": "You don’t know $a$, so make it adjustable."
     },
     {
      "say": "Drag $a$ and watch where the curve crosses the $y$-axis.",
      "type": "",
      "latex": "",
      "shows": "It always crosses at $(0, 4200)$.",
      "value": "",
      "why": "“First measured” means $x = 0$ hours, and any $a^0 = 1$.",
      "not": "Reading the curve farther right. Those are later hours."
     }
    ],
    "hand": [
     {
      "h": "First measured means x = 0",
      "t": "$y = 4{,}200 \\cdot a^0$",
      "why": ""
     },
     {
      "h": "Anything to the 0 power is 1",
      "t": "$y = 4{,}200$",
      "why": ""
     }
    ]
   },
   {
    "tab": "Harder",
    "level": "Harder",
    "like": "Practice Test 11 · Math Module 1 · Q14",
    "tag": "Advanced Math",
    "text": "The population of a town tripled every 40 years from 1820 to 1980. The population of this town was $162{,}000$ in 1980. What was the population of this town in 1820?",
    "answer": "2,000",
    "after": "$160$ years is $4$ triplings: $\\dfrac{162{,}000}{3^4} = \\dfrac{162{,}000}{81} = 2{,}000$.",
    "whyNot": "Not $13{,}500$: that divides by $3 \\times 4 = 12$. Not $54{,}000$: that undoes only one tripling.",
    "win": [
     -10,
     10,
     -10,
     10
    ],
    "steps": [
     {
      "say": "Count the triplings.",
      "type": "(1980-1820)/40",
      "latex": "\\frac{1980-1820}{40}",
      "shows": "$= 4$",
      "value": "= 4",
      "why": "It triples once every 40 years, so divide the years by 40.",
      "not": "Using $160$ as the exponent. The exponent counts triplings, not years."
     },
     {
      "say": "Let **~** find the 1820 population, $P$.",
      "type": "[P*3^4]~[162000]",
      "latex": "\\left[P\\cdot3^{4}\\right]\\sim\\left[162000\\right]",
      "shows": "$P = 2000$, RMSE $= 0$.",
      "value": "P = 2000",
      "why": "After 4 triplings the population is $P \\cdot 3^4$, and that has to be $162{,}000$.",
      "not": "Writing $P \\cdot 3 \\cdot 4$. Tripling 4 times is $3^4 = 81$, not $12$."
     }
    ],
    "hand": [
     {
      "h": "Count triplings",
      "t": "$\\dfrac{1980 - 1820}{40} = 4$",
      "why": ""
     },
     {
      "h": "Undo them",
      "t": "$\\dfrac{162{,}000}{3^4} = \\dfrac{162{,}000}{81} = 2{,}000$",
      "why": "Going back in time divides by 3 for each tripling."
     }
    ]
   }
  ]
 }
];
