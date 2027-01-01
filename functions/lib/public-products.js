const publicCatalog = Object.freeze({
  "oriental-oud": { en: "Oriental Oud", bn: "ওরিয়েন্টাল উড", description: { en: "An AZRA oud-named inspired spray. Its exact reference and AZRA-specific note pyramid have not been verified.", bn: "উদ-নামযুক্ত AZRA অনুপ্রাণিত স্প্রে। নির্দিষ্ট অনুপ্রেরণা ও AZRA-র নোটের তালিকা যাচাই করা হয়নি।" } },
  "oud-noor": { en: "Oud Noor", bn: "উদ নূর", description: { en: "A second oud-named AZRA inspired spray. No exact reference or AZRA-specific note pyramid has been verified.", bn: "আরেকটি উদ-নামযুক্ত AZRA অনুপ্রাণিত স্প্রে। নির্দিষ্ট অনুপ্রেরণা ও AZRA-র নোটের তালিকা যাচাই করা হয়নি।" } },
  "rose-milk": { en: "Rose Milk", bn: "রোজ মিল্ক", description: { en: "A rose-named AZRA inspired spray. Its exact reference and AZRA-specific note pyramid have not been verified.", bn: "গোলাপ-নামযুক্ত AZRA অনুপ্রাণিত স্প্রে। নির্দিষ্ট অনুপ্রেরণা ও AZRA-র নোটের তালিকা যাচাই করা হয়নি।" } },
  "hugo-boss": { en: "Sage Reserve", bn: "সেজ রিজার্ভ", description: { en: "An independent AZRA inspired spray previously recorded under a house name. Its exact reference is unverified.", bn: "আগে একটি ব্র্যান্ড-নামে তালিকাভুক্ত স্বতন্ত্র AZRA অনুপ্রাণিত স্প্রে। নির্দিষ্ট অনুপ্রেরণা যাচাই করা হয়নি।" } },
  "dolce-vita": { en: "Golden Reverie", bn: "গোল্ডেন রেভেরি", description: { en: "An independent AZRA inspired spray previously recorded as Dolce Vita. The intended reference is unverified.", bn: "আগে ডলচে ভিটা নামে তালিকাভুক্ত স্বতন্ত্র AZRA অনুপ্রাণিত স্প্রে। নির্দিষ্ট অনুপ্রেরণা যাচাই করা হয়নি।" } },
});

export function publicProductName(id, fallback) {
  const item = publicCatalog[id];
  return item ? { en: item.en, bn: item.bn } : fallback;
}

export function publicProductDescription(id, fallback) {
  return publicCatalog[id]?.description ?? fallback;
}
