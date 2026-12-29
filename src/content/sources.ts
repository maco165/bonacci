// 出典。本文では <Cite id="…" /> で引く。使っていない出典があると、検査 (tests/pages.test.tsx) が落ちる
export const SOURCES = {
  ishango: { title: 'Ishango bone', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Ishango_bone' },
  lebombo: { title: 'Lebombo bone', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Lebombo_bone' },
  tallyMarks: { title: 'Tally marks', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Tally_marks' },
  tokens: { title: 'The Evolution of Writing', by: 'D. Schmandt-Besserat、テキサス大学', url: 'https://sites.utexas.edu/dsb/tokens/the-evolution-of-writing/' },
  egypt: { title: 'Egyptian numerals', by: 'MacTutor、セント・アンドルーズ大学', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Egyptian_numerals/' },
  babylon: { title: 'Babylonian numerals', by: 'MacTutor、セント・アンドルーズ大学', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Babylonian_numerals/' },
  zero: { title: 'A history of Zero', by: 'MacTutor、セント・アンドルーズ大学', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Zero/' },
  zeroWord: { title: '0', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/0' },
  sets: { title: 'A history of set theory', by: 'MacTutor、セント・アンドルーズ大学', url: 'https://mathshistory.st-andrews.ac.uk/HistTopics/Beginnings_of_set_theory/' },
  subitizing: { title: 'Subitizing', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Subitizing' },
  bonn: { title: 'Nerve cells can detect small numbers of things better than large numbers of things', by: 'ボン大学、2023 年', url: 'https://www.uni-bonn.de/en/news/164-2023' },
  kutter: { title: 'Distinct neuronal representation of small and large numbers in the human medial temporal lobe', by: 'Kutter ほか、Nature Human Behaviour、2023 年', url: 'https://www.nature.com/articles/s41562-023-01709-3' },
  kanji: { title: '漢数字', by: 'ウィキペディア日本語版', url: 'https://ja.wikipedia.org/wiki/%E6%BC%A2%E6%95%B0%E5%AD%97' },
  clock: { title: 'Why is a minute divided into 60 seconds, an hour into 60 minutes, yet there are only 24 hours in a day?', by: 'M. A. Lombardi、Scientific American、2007 年', url: 'https://www.scientificamerican.com/article/experts-time-division-days-hours-minutes/' },
  sexagesimal: { title: 'Sexagesimal', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Sexagesimal' },
  decimal: { title: 'Decimal time', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Decimal_time' },
  fibonacci: { title: 'Fibonacci', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Fibonacci' },
  leonardo: { title: 'Leonardo Pisano Fibonacci', by: 'MacTutor、セント・アンドルーズ大学', url: 'https://mathshistory.st-andrews.ac.uk/Biographies/Fibonacci/' },
  liber: { title: 'Liber Abaci', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Liber_Abaci' },
  capitulum: { title: 'Liber abbaci, Capitulum I', by: 'ラテン語の本文、ウィキソース', url: 'https://la.wikisource.org/wiki/Liber_abbaci/Capitulum_I' },
  roman: { title: 'Roman numerals', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Roman_numerals' },
  sequence: { title: 'Fibonacci sequence', by: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Fibonacci_sequence' },
} as const;

export type SourceId = keyof typeof SOURCES;
