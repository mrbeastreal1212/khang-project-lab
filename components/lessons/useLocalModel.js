"use client";

import { useEffect, useState } from "react";

export default function useLocalModel(url, validate) {
  const [model, setModel] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch(url, {signal:controller.signal});
        if (!response.ok) throw Error("Model unavailable");
        const data = await response.json();
        validate(data);
        if (!controller.signal.aborted) setModel(data);
      } catch {
        if (!controller.signal.aborted) setError(true);
      }
    }
    load();
    return () => controller.abort();
  }, [url, validate, attempt]);
  function retry() { setError(false); setAttempt(value => value+1); }
  return {model, error, retry};
}
