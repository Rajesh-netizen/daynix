export const quotes = [
  // --- WORKOUT ---
  { id: 1, category: 'workout', english: { text: "The only bad workout is the one that didn't happen.", author: "Unknown" }, hindi: { text: "वही कसरत खराब है जो नहीं हुई।", author: "अज्ञात" }, hinglish: { text: "Wahi workout kharab hai jo nahi hua.", author: "Unknown" } },
  { id: 2, category: 'workout', english: { text: "Push yourself, because no one else is going to do it for you.", author: "Unknown" }, hindi: { text: "खुद को धकेलें, क्योंकि आपके लिए कोई और नहीं करेगा।", author: "अज्ञात" }, hinglish: { text: "Khud ko push karo, kyunki tumhare liye koi aur nahi karega.", author: "Unknown" } },
  { id: 3, category: 'workout', english: { text: "Strength does not come from physical capacity. It comes from an indomitable will.", author: "Mahatma Gandhi" }, hindi: { text: "शक्ति शारीरिक क्षमता से नहीं आती, यह अदम्य इच्छाशक्ति से आती है।", author: "महात्मा गांधी" }, hinglish: { text: "Strength physical capacity se nahi, willpower se aati hai.", author: "Mahatma Gandhi" } },
  
  // --- STUDYING ---
  { id: 4, category: 'studying', english: { text: "Success is the sum of small efforts, repeated day in and day out.", author: "Robert Collier" }, hindi: { text: "सफलता छोटे प्रयासों का योग है, जो दिन-प्रतिदिन दोहराए जाते हैं।", author: "रॉबर्ट कोलियर" }, hinglish: { text: "Success chote efforts ka sum hai, jo roz repeat hote hain.", author: "Robert Collier" } },
  { id: 5, category: 'studying', english: { text: "The secret of getting ahead is getting started.", author: "Mark Twain" }, hindi: { text: "आगे बढ़ने का रहस्य शुरू करना है।", author: "मार्क ट्वेन" }, hinglish: { text: "Aage badhne ka secret bas start karna hai.", author: "Mark Twain" } },
  { id: 6, category: 'studying', english: { text: "Focus on being productive instead of busy.", author: "Tim Ferriss" }, hindi: { text: "व्यस्त होने के बजाय उत्पादक होने पर ध्यान दें।", author: "टिम फेरिस" }, hinglish: { text: "Busy hone ke bajaye productive hone par focus karo.", author: "Tim Ferriss" } },

  // --- WALKING ---
  { id: 7, category: 'walking', english: { text: "All truly great thoughts are conceived while walking.", author: "Friedrich Nietzsche" }, hindi: { text: "सभी सच्चे महान विचार चलते समय ही सोचे जाते हैं।", author: "फ्रेडरिक नीत्शे" }, hinglish: { text: "Saare truly great thoughts walking karte waqt hi aate hain.", author: "Friedrich Nietzsche" } },
  { id: 8, category: 'walking', english: { text: "A morning walk is a blessing for the whole day.", author: "Henry David Thoreau" }, hindi: { text: "सुबह की सैर पूरे दिन के लिए एक वरदान है।", author: "हेनरी डेविड थोरो" }, hinglish: { text: "Subah ki walk pure din ke liye ek vardaan hai.", author: "Henry David Thoreau" } },
  { id: 9, category: 'walking', english: { text: "An early-morning walk is a blessing for the whole day.", author: "Henry David Thoreau" }, hindi: { text: "सुबह जल्दी टहलना पूरे दिन के लिए वरदान है।", author: "हेनरी डेविड थोरो" }, hinglish: { text: "Subah jaldi walk karna pure din ke liye vardaan hai.", author: "Henry David Thoreau" } }
];

export function getNonRepeatingQuote(categories = ['general'], language = 'english', seenIds = []) {
  // 1. Get all valid quotes for the user's selected categories
  let pool = quotes.filter(q => categories.includes(q.category));
  if (pool.length === 0) pool = quotes; // Fallback if no categories match

  // 2. Filter out the ones they have already seen
  let unseenQuotes = pool.filter(q => !seenIds.includes(q.id));

  // 3. If they have seen them all, reset the seen list (start a new cycle)
  if (unseenQuotes.length === 0) {
    unseenQuotes = pool;
    seenIds = []; // Reset history
  }

  // 4. Pick a random quote from the unseen pool
  const randomQuote = unseenQuotes[Math.floor(Math.random() * unseenQuotes.length)];

  // 5. Return the quote, the translated text, and the updated seen list
  return {
    quoteData: {
      id: randomQuote.id,
      text: randomQuote[language]?.text || randomQuote.english.text,
      author: randomQuote[language]?.author || randomQuote.english.author
    },
    newSeenIds: [...seenIds, randomQuote.id]
  };
}