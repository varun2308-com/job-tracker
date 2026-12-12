import { useState } from 'react';
import { matchSkills } from './match.js';

export default function SkillMatch() {
  const [job, setJob] = useState('');
  const [skills, setSkills] = useState('');
  const { required, matched, missing, score } = matchSkills(job, skills);

  return (
    <details className="match">
      <summary>Check how well your skills match a job</summary>
      <textarea rows="4" aria-label="Job description" placeholder="Paste the job description" value={job} onChange={(e) => setJob(e.target.value)} />
      <input aria-label="Your skills" placeholder="Your skills, e.g. React, Node.js, MongoDB" value={skills} onChange={(e) => setSkills(e.target.value)} />
      {job && required.length === 0 && <p>No known skills found in this description.</p>}
      {required.length > 0 && (
        <>
          <p><strong>{score}% match</strong></p>
          <progress max="100" value={score} />
          <p>You have: {matched.join(', ') || 'none yet'}</p>
          <p>To learn: {missing.join(', ') || 'nothing missing'}</p>
        </>
      )}
    </details>
  );
}
