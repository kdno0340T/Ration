"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { api } from "@/lib/api";
import {
  calculateRecipeTotals,
  getMealPortionGrams,
} from "@/lib/portions";

const FeedingContext = createContext(null);
const sessions = ["morning", "afternoon", "evening"];

function getLocalDate() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getErrorMessage(error) {
  return error instanceof Error ? error.message : "Something went wrong.";
}

function fetchFeedingData(date) {
  return Promise.all([
    api.animals.list(),
    api.enclosures.list(),
    api.recipes.list(),
    api.feedingLogs.list({ date }),
  ]);
}

export function FeedingProvider({ children }) {
  const [animals, setAnimals] = useState([]);
  const [enclosures, setEnclosures] = useState([]);
  const [recipes, setRecipes] = useState([]);
  const [todayFeedingLogs, setTodayFeedingLogs] = useState([]);
  const [today, setToday] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = useCallback(
    async ({ showLoading = true } = {}) => {
      if (showLoading) setLoading(true);
      setError(null);
      const currentDate = getLocalDate();
      try {
        const [animalRows, enclosureRows, recipeRows, logRows] =
          await fetchFeedingData(currentDate);

        setAnimals(animalRows);
        setEnclosures(enclosureRows);
        setRecipes(recipeRows);
        setTodayFeedingLogs(logRows);
        setToday(currentDate);
        return true;
      } catch (loadError) {
        setError(getErrorMessage(loadError));
        return false;
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [],
  );

  const refetch = useCallback(() => loadData(), [loadData]);

  useEffect(() => {
    let active = true;
    const currentDate = getLocalDate();

    fetchFeedingData(currentDate)
      .then(([animalRows, enclosureRows, recipeRows, logRows]) => {
        if (!active) return;
        setAnimals(animalRows);
        setEnclosures(enclosureRows);
        setRecipes(recipeRows);
        setTodayFeedingLogs(logRows);
      })
      .catch((loadError) => {
        if (active) setError(getErrorMessage(loadError));
      })
      .finally(() => {
        if (active) {
          setToday(currentDate);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const performMutation = useCallback(
    async (operation) => {
      setError(null);
      try {
        const result = await operation();
        await loadData({ showLoading: false });
        return result;
      } catch (mutationError) {
        setError(getErrorMessage(mutationError));
        throw mutationError;
      }
    },
    [loadData],
  );

  const addAnimal = useCallback(
    (animal) => performMutation(() => api.animals.create(animal)),
    [performMutation],
  );
  const updateAnimal = useCallback(
    (id, changes) => performMutation(() => api.animals.update(id, changes)),
    [performMutation],
  );
  const deleteAnimal = useCallback(
    (id) => performMutation(() => api.animals.remove(id)),
    [performMutation],
  );

  const addEnclosure = useCallback(
    (enclosure) => performMutation(() => api.enclosures.create(enclosure)),
    [performMutation],
  );
  const updateEnclosure = useCallback(
    (id, changes) =>
      performMutation(() => api.enclosures.update(id, changes)),
    [performMutation],
  );
  const deleteEnclosure = useCallback(
    (id) => performMutation(() => api.enclosures.remove(id)),
    [performMutation],
  );

  const addRecipe = useCallback(
    (recipe) => performMutation(() => api.recipes.create(recipe)),
    [performMutation],
  );
  const updateRecipe = useCallback(
    (id, changes) => performMutation(() => api.recipes.update(id, changes)),
    [performMutation],
  );
  const deleteRecipe = useCallback(
    (id) => performMutation(() => api.recipes.remove(id)),
    [performMutation],
  );

  const updateFeedingLog = useCallback(
    (id, changes) => performMutation(() => api.feedingLogs.update(id, changes)),
    [performMutation],
  );
  const writeFeedingLog = useCallback(
    async (animalId, session, status, portionG, skipReason = "") => {
      const currentDate = getLocalDate();
      const existingLog = todayFeedingLogs.find(
        (log) =>
          log.animal_id === animalId &&
          log.session === session &&
          log.date === currentDate,
      );
      const payload = {
        animal_id: animalId,
        session,
        date: currentDate,
        status,
        portion_g: portionG,
        skip_reason: status === "skipped" ? skipReason.trim() || null : null,
      };

      const optimisticId =
        existingLog?.id || `pending-${animalId}-${session}-${currentDate}`;
      const optimisticLog = { ...payload, id: optimisticId };
      const matchesEntry = (log) =>
        log.animal_id === animalId &&
        log.session === session &&
        log.date === currentDate;

      setError(null);
      setTodayFeedingLogs((current) => [
        ...current.filter((log) => !matchesEntry(log)),
        optimisticLog,
      ]);

      try {
        const savedLog = existingLog
          ? await api.feedingLogs.update(existingLog.id, {
              status,
              portion_g: portionG,
              skip_reason: payload.skip_reason,
            })
          : await api.feedingLogs.create(payload);

        setTodayFeedingLogs((current) => [
          ...current.filter((log) => !matchesEntry(log)),
          savedLog,
        ]);
        return savedLog;
      } catch (mutationError) {
        setTodayFeedingLogs((current) => [
          ...current.filter((log) => !matchesEntry(log)),
          ...(existingLog ? [existingLog] : []),
        ]);
        setError(getErrorMessage(mutationError));
        throw mutationError;
      }
    },
    [todayFeedingLogs],
  );

  const getAnimalPortion = useCallback(
    (animalOrId) => {
      const animal =
        typeof animalOrId === "string"
          ? animals.find((entry) => entry.id === animalOrId)
          : animalOrId;
      if (!animal) return null;
      const recipe = recipes.find((entry) => entry.id === animal.recipe_id);
      return getMealPortionGrams(animal, recipe);
    },
    [animals, recipes],
  );

  const markFed = useCallback(
    (animalId, session, portionG) => {
      const portion = portionG ?? getAnimalPortion(animalId);
      if (!Number.isInteger(portion) || portion < 1) {
        const message =
          "Assign a recipe or a valid portion override before marking this animal fed.";
        setError(message);
        return Promise.reject(new Error(message));
      }
      return writeFeedingLog(animalId, session, "fed", portion);
    },
    [getAnimalPortion, writeFeedingLog],
  );

  const markSkipped = useCallback(
    (animalId, session, reason = "") => {
      const portion = getAnimalPortion(animalId) ?? 0;
      return writeFeedingLog(animalId, session, "skipped", portion, reason);
    },
    [getAnimalPortion, writeFeedingLog],
  );

  const todayTotals = useMemo(() => {
    const sessionTotals = sessions.map((session) => {
      const logs = todayFeedingLogs.filter((log) => log.session === session);
      const fed = logs.filter((log) => log.status === "fed").length;
      const skipped = logs.filter((log) => log.status === "skipped").length;
      return {
        session,
        fed,
        skipped,
        pending: Math.max(animals.length - fed - skipped, 0),
      };
    });

    const totalGramsRequiredPerRecipe = calculateRecipeTotals(
      animals,
      recipes,
    ).map(({ recipeId, recipeName, animalCount, dailyGrams }) => ({
      recipeId,
      recipeName,
      animalCount,
      totalGrams: dailyGrams,
    }));

    return { sessions: sessionTotals, totalGramsRequiredPerRecipe };
  }, [animals, recipes, todayFeedingLogs]);

  const value = useMemo(
    () => ({
      animals,
      enclosures,
      recipes,
      todayFeedingLogs,
      loading,
      error,
      today,
      todayTotals,
      getAnimalPortion,
      addAnimal,
      updateAnimal,
      deleteAnimal,
      addEnclosure,
      updateEnclosure,
      deleteEnclosure,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      markFed,
      markSkipped,
      updateFeedingLog,
      refetch,
    }),
    [
      animals,
      enclosures,
      recipes,
      todayFeedingLogs,
      loading,
      error,
      today,
      todayTotals,
      getAnimalPortion,
      addAnimal,
      updateAnimal,
      deleteAnimal,
      addEnclosure,
      updateEnclosure,
      deleteEnclosure,
      addRecipe,
      updateRecipe,
      deleteRecipe,
      markFed,
      markSkipped,
      updateFeedingLog,
      refetch,
    ],
  );

  return (
    <FeedingContext.Provider value={value}>{children}</FeedingContext.Provider>
  );
}

export function useFeeding() {
  const context = useContext(FeedingContext);
  if (!context) {
    throw new Error("useFeeding must be used within a FeedingProvider.");
  }
  return context;
}
