function calculateMatch(resumeText, jdKeywords) {
  if (!jdKeywords || jdKeywords.length === 0) {
    return {
      matched: [],
      missing: [],
      score: 0
    };
  }

  // Extract words from Resume for matching
  const resumeStr = resumeText.toLowerCase();
  
  const matched = [];
  const missing = [];

  jdKeywords.forEach(keyword => {
    let isMatched = false;
    
    if (resumeStr.includes(keyword.toLowerCase())) {
        isMatched = true;
    }

    if (isMatched) {
      matched.push(keyword);
    } else {
      missing.push(keyword);
    }
  });

  const score = Math.round((matched.length / jdKeywords.length) * 100);

  return {
    matched,
    missing,
    score
  };
}

module.exports = { calculateMatch };
