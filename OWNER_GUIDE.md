# AZRA owner guide

## English

- **Orders:** open `/admin/` through the protected AZRA admin address. Search or filter orders, open one to call or WhatsApp the customer, update status, add a private owner note, or download CSV.
- **Products:** choose a product or Add product. Set both language names and descriptions, prices, stock toggles, and colour. Save, then upload a photo; the browser resizes it to WebP. Deactivate a product to hide it.
- **Combos and delivery:** edit combo prices and selections in Combos. In Settings, add one delivery area and whole-taka charge per line. Until an area charge is configured, checkout says “delivery charge confirmed by phone.”
- **Order state:** “new” is a request. Do not treat it as confirmed until AZRA contacts the customer and confirms it.
- **Backups:** nightly database exports are kept for 30 days. Product photos are copied nightly under their original keys and are not expired. Once a month download one SQL export and sync the `products/` prefix outside Cloudflare; see `BACKUP_SETUP.md`.
- **Privacy:** order records include customer name, phone, address, area, note, prices, items, and status. Before launch, AZRA must choose how long order records are kept and how they are deleted.

## বাংলা

- **অর্ডার:** সুরক্ষিত AZRA অ্যাডমিন ঠিকানা দিয়ে `/admin/` খুলুন। অর্ডার খুঁজুন বা ফিল্টার করুন, বিস্তারিত খুলে ফোন বা WhatsApp করুন, অবস্থা বদলান, ব্যক্তিগত মালিকের নোট লিখুন, অথবা CSV ডাউনলোড করুন।
- **পণ্য:** পণ্য বেছে নিন বা নতুন পণ্য যোগ করুন। দুই ভাষার নাম ও বর্ণনা, দাম, স্টক এবং রং দিন। সংরক্ষণের পর ছবি দিন; ব্রাউজার ছবিটি WebP-তে ছোট করে। পণ্য লুকাতে সেটি নিষ্ক্রিয় করুন।
- **কম্বো ও ডেলিভারি:** Combos-এ কম্বোর দাম ও পণ্য ঠিক করুন। Settings-এ প্রতি লাইনে ডেলিভারি এলাকা এবং পূর্ণ টাকার চার্জ দিন। চার্জ না থাকলে চেকআউটে “ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে” দেখাবে।
- **অর্ডারের অবস্থা:** “new” মানে অনুরোধ এসেছে। AZRA গ্রাহকের সঙ্গে কথা বলে নিশ্চিত না করা পর্যন্ত অর্ডার নিশ্চিত হয়েছে বলবেন না।
- **ব্যাকআপ:** প্রতি রাতে ডেটাবেসের ব্যাকআপ হয় এবং ৩০ দিন থাকে। পণ্যের ছবিগুলো একই কী-তে কপি হয়, মেয়াদ শেষ হয় না। মাসে একবার SQL ফাইল ও `products/` ফোল্ডার Cloudflare-এর বাইরে ডাউনলোড করুন; `BACKUP_SETUP.md` দেখুন।
- **গোপনীয়তা:** অর্ডারে নাম, ফোন, ঠিকানা, এলাকা, নোট, দাম, পণ্য ও অবস্থা থাকে। চালুর আগে কতদিন অর্ডার রাখা হবে এবং কীভাবে মুছবেন তা AZRA-কে ঠিক করতে হবে।
