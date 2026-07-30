function normalize(input) {
  return String(input || "")
    .trim()
    .toLowerCase();
}

function toRange(value) {
  const raw = String(value || "").trim();
  const match = raw.match(/^(\d+)\s*-\s*(\d+)$/);
  if (!match) return null;
  return { min: Number(match[1]), max: Number(match[2]) };
}

function fallbackComputeMatch(profile, job) {
  let score = 0;

  const profileSkills = Array.isArray(profile.skills) ? profile.skills.map(normalize) : [];
  const jobText = `${job.title || ""} ${job.description || ""}`.toLowerCase();
  const skillsOverlap = profileSkills.some((skill) => skill && jobText.includes(skill));
  if (skillsOverlap) score += 40;

  const roleMatch =
    normalize(profile.role) && normalize(job.title).includes(normalize(profile.role));
  if (roleMatch) score += 30;

  const locationMatch =
    normalize(profile.location) && normalize(profile.location) === normalize(job.location);
  if (locationMatch) score += 20;

  const experience = toRange(profile.experience_level);
  const experienceMatch =
    experience &&
    typeof job.min_experience === "number" &&
    typeof job.max_experience === "number" &&
    !(experience.max < job.min_experience || experience.min > job.max_experience);
  if (experienceMatch) score += 10;

  return {
    score,
    label: score >= 75 ? "🔥 Strong Match" : score >= 50 ? "👍 Good Match" : "🔎 Explore",
    reason: buildReason({ skillsOverlap, roleMatch, locationMatch, experienceMatch }),
  };
}

function buildReason(flags) {
  const reasons = [];
  if (flags.skillsOverlap) reasons.push("skills overlap");
  if (flags.roleMatch) reasons.push("role alignment");
  if (flags.locationMatch) reasons.push("location fit");
  if (flags.experienceMatch) reasons.push("experience fit");
  return reasons.length ? `Based on ${reasons.join(", ")}` : "Explore this opportunity";
}

function calculateScoreFromDistance(distance) {
  // Gemini text embeddings cluster heavily between 0.15 (very close) and 0.40 (far)
  if (distance === null || distance === undefined) return 50;
  const minDist = 0.15;
  const maxDist = 0.40;
  if (distance <= minDist) return 100;
  if (distance >= maxDist) return 0;
  const spread = 100 - ((distance - minDist) / (maxDist - minDist) * 100);
  return Math.round(spread);
}

function computeMatch(profile, job, vectorDistance) {
  // If vector distance is provided from DB, compute AI Match:
  if (typeof vectorDistance === "number") {
    const score = calculateScoreFromDistance(vectorDistance);
    return {
      score,
      label: score >= 75 ? "🔥 Strong Match" : score >= 50 ? "👍 Good Match" : "🔎 Explore",
      reason: "Based on AI profile similarity",
    };
  }
  
  // Otherwise default to the fallback naive keyword matching
  return fallbackComputeMatch(profile || {}, job || {});
}

module.exports = { computeMatch, fallbackComputeMatch, calculateScoreFromDistance };
