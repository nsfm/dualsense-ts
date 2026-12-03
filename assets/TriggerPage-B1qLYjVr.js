import{j as e}from"./index-D24mFw3k.js";import{A as r,S as t,a as o}from"./ApiPage-Bg1Fi_4b.js";import{C as i}from"./CodeBlock-B6wL3Biw.js";import"./Switch-Bc1mJxjZ.js";const p=()=>e.jsxs(r,{name:"Trigger",extends:"Input<Magnitude>",description:"A pressure-sensitive trigger (L2/R2) with analog 0–1 range, an independent digital button, and adaptive trigger feedback.",source:"src/elements/trigger.ts",children:[e.jsx(t,{children:"Properties"}),e.jsx(o,{properties:[{name:"state",type:"Magnitude",description:"Analog pressure from 0 (released) to 1 (fully pressed)"},{name:"pressure",type:"Magnitude",description:"Alias for state"},{name:"magnitude",type:"Magnitude",description:"Alias for state"},{name:"active",type:"boolean",description:"True when pressure > 0"},{name:"button",type:"Momentary",description:"Independent digital button that actuates at the top of the trigger pull",readonly:!0},{name:"feedback",type:"TriggerFeedback",description:"Adaptive trigger effect controller",readonly:!0}]}),e.jsx(t,{children:"Example"}),e.jsx(i,{code:`// Analog pressure
controller.left.trigger.on("change", (t) => {
  console.log(\`L2: \${(t.state * 100).toFixed(0)}%\`);
});

// Digital button (top of pull)
controller.left.trigger.button.on("press", () => {
  console.log("L2 button pressed");
});

// Adaptive trigger effect
import { TriggerEffect } from "dualsense-ts";
controller.left.trigger.feedback.set({
  effect: TriggerEffect.Feedback,
  position: 0.3,
  strength: 0.8,
});`})]});export{p as default};
