"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const slowRequestMs = 10_000;
const clientTimeoutMs = 30_000;

export function usePortionAdvice(animalId) {
  const [requestState, setRequestState] = useState({
    animalId,
    advice: null,
    loading: false,
    error: "",
    takingLong: false,
  });
  const activeRequest = useRef(null);
  const state =
    requestState.animalId === animalId
      ? requestState
      : {
          animalId,
          advice: null,
          loading: false,
          error: "",
          takingLong: false,
        };

  const updateState = useCallback(
    (changes) => {
      setRequestState((current) => {
        const base =
          current.animalId === animalId
            ? current
            : {
                animalId,
                advice: null,
                loading: false,
                error: "",
                takingLong: false,
              };
        const update =
          typeof changes === "function" ? changes(base) : changes;
        return { ...base, ...update, animalId };
      });
    },
    [animalId],
  );

  useEffect(
    () => () => {
      activeRequest.current?.abort();
      activeRequest.current = null;
    },
    [animalId],
  );

  const suggest = useCallback(
    async ({ refresh = false } = {}) => {
      if (!animalId) {
        const message = "Save the animal profile before requesting a suggestion.";
        updateState({ error: message });
        return null;
      }

      activeRequest.current?.abort();
      const controller = new AbortController();
      activeRequest.current = controller;
      updateState({ loading: true, error: "", takingLong: false });

      const slowTimer = window.setTimeout(
        () => updateState({ takingLong: true }),
        slowRequestMs,
      );
      const timeoutTimer = window.setTimeout(
        () => controller.abort(),
        clientTimeoutMs,
      );

      try {
        const response = await fetch("/api/ai/portion-advice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          signal: controller.signal,
          body: JSON.stringify({ animal_id: animalId, refresh }),
        });
        let payload;
        try {
          payload = await response.json();
        } catch {
          throw new Error("The advisor returned an unreadable response.");
        }

        if (!response.ok) {
          throw new Error(
            payload?.error || "The advisor could not make a suggestion.",
          );
        }

        if (activeRequest.current !== controller) return null;
        updateState({ advice: payload });
        return payload;
      } catch (requestError) {
        if (activeRequest.current !== controller) return null;
        const message = controller.signal.aborted
          ? "The request timed out. Try again, or set the portion manually."
          : requestError instanceof Error
            ? requestError.message
            : "The advisor could not make a suggestion. Try again.";
        updateState({ error: message });
        return null;
      } finally {
        window.clearTimeout(slowTimer);
        window.clearTimeout(timeoutTimer);
        if (activeRequest.current === controller) {
          activeRequest.current = null;
          updateState({ loading: false, takingLong: false });
        }
      }
    },
    [animalId, updateState],
  );

  const dismiss = useCallback(() => {
    activeRequest.current?.abort();
    activeRequest.current = null;
    updateState({
      advice: null,
      error: "",
      loading: false,
      takingLong: false,
    });
  }, [updateState]);

  return {
    advice: state.advice,
    loading: state.loading,
    error: state.error,
    takingLong: state.takingLong,
    suggest,
    dismiss,
  };
}
