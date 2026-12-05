"use client";
import {sitePath} from "@/lib/site-path";

import { useEffect, useRef, useState } from "react";
import { MapPin, ChevronDown } from "lucide-react";
import { landmarks, type Landmark, type SceneController, type SceneSettings, type SceneState } from "./scene-types";
import styles from "./scene.module.css";

interface Props extends SceneSettings {
  poster?: string;
  onSelect?: (id: Landmark) => void;
  onStatus?: (state: SceneState, progress?: number) => void;
}

export default function MysticGateScene({
  poster = sitePath("/art/mystic-gate.webp"), active = null, entering = false, materialView = false, onSelect, onStatus,
}: Props) {
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<SceneController | null>(null);
  const callbacks = useRef({ onSelect, onStatus });
  const settings = useRef<SceneSettings>({ active, entering, materialView });
  const [state, setState] = useState<SceneState>("loading");
  const picker = useRef<HTMLDetailsElement>(null);
  const restorePickerFocus = useRef(false);
  const previousActive = useRef(active);

  useEffect(() => { callbacks.current = { onSelect, onStatus }; }, [onSelect, onStatus]);
  useEffect(() => {
    settings.current = { active, entering, materialView };
    world.current?.update(settings.current);
    if (!active && previousActive.current && restorePickerFocus.current) {
      // Native dialog teardown can restore its own opener after React effects.
      requestAnimationFrame(() => picker.current?.querySelector("summary")?.focus({ preventScroll: true }));
      restorePickerFocus.current = false;
    }
    previousActive.current = active;
  }, [active, entering, materialView]);

  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const cancel = new AbortController();
    let completed = false;
    const emit = (s: SceneState, p?: number) => {
      if (cancel.signal.aborted) return;
      setState(s);
      callbacks.current.onStatus?.(s, p);
    };
    const fail = () => {
      if (cancel.signal.aborted) return;
      world.current?.dispose();
      world.current = null;
      emit("fallback");
    };
    const nav = navigator as Navigator & { connection?: { saveData?: boolean }; deviceMemory?: number };
    async function load() {
      if (!element) return;
      if (nav.connection?.saveData || (nav.deviceMemory && nav.deviceMemory <= 2)) {
        fail();
        return;
      }
      emit("loading", 0);
      try {
        const { createGateWorld } = await import("./createGateWorld");
        if (cancel.signal.aborted) return;
        const instance = await createGateWorld(element, poster, cancel.signal, {
          select: id => callbacks.current.onSelect?.(id),
          progress: p => { if (!completed) emit("loading", p); },
          failed: fail,
        });
        if (cancel.signal.aborted) { instance.dispose(); return; }
        world.current = instance;
        instance.update(settings.current);
        completed = true;
        emit(instance.state, 100);
      } catch {
        fail();
      }
    }
    const frame = requestAnimationFrame(() => { void load(); });
    return () => {
      cancelAnimationFrame(frame);
      cancel.abort();
      world.current?.dispose();
      world.current = null;
    };
  }, [poster]);

  const pick = (id: Landmark) => {
    if (picker.current?.open) {
      restorePickerFocus.current = true;
      picker.current.open = false;
      picker.current.querySelector("summary")?.focus();
    }
    if (world.current) world.current.focus(id);
    else callbacks.current.onSelect?.(id);
  };
  return (
    <div className={styles.stage} data-scene-state={state}>
      <div className={styles.surface} ref={host} />
      {(state === "ready" || state === "partial") && <details className={styles.picker} ref={picker}>
        <summary><MapPin size={14} aria-hidden="true"/>场景地标<ChevronDown size={12} aria-hidden="true"/></summary>
        <div>{(Object.keys(landmarks) as Landmark[]).map(id => <button key={id} type="button" onClick={() => pick(id)}>
          <span>{landmarks[id].number}</span>{landmarks[id].name}
        </button>)}</div>
      </details>}
      <div className={state === "fallback" ? styles.fallback : styles.keys} role="group" aria-label="场景地点">
        {(Object.keys(landmarks) as Landmark[]).map(id => (
          <button key={id} type="button" onClick={() => pick(id)} aria-label={`查看${landmarks[id].name}`}>
            <span>{landmarks[id].number}</span>{landmarks[id].name}
          </button>
        ))}
      </div>
    </div>
  );
}
