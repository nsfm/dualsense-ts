import{j as e,b as o,a as i,C as w,d as s,L as a}from"./index-DVJBRL1n.js";import{F as y,P as l,D as k,H as m,S as u}from"./FeaturePage-BFXaKmSZ.js";import{C as h}from"./CodeBlock-CUHJhjSj.js";import"./Switch-CHXYj-av.js";const $=o.div`
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;

  & > :first-child {
    border-radius: 8px 8px 0 0;
  }

  & > :last-child {
    border-radius: 0 0 8px 8px;
  }
`,C=o.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 16px;
  background: rgba(0, 0, 0, 0.18);
`,O=o.span`
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: rgba(191, 204, 214, 0.35);
`,D=o.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 16px;
  background: rgba(0, 0, 0, 0.06);
`,E=({muted:t})=>e.jsxs("svg",{width:"20",height:"28",viewBox:"0 0 10 14",fill:"currentColor",children:[e.jsx("rect",{x:"3",y:"0.5",width:"4",height:"8",rx:"2"}),e.jsx("path",{d:"M1 6.5 Q1 10.5 5 10.5 Q9 10.5 9 6.5",fill:"none",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round"}),e.jsx("line",{x1:"5",y1:"10.5",x2:"5",y2:"13",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round"}),e.jsx("line",{x1:"3",y1:"13",x2:"7",y2:"13",stroke:"currentColor",strokeWidth:"1.2",strokeLinecap:"round"}),t&&e.jsx("line",{x1:"1",y1:"1",x2:"9",y2:"12",stroke:"currentColor",strokeWidth:"1.4",strokeLinecap:"round"})]}),P=o.span`
  font-size: 14px;
  font-weight: 600;
  color: ${t=>t.$muted?"#f29e02":"rgba(191, 204, 214, 0.5)"};
  transition: color 0.15s;
`,R=o.div`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${t=>t.$mode==="off"?"rgba(191, 204, 214, 0.15)":"#f29e02"};
  box-shadow: ${t=>t.$mode==="off"?"none":"0 0 8px rgba(242, 158, 2, 0.5)"};
  transition: all 0.15s;
  ${t=>t.$mode==="pulse"?"animation: ledPulse 2s ease-in-out infinite;":""}

  @keyframes ledPulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.2; }
  }
`,S=o.div`
  display: flex;
  gap: 8px;
  padding: 10px 16px;
  background: rgba(0, 0, 0, 0.06);
`,p=o.button`
  flex: 1;
  padding: 8px 0;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s, border-color 0.15s;
  border: 1px solid
    ${t=>t.$active?"rgba(242, 158, 2, 0.6)":"rgba(242, 158, 2, 0.3)"};
  background: ${t=>t.$active?"rgba(242, 158, 2, 0.2)":"rgba(242, 158, 2, 0.08)"};
  color: ${t=>t.$active?"#f29e02":"rgba(191, 204, 214, 0.5)"};

  &:hover {
    background: rgba(242, 158, 2, 0.15);
    color: #f29e02;
  }
`,I=o(p)`
  border-color: rgba(72, 175, 240, 0.4);
  background: rgba(72, 175, 240, 0.1);
  color: #48aff0;

  &:hover {
    background: rgba(72, 175, 240, 0.2);
  }
`,c=o.span`
  color: rgba(191, 204, 214, 0.3);
`,g=o.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 16px;
  background: ${t=>t.$even?"rgba(0, 0, 0, 0.12)":"rgba(0, 0, 0, 0.06)"};
`,j=o.code`
  font-size: 12px;
  color: rgba(191, 204, 214, 0.5);
  white-space: nowrap;
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  direction: rtl;
  text-align: left;
`,b=o.code`
  font-size: 12px;
  flex-shrink: 0;
  white-space: nowrap;
  text-align: right;
  color: ${t=>t.$highlight?"#f29e02":"rgba(191, 204, 214, 0.4)"};
  transition: color 0.06s;
`;function T(t){if(t===void 0)return"undefined";switch(t){case s.MuteLedMode.Off:return"MuteLedMode.Off";case s.MuteLedMode.On:return"MuteLedMode.On";case s.MuteLedMode.Pulse:return"MuteLedMode.Pulse";default:return`${t}`}}function B(t,r){if(t===void 0)return r?"on":"off";switch(t){case s.MuteLedMode.On:return"on";case s.MuteLedMode.Pulse:return"pulse";default:return"off"}}const W=()=>{const t=i.useContext(w),[r,M]=i.useState(t.mute.status.state),[n,f]=i.useState(t.mute.ledMode);i.useEffect(()=>{const d=()=>M(t.mute.status.state);return t.mute.status.on("change",d),()=>{t.mute.status.removeListener("change",d)}},[t]),i.useEffect(()=>()=>{t.mute.resetLed()},[t]);const x=i.useCallback(d=>{t.mute.setLed(d),f(d)},[t]),L=i.useCallback(()=>{t.mute.resetLed(),f(void 0)},[t]),v=B(n,r);return e.jsxs(e.Fragment,{children:[e.jsxs(D,{children:[e.jsx(R,{$mode:v}),e.jsx("span",{style:{color:r?"#f29e02":"rgba(191, 204, 214, 0.5)",display:"flex"},children:e.jsx(E,{muted:r})}),e.jsx(P,{$muted:r,children:r?"Muted":"Mic On"})]}),e.jsxs(S,{children:[e.jsx(p,{$active:n===s.MuteLedMode.On,onClick:()=>x(s.MuteLedMode.On),children:"On"}),e.jsx(p,{$active:n===s.MuteLedMode.Pulse,onClick:()=>x(s.MuteLedMode.Pulse),children:"Pulse"}),e.jsx(p,{$active:n===s.MuteLedMode.Off,onClick:()=>x(s.MuteLedMode.Off),children:"Off"}),e.jsx(I,{$active:n===void 0,onClick:L,children:"Reset"})]}),e.jsxs(g,{children:[e.jsx(j,{children:e.jsxs("bdi",{children:[e.jsx(c,{children:"controller."}),"mute",e.jsx(c,{children:"."}),"status",e.jsx(c,{children:"."}),"state"]})}),e.jsx(b,{$highlight:r,children:r?"true":"false"})]}),e.jsxs(g,{$even:!0,children:[e.jsx(j,{children:e.jsxs("bdi",{children:[e.jsx(c,{children:"controller."}),"mute",e.jsx(c,{children:"."}),"ledMode"]})}),e.jsx(b,{$highlight:n!==void 0,children:T(n)})]})]})},z=()=>e.jsxs($,{children:[e.jsx(C,{children:e.jsx(O,{children:"mute LED"})}),e.jsx(W,{})]}),N=()=>e.jsxs(y,{title:"Mute LED",subtitle:"Orange LED below the touchpad with software-controllable modes.",children:[e.jsx(l,{children:e.jsxs("p",{children:["The mute LED is the small orange indicator next to the mute button. It normally shows whether the microphone is muted. The host sets both the light and the mute, so you can drive the light yourself with"," ",e.jsx(a,{to:"/api/mute",children:e.jsx("code",{children:"mute.setLed()"})}),": on, pulsing, or off, whatever the microphone is doing."]})}),e.jsx(k,{children:"Override the LED mode or press the mute button on your controller"}),e.jsx(z,{}),e.jsxs(m,{children:["An override lasts until the next press of the mute button. On Linux the kernel's DualSense driver sets the LED again on every press, so re-send your override if you want to keep it. The"," ",e.jsx("code",{children:"ledMode"})," value does not follow those presses."]}),e.jsx(u,{children:"Overriding the LED"}),e.jsx(l,{children:e.jsxs("p",{children:["Use the"," ",e.jsx(a,{to:"/api/enums",children:e.jsx("code",{children:"MuteLedMode"})})," enum to set the LED to a specific mode. Call ",e.jsx("code",{children:"resetLed()"})," to stop overriding it. The light then stays as it is until the host next sets it."]})}),e.jsx(h,{code:`import { MuteLedMode } from "dualsense-ts";

controller.mute.setLed(MuteLedMode.On);    // solid orange
controller.mute.setLed(MuteLedMode.Pulse); // slow pulse
controller.mute.setLed(MuteLedMode.Off);   // force off

// Stop overriding
controller.mute.resetLed();`}),e.jsx(u,{children:"Microphone Privacy"}),e.jsxs(l,{children:[e.jsx("p",{children:"The mute button does not mute the microphone by itself. It is an input, and the host decides what a press does. Sony's Linux driver says so in its source: the driver is expected to read the button and mute or unmute the microphone at the hardware level."}),e.jsx("p",{children:"On Linux that driver handles every press. It toggles the mute and the LED, and it keeps doing so while your application is connected. We have only measured Linux. Where no system driver handles the button, a press does nothing until an application acts on it."}),e.jsxs("p",{children:[e.jsx("code",{children:"dualsense-ts"})," does not write the mute until you set an audio mute or a power save flag, so connecting does not unmute a microphone the user muted. To mute it yourself, call"," ",e.jsx(a,{to:"/outputs/audio",children:e.jsx("code",{children:"audio.muteMicrophone()"})}),". It sets the same flag the Linux driver does."]}),e.jsxs("p",{children:["Someone who has pressed mute expects not to be heard. If your application records from the controller's microphone, stop recording while"," ",e.jsx("code",{children:"mute.status"})," is set, and unmute only when the user asks for it. If you take over the LED, keep it truthful: a dark light over a live microphone misleads the person holding the controller."]})]}),e.jsx(h,{code:`// Stop capturing while the controller reports a mute
controller.mute.status.on("change", ({ state }) => {
  if (state) pauseRecording();
  else resumeRecording();
});

// Mute the microphone from your application
controller.audio.muteMicrophone(true);`}),e.jsxs(m,{children:["Firmware versions differ here. On a controller with 2025 firmware, over USB, the mute that ",e.jsx("code",{children:"audio.muteMicrophone()"})," sets silenced the microphone completely, ",e.jsx("code",{children:"mute.status"})," followed it, and the light went out when the mute was cleared. Issue 705 reports that ",e.jsx("code",{children:"setLed()"})," has no visible effect on that firmware. On a controller with 2020 firmware, over Bluetooth,"," ",e.jsx("code",{children:"setLed()"})," alone changed ",e.jsx("code",{children:"mute.status"})," while the microphone stayed live."]}),e.jsx(u,{children:"Mute Status"}),e.jsx(l,{children:e.jsxs("p",{children:["The mute state the controller reports is available as"," ",e.jsx("code",{children:"mute.status"}),", a"," ",e.jsx(a,{to:"/api/momentary",children:e.jsx("code",{children:"Momentary"})})," input. It changes when the host mutes or unmutes the microphone, which on Linux happens on every press of the button."]})}),e.jsxs(m,{children:["Read ",e.jsx("code",{children:"mute.status.state"}),", not the LED, to learn whether the user has muted. It is the controller's report and not proof of silence: on older firmware it can follow the LED (see above). If it matters that nothing is recorded, stop capturing in your own audio path as well."]}),e.jsx(h,{code:`// True when the microphone is muted
controller.mute.status.state; // boolean

// React to mute changes
controller.mute.status.on("change", ({ state }) => {
  console.log(state ? "Muted" : "Unmuted");
});`}),e.jsx(u,{children:"Mute Button"}),e.jsx(l,{children:e.jsxs("p",{children:["The mute button itself is a standard"," ",e.jsx(a,{to:"/api/momentary",children:e.jsx("code",{children:"Momentary"})})," input. You can listen for physical presses independently of the mute state:"]})}),e.jsx(h,{code:`controller.mute.on("press", () => {
  console.log("Mute button pressed");
});

controller.mute.on("release", () => {
  console.log("Mute button released");
});`})]});export{N as default};
