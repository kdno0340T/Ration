export const feedingSessions = [
  { id: "morning", label: "Morning", startHour: 8 },
  { id: "afternoon", label: "Afternoon", startHour: 13 },
  { id: "evening", label: "Evening", startHour: 18 },
];

export function getClosestFeedingSession(now = new Date()) {
  const currentMinute = now.getHours() * 60 + now.getMinutes();

  return feedingSessions.reduce(
    (closest, session) => {
      const distance = Math.abs(session.startHour * 60 - currentMinute);
      return distance < closest.distance
        ? { id: session.id, distance }
        : closest;
    },
    {
      id: feedingSessions[0].id,
      distance: Math.abs(feedingSessions[0].startHour * 60 - currentMinute),
    },
  ).id;
}
