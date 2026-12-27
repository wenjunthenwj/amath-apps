/* A Math Battles: every topic students can battle in.
   Battles open the real apps (../<app>/), so an update to an app reaches the game by itself.

   HOW TO ADD A NEW TOPIC (when you build a new app): copy a line below and change it.
     id        short name, never change it later
     sec, ch   Sec level and chapter, as on the hub. A mixed "All Sec 3" battle draws from every topic with sec: 3
     app       the app's folder
     sections  [words on the app's tab, name students see]. "Part 2>Tangents" opens two tabs one after the other
               a section can end with { levels: false } if it has no level buttons, or { levels: [...] } for its own
     levels    only if the app's levels are not Easy / Medium / Hard: [data-l value, name], from easiest to hardest
     time      (optional, on a topic, or in { } at the end of a section) 2 gives twice the usual time, for long questions
     quick     (optional) the id of its quick-fire questions, in QUICKFIRE in index.html
   Then follow the checks under "Adding" in SETUP.md. */
(function () {
const TWO = [["proper", "Proper"], ["improper", "Improper"]];
window.MB_TOPICS = [
  { id: "quad", sec: 3, ch: "1", name: "Quadratic Functions", icon: "x²", app: "quadratic",
    sections: [["Forms & graphs", "Forms & graphs"], ["Complete the square", "Complete the square"], ["proofs", "Max/min proofs"], ["Turning points", "Turning points"], ["Real-world", "Real-world"], ["Exam questions", "Exam questions"]] },
  { id: "disc", sec: 3, ch: "2", name: "Discriminant", icon: "Δ", app: "discriminant", quick: "disc",
    sections: [["Inequalities", "Quadratic inequalities"], ["Nature of roots", "Nature of roots"], ["Line & curve", "Line & curve"], ["Always", "Always + / −"], ["Show that", "Show that"]] },
  { id: "surds", sec: 3, ch: "3", name: "Surds", icon: "√", app: "surds",
    sections: [["Laws of surds", "Laws of surds"], ["Rationalising", "Rationalising"], ["Solving equations", "Solving equations"], ["Squaring both sides", "Squaring both sides"]] },
  { id: "poly", sec: 3, ch: "4", name: "Polynomials", icon: "P(x)", app: "polynomials", quick: "poly",
    sections: [["Long division", "Long division", { levels: false }], ["D(x)Q(x)", "P = DQ + R"], ["Remainder & factor", "Remainder & factor theorems"], ["Cubic equations", "Cubic equations"], ["Comparing coefficients", "Comparing coefficients"], ["6a³", "a³ ± b³"]] },
  { id: "pf", sec: 3, ch: "4", name: "Partial Fractions", icon: "A/B", app: "partial-fractions", quick: "pf",
    sections: [["Distinct linear", "Distinct linear"], ["Repeated linear", "Repeated linear", { levels: TWO }], ["Irreducible quadratic", "Quadratic factor", { levels: TWO }]],
    levels: [["proper", "Proper"], ["factorise", "Factorise first"], ["improper", "Improper"]] },
  { id: "binom", sec: 3, ch: "5", name: "Binomial Theorem", icon: "ⁿCᵣ", app: "binomial", quick: "binom",
    sections: [["Expand", "Expand"], ["Linear factor", "Binomial × linear factor"], ["General term", "General term"], ["Unknown power", "Unknown power"]] },
  { id: "logs", sec: 3, ch: "6", name: "Exponentials and Logarithms", icon: "log", app: "logarithms", quick: "logs",
    sections: [["1Index", "Index ⇄ log"], ["Laws of logs", "Laws of logs"], ["Solve equations", "Solve equations"], ["Word problems", "Word problems", { time: 1.5 }]] },
  { id: "coord", sec: 3, ch: "7", name: "Coordinate Geometry", icon: "(x, y)", app: "coordinate-geometry",
    sections: [["Part 1>Midpoint", "Midpoint & distance"], ["Part 1>Gradient", "Gradient & perpendicular lines"], ["Part 1>Area", "Area"], ["Part 1>Diagrams", "Diagrams", { time: 2 }], ["Part 2>Equation of a circle", "Equation of a circle"], ["Part 2>Centre", "Centre & radius"], ["Part 2>Tangents", "Tangents & normals"]] },
  { id: "linlaw", sec: 3, ch: "8", name: "Linear Law", icon: "Y=mX", app: "linear-law", time: 1.5, quick: "linlaw",
    sections: [["Algebra only>With graph", "Algebra, with graph"], ["lg / ln only>With graph", "lg / ln, with graph"], ["Algebra only>No graph", "Algebra, no graph"], ["lg / ln only>No graph", "lg / ln, no graph"]] },
  { id: "trig", sec: 3, ch: "9–10", name: "Trigonometry", icon: "sin", app: "trigonometry", quick: "trig",
    sections: [["Triangles", "Triangles & ratios"], ["Prove identities", "Prove identities"], ["Solve equations", "Solve equations"], ["R-formulae", "R-formulae"]] },
  { id: "tgraph", sec: 3, ch: "9–10", name: "Trig Graphs", icon: "∿", app: "trigonometry", quick: "tgraph",
    sections: [["Graphs>sin>Sketch", "Sketch sin / cos"], ["Graphs>sin>Read", "Read sin / cos"], ["Graphs>tan>Sketch", "Sketch tan"], ["Graphs>tan>Read", "Read tan"]] },

  { id: "diff", sec: 4, ch: "11–16", name: "Differentiation Rules", icon: "d/dx", app: "calculus", quick: "diff",
    sections: [["d.power", "Power rule"], ["d.chain", "Chain rule"], ["d.trig", "Trig"], ["d.exp", "Exponential"], ["d.ln", "Ln"], ["d.product", "Product rule", { time: 2 }], ["d.quotient", "Quotient rule", { time: 2 }]] },
  { id: "appdiff", sec: 4, ch: "11–16", name: "Applications of Differentiation", icon: "⛰", app: "calculus",
    sections: [["e.tangent", "Tangents & normals"], ["e.incdec", "Increasing & decreasing"], ["e.stat", "Stationary points, maxima & minima"]] },
  { id: "rates", sec: 4, ch: "11–16", name: "Connected Rates", icon: "dy/dt", app: "calculus", quick: "rates",
    sections: [["e.rate", "Rates of change"]] },
  { id: "integ", sec: 4, ch: "11–16", name: "Integration Rules", icon: "∫", app: "calculus", quick: "integ",
    sections: [["i.power", "Power rule"], ["i.chain", "Reverse chain"], ["i.trig", "Trig"], ["i.exp", "Exponential"], ["i.ln", "1 ÷ x → ln"]] },
  { id: "appint", sec: 4, ch: "11–16", name: "Applications of Integration", icon: "▟", app: "calculus",
    sections: [["e.area", "Area under a curve"], ["e.curve", "Curve from d²y/dx²"], ["e.kin", "Kinematics"], ["e.combo", "Diff + Int combo", { time: 2 }]] },
  { id: "circ", sec: 4, ch: "17", name: "Proofs in Plane Geometry", icon: "◯", app: "plane-geometry", quick: "circ",
    sections: [["drill", "Theorem drills"], ["proof", "Proof builder"]] }
];
})();
