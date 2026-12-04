import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import styled from "styled-components";
import { HapticsStatus } from "dualsense-ts";
import type { Dualsense, HapticPulse, HapticTexture, HapticTone } from "dualsense-ts";
import { ControllerContext } from "../../controller";

/* ── Layout ─────────────────────────────────────────────────── */

const Table = styled.div`
  display: flex;
  flex-direction: column;
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 8px;
  overflow: hidden;
`;

const HeaderRow = styled.div`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 10px 16px;
  background: rgba(0, 0, 0, 0.18);
`;

const Status = styled.span<{ $on: boolean }>`
  flex: 1;
  font-size: 13px;
  color: ${(p) => (p.$on ? "#f29e02" : "rgba(191, 204, 214, 0.6)")};
`;

const Row = styled.div<{ $even?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 16px;
  background: ${(p) => (p.$even ? "rgba(0, 0, 0, 0.12)" : "rgba(0, 0, 0, 0.06)")};
`;

const RowTop = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const RowTitle = styled.code`
  flex: 1;
  font-size: 13px;
  color: rgba(191, 204, 214, 0.85);
`;

const Dim = styled.span`
  color: rgba(191, 204, 214, 0.3);
`;

const Sliders = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 6px 18px;
`;

const SliderLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: rgba(191, 204, 214, 0.6);

  input {
    flex: 1;
    min-width: 0;
    accent-color: #f29e02;
  }
`;

const SliderValue = styled.code`
  width: 7ch;
  text-align: right;
  font-size: 12px;
  color: rgba(191, 204, 214, 0.85);
`;

const Button = styled.button<{ $active?: boolean }>`
  padding: 6px 14px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid rgba(72, 175, 240, ${(p) => (p.$active ? 0.6 : 0.4)});
  background: rgba(72, 175, 240, ${(p) => (p.$active ? 0.25 : 0.1)});
  color: #48aff0;
  transition: background 0.15s;

  &:hover {
    background: rgba(72, 175, 240, 0.2);
  }

  &:disabled {
    opacity: 0.4;
    cursor: default;
  }
`;

/* ── Pieces ─────────────────────────────────────────────────── */

const STATUS_TEXT: Record<HapticsStatus, string> = {
  [HapticsStatus.Disabled]: "Off. Rumble is played by the firmware.",
  [HapticsStatus.Active]: "Streaming to the controller",
  [HapticsStatus.Disconnected]: "Waiting for a controller",
  [HapticsStatus.Unsupported]: "Not available on this connection yet. Connect over Bluetooth.",
  [HapticsStatus.Failed]: "Stopped after an error. Rumble is back with the firmware.",
};

const Slider: React.FC<{
  label: string;
  unit?: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (value: number) => void;
}> = ({ label, unit = "", min, max, step, value, onChange }) => (
  <SliderLabel>
    {label}
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => {
        onChange(Number(event.target.value));
      }}
    />
    <SliderValue>
      {value}
      {unit}
    </SliderValue>
  </SliderLabel>
);

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** A short scripted drive: every voice reads the car, and the script only moves the car */
async function drive(controller: Dualsense, cancelled: () => boolean): Promise<void> {
  const car = { speed: 0, throttle: 0 };
  const ease = async (to: Partial<typeof car>, ms: number) => {
    const from = { ...car };
    const steps = Math.max(1, Math.round(ms / 16));
    for (let i = 1; i <= steps && !cancelled(); i++) {
      const t = i / steps;
      car.speed = from.speed + ((to.speed ?? from.speed) - from.speed) * t;
      car.throttle = from.throttle + ((to.throttle ?? from.throttle) - from.throttle) * t;
      await sleep(16);
    }
  };

  const { haptics } = controller;
  const engine = haptics.tone({
    frequency: () => 36 + car.speed * 38,
    intensity: () => 0.12 + car.throttle * 0.2,
  });
  const road = haptics.texture({
    frequency: () => 70 + car.speed * 110,
    roughness: 0.6,
    variation: 0.4,
    intensity: () => car.speed * 0.5,
  });
  await sleep(1200);
  await ease({ speed: 0.7, throttle: 0.8 }, 3500);
  await ease({ throttle: 0.3 }, 600);

  if (!cancelled()) controller.right.haptics.pulse({ frequency: 45, duration: 140 });
  await sleep(1200);

  const flat = controller.left.haptics.pulse({
    frequency: 55,
    duration: 70,
    rate: () => car.speed * 7,
    variation: 0.15,
  });
  await sleep(1200);
  await ease({ speed: 0.25, throttle: 0 }, 2000);
  await ease({ speed: 0.8, throttle: 0.9 }, 2000);

  controller.rumble(0.7);
  await ease({ speed: 0.1, throttle: 0 }, 1400);
  controller.rumble(0);

  flat.stop({ fade: 200 });
  await ease({ speed: 0 }, 800);
  road.stop({ fade: 300 });
  engine.stop({ fade: 500 });
}

/* ── Component ──────────────────────────────────────────────── */

export const HapticsDiagnostic: React.FC = () => {
  const controller = useContext(ControllerContext);
  const { haptics } = controller;

  const [status, setStatus] = useState(haptics.status);
  const [texture, setTexture] = useState({ frequency: 90, roughness: 0.5, intensity: 0.5 });
  const [tone, setTone] = useState({ frequency: 60, intensity: 0.4 });
  const [pulse, setPulse] = useState({ frequency: 55, duration: 80, rate: 0 });
  const [playing, setPlaying] = useState({ texture: false, tone: false, pulse: false, drive: false });

  // Voices read these on every block, so the sliders take effect as they move.
  const live = useRef({ texture, tone, pulse });
  live.current = { texture, tone, pulse };
  const voices = useRef<{ texture?: HapticTexture; tone?: HapticTone; pulse?: HapticPulse }>({});
  const driving = useRef(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setStatus(haptics.status);
    }, 250);
    return () => {
      clearInterval(timer);
    };
  }, [haptics]);

  useEffect(() => {
    const held = voices.current;
    return () => {
      driving.current = false;
      held.texture?.stop();
      held.tone?.stop();
      held.pulse?.stop();
    };
  }, []);

  const toggleEnabled = useCallback(() => {
    if (haptics.enabled) haptics.disable();
    else void haptics.enable();
    setStatus(haptics.status);
  }, [haptics]);

  const toggleTexture = useCallback(() => {
    if (voices.current.texture?.playing) {
      voices.current.texture.stop({ fade: 150 });
      setPlaying((p) => ({ ...p, texture: false }));
      return;
    }
    voices.current.texture = haptics.texture({
      frequency: () => live.current.texture.frequency,
      roughness: () => live.current.texture.roughness,
      intensity: () => live.current.texture.intensity,
    });
    setPlaying((p) => ({ ...p, texture: true }));
  }, [haptics]);

  const toggleTone = useCallback(() => {
    if (voices.current.tone?.playing) {
      voices.current.tone.stop({ fade: 150 });
      setPlaying((p) => ({ ...p, tone: false }));
      return;
    }
    voices.current.tone = haptics.tone({
      frequency: () => live.current.tone.frequency,
      intensity: () => live.current.tone.intensity,
    });
    setPlaying((p) => ({ ...p, tone: true }));
  }, [haptics]);

  const firePulse = useCallback(
    (side: "left" | "both" | "right") => {
      voices.current.pulse?.stop();
      const { frequency, duration, rate } = live.current.pulse;
      const grip = side === "both" ? haptics : controller[side].haptics;
      voices.current.pulse = grip.pulse({
        frequency,
        duration,
        // 0 on the slider means a single burst
        rate: rate > 0 ? () => live.current.pulse.rate : undefined,
      });
      setPlaying((p) => ({ ...p, pulse: rate > 0 }));
    },
    [controller, haptics],
  );

  const stopPulse = useCallback(() => {
    voices.current.pulse?.stop();
    setPlaying((p) => ({ ...p, pulse: false }));
  }, []);

  const takeDrive = useCallback(() => {
    if (driving.current) return;
    driving.current = true;
    setPlaying((p) => ({ ...p, drive: true }));
    void drive(controller, () => !driving.current).finally(() => {
      driving.current = false;
      setPlaying((p) => ({ ...p, drive: false }));
    });
  }, [controller]);

  const active = status === HapticsStatus.Active;

  return (
    <Table>
      <HeaderRow>
        <Status $on={active} data-testid="haptics-status">
          {STATUS_TEXT[status]}
        </Status>
        <Button $active={haptics.enabled} onClick={toggleEnabled} data-testid="haptics-enable">
          {haptics.enabled ? "Disable" : "Enable haptics"}
        </Button>
      </HeaderRow>

      <Row>
        <RowTop>
          <RowTitle>
            <Dim>haptics.</Dim>texture()
          </RowTitle>
          <Button $active={playing.texture} onClick={toggleTexture} disabled={!active} data-testid="haptics-texture">
            {playing.texture ? "Stop" : "Play"}
          </Button>
        </RowTop>
        <Sliders>
          <Slider label="frequency" unit=" Hz" min={30} max={300} step={1} value={texture.frequency}
            onChange={(frequency) => { setTexture((t) => ({ ...t, frequency })); }} />
          <Slider label="roughness" min={0} max={1} step={0.05} value={texture.roughness}
            onChange={(roughness) => { setTexture((t) => ({ ...t, roughness })); }} />
          <Slider label="intensity" min={0} max={1} step={0.05} value={texture.intensity}
            onChange={(intensity) => { setTexture((t) => ({ ...t, intensity })); }} />
        </Sliders>
      </Row>

      <Row $even>
        <RowTop>
          <RowTitle>
            <Dim>haptics.</Dim>tone()
          </RowTitle>
          <Button $active={playing.tone} onClick={toggleTone} disabled={!active} data-testid="haptics-tone">
            {playing.tone ? "Stop" : "Play"}
          </Button>
        </RowTop>
        <Sliders>
          <Slider label="frequency" unit=" Hz" min={30} max={300} step={1} value={tone.frequency}
            onChange={(frequency) => { setTone((t) => ({ ...t, frequency })); }} />
          <Slider label="intensity" min={0} max={1} step={0.05} value={tone.intensity}
            onChange={(intensity) => { setTone((t) => ({ ...t, intensity })); }} />
        </Sliders>
      </Row>

      <Row>
        <RowTop>
          <RowTitle>
            <Dim>haptics.</Dim>pulse()
          </RowTitle>
          <Button onClick={() => { firePulse("left"); }} disabled={!active} data-testid="haptics-pulse-left">Left</Button>
          <Button onClick={() => { firePulse("both"); }} disabled={!active} data-testid="haptics-pulse-both">Both</Button>
          <Button onClick={() => { firePulse("right"); }} disabled={!active} data-testid="haptics-pulse-right">Right</Button>
          <Button onClick={stopPulse} disabled={!playing.pulse}>Stop</Button>
        </RowTop>
        <Sliders>
          <Slider label="frequency" unit=" Hz" min={30} max={300} step={1} value={pulse.frequency}
            onChange={(frequency) => { setPulse((p) => ({ ...p, frequency })); }} />
          <Slider label="duration" unit=" ms" min={20} max={300} step={5} value={pulse.duration}
            onChange={(duration) => { setPulse((p) => ({ ...p, duration })); }} />
          <Slider label="rate" unit=" /s" min={0} max={12} step={0.5} value={pulse.rate}
            onChange={(rate) => { setPulse((p) => ({ ...p, rate })); }} />
        </Sliders>
      </Row>

      <Row $even>
        <RowTop>
          <RowTitle>A short drive: engine, road, a curb, a flat tyre, hard braking</RowTitle>
          <Button $active={playing.drive} onClick={takeDrive} disabled={!active || playing.drive} data-testid="haptics-drive">
            {playing.drive ? "Driving" : "Take a drive"}
          </Button>
        </RowTop>
      </Row>
    </Table>
  );
};
