import{j as e}from"./index-D24mFw3k.js";import{A as a,S as t,a as r}from"./ApiPage-Bg1Fi_4b.js";import{C as n}from"./CodeBlock-B6wL3Biw.js";import"./Switch-Bc1mJxjZ.js";const s=()=>e.jsxs(a,{name:"Dpad",extends:"Input<Dpad>",description:"The directional pad with four Momentary sub-inputs. Fires change events when any direction changes.",source:"src/elements/dpad.ts",children:[e.jsx(t,{children:"Child Inputs"}),e.jsx(r,{properties:[{name:"up",type:"Momentary",description:"D-pad up",readonly:!0},{name:"down",type:"Momentary",description:"D-pad down",readonly:!0},{name:"left",type:"Momentary",description:"D-pad left",readonly:!0},{name:"right",type:"Momentary",description:"D-pad right",readonly:!0}]}),e.jsx(t,{children:"Properties"}),e.jsx(r,{properties:[{name:"active",type:"boolean",description:"True if any direction is pressed"}]}),e.jsx(t,{children:"Example"}),e.jsx(n,{code:`// Listen to all directions
controller.dpad.on("change", (dpad) => {
  const dirs = [
    dpad.up.active && "up",
    dpad.down.active && "down",
    dpad.left.active && "left",
    dpad.right.active && "right",
  ].filter(Boolean);
  console.log("D-pad:", dirs.join("+") || "neutral");
});

// Or individual directions
controller.dpad.up.on("press", () => navigate("up"));`})]});export{s as default};
