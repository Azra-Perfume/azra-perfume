const publicCatalog = Object.freeze({
  "oriental-oud": { en: "Oriental Oud", bn: "ওরিয়েন্টাল উড", description: { en: "A bold woody oriental for evenings: warm, spicy dark oud that settles into amber and smoky woods. Some scents introduce you before you speak.", bn: "সন্ধ্যার জন্য গাঢ় উডি ওরিয়েন্টাল: উষ্ণ, মশলাদার উদ, শেষে অ্যাম্বার ও ধোঁয়াটে কাঠের আবেশ।" } },
  "oud-noor": { en: "Oud Noor", bn: "উদ নূর", description: { en: "A softer, luminous oud: orange blossom and a hint of plum over grey amber and musk. Noor means light.", bn: "কোমল ও উজ্জ্বল উদ: অরেঞ্জ ব্লসম ও হালকা প্লাম, সঙ্গে গ্রে অ্যাম্বার ও মাস্ক।" } },
  "rose-milk": { en: "Rose Milk", bn: "রোজ মিল্ক", description: { en: "Soft rose petals and milky vanilla cream, cosy and comforting for every day. A name that sounds like a soft memory.", bn: "কোমল গোলাপের পাপড়ি আর দুধেল ভ্যানিলা ক্রিম, প্রতিদিনের জন্য আরামদায়ক।" } },
  "hugo-boss": { en: "Sage Reserve", bn: "সেজ রিজার্ভ", description: { en: "A calm unisex herbal scent: dry sage and bergamot over cedar, a touch of leather and musk. Quiet confidence does not need to announce itself.", bn: "শান্ত ইউনিসেক্স হার্বাল সুগন্ধ: শুকনো সেজ ও বার্গামট, সঙ্গে সিডার, হালকা লেদার ও মাস্ক।" } },
  "dolce-vita": { en: "Golden Reverie", bn: "গোল্ডেন রেভেরি", description: { en: "A warm, bright, slightly sweet scent: bergamot, neroli and jasmine with amber and vanilla. For the part of the day you wish would last longer.", bn: "উষ্ণ, উজ্জ্বল ও হালকা মিষ্টি: বার্গামট, নেরোলি ও জেসমিন, সঙ্গে অ্যাম্বার ও ভ্যানিলা।" } },
});

export function publicProductName(id, fallback) {
  const item = publicCatalog[id];
  return item ? { en: item.en, bn: item.bn } : fallback;
}

export function publicProductDescription(id, fallback) {
  return publicCatalog[id]?.description ?? fallback;
}
