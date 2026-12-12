const SKILLS = ['javascript', 'typescript', 'java', 'python', 'c++', 'sql', 'html', 'css', 'react', 'angular', 'node.js', 'express', 'mongodb', 'mysql', 'git', 'docker', 'kubernetes', 'aws', 'azure', 'linux', 'rest api', 'testing'];

// True when the skill appears as a whole word, so "java" does not match "javascript"
function mentions(text, skill) {
    text = text
    .replace(/\bnode[ -]?js\b/gi, 'node.js')
    .replace(/\brest[ -]?apis?\b/gi, 'rest api');
  const escaped = skill.replace(/[.+]/g, '\\$&');
  return new RegExp(`(^|[^a-z0-9+])${escaped}(?![a-z0-9+])`, 'i').test(text);
}

export function matchSkills(jobDescription, mySkills) {
  const required = SKILLS.filter((s) => mentions(jobDescription, s));
  const matched = required.filter((s) => mentions(mySkills, s));
  const missing = required.filter((s) => !matched.includes(s));
  const score = required.length ? Math.round((matched.length / required.length) * 100) : 0;
  return { required, matched, missing, score };
}
