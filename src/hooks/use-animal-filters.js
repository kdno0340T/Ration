"use client";

import { useMemo, useState } from "react";

const initialFilters = {
  search: "",
  species: "",
  condition: "",
  enclosureId: "",
  recipeId: "",
  sortBy: "name",
};

export function useAnimalFilters(animals) {
  const [filters, setFilters] = useState(initialFilters);

  const speciesOptions = useMemo(
    () =>
      [...new Set(animals.map((animal) => animal.species).filter(Boolean))].sort(
        (first, second) => first.localeCompare(second),
      ),
    [animals],
  );

  const filteredAnimals = useMemo(() => {
    const search = filters.search.trim().toLocaleLowerCase();
    const result = animals.filter((animal) => {
      const matchesSearch =
        !search ||
        animal.name.toLocaleLowerCase().includes(search) ||
        animal.tag.toLocaleLowerCase().includes(search);

      return (
        matchesSearch &&
        (!filters.species || animal.species === filters.species) &&
        (!filters.condition || animal.condition === filters.condition) &&
        (!filters.enclosureId ||
          animal.enclosure_id === filters.enclosureId) &&
        (!filters.recipeId || animal.recipe_id === filters.recipeId)
      );
    });

    return result.sort((first, second) => {
      if (filters.sortBy === "weight") {
        return Number(first.weight_kg) - Number(second.weight_kg);
      }
      if (filters.sortBy === "condition") {
        return first.condition.localeCompare(second.condition);
      }
      return first.name.localeCompare(second.name);
    });
  }, [animals, filters]);

  const hasFilters = Object.entries(filters).some(
    ([key, value]) => value !== initialFilters[key],
  );

  function updateFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function clearFilters() {
    setFilters(initialFilters);
  }

  return {
    filters,
    filteredAnimals,
    speciesOptions,
    hasFilters,
    updateFilter,
    clearFilters,
  };
}
