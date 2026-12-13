import { Skill } from '../models/index.js';

/**
 * Normalizes a skill name into a lowercase hyphenated slug for consistent matching.
 */
export const toSlug = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

/**
 * Resolves comma-separated or array skill names into Skill ObjectIds + display tags.
 */
export const resolveSkillIds = async (skillsInput) => {
  const names = Array.isArray(skillsInput)
    ? skillsInput.map((s) => String(s).trim()).filter(Boolean)
    : String(skillsInput || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const skillIds = [];
  const skillTags = [];

  for (const rawName of names) {
    const slug = toSlug(rawName);
    if (!slug) continue;

    let skillDoc = await Skill.findOne({ slug });
    if (!skillDoc) {
      skillDoc = await Skill.create({ name: rawName, slug });
    }
    skillIds.push(skillDoc._id);
    skillTags.push(skillDoc.name);
  }

  return { skillIds, skillTags };
};

