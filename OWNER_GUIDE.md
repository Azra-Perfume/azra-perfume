# AZRA owner guide

## English

- **Orders:** open `/admin/` through the protected AZRA admin address. Search or filter orders, open one to call or WhatsApp the customer, update status, add a private owner note, or download CSV.
- **Products:** choose a product or Add product. Set both language names and descriptions, prices, stock toggles, and colour. Deactivate a product to hide it. Product photos are committed WebP files; to change one, replace the correct file and update its path in `data/catalog.json` plus a new forward D1 migration through Git. Apply that migration to the approved environment, then redeploy.
- **Combos and delivery:** edit combo prices and selections in Combos. In Settings, add one delivery area and whole-taka charge per line. Until an area charge is configured, checkout says “delivery charge confirmed by phone.”
- **Order state:** “new” is a request. Do not treat it as confirmed until AZRA contacts the customer and confirms it.
- **Backups:** export D1 SQL manually to a dated folder outside the repository and keep a verified copy. Follow `BACKUP_SETUP.md`; schedule exports off-peak because an export can briefly block database requests.
- **Privacy:** order records include customer name, phone, address, area, note, prices, items, and status. Before launch, AZRA must choose how long order records are kept and how they are deleted.

## বাংলা

- **অর্ডার:** সুরক্ষিত AZRA অ্যাডমিন ঠিকানা দিয়ে `/admin/` খুলুন। অর্ডার খুঁজুন বা ফিল্টার করুন, বিস্তারিত খুলে ফোন বা WhatsApp করুন, অবস্থা বদলান, ব্যক্তিগত মালিকের নোট লিখুন, অথবা CSV ডাউনলোড করুন।
- **পণ্য:** পণ্য বেছে নিন বা নতুন পণ্য যোগ করুন। দুই ভাষার নাম ও বর্ণনা, দাম, স্টক এবং রং দিন। পণ্যের ছবি Git-এ রাখা WebP ফাইল। ছবি বদলাতে সঠিক ফাইলটি বদলে `data/catalog.json`-এ পথ এবং D1-এ পথ হালনাগাদের জন্য নতুন migration Git-এ যোগ করুন। অনুমোদিত পরিবেশে migration চালিয়ে তারপর deploy করুন। পণ্য লুকাতে সেটি নিষ্ক্রিয় করুন।
- **কম্বো ও ডেলিভারি:** Combos-এ কম্বোর দাম ও পণ্য ঠিক করুন। Settings-এ প্রতি লাইনে ডেলিভারি এলাকা এবং পূর্ণ টাকার চার্জ দিন। চার্জ না থাকলে চেকআউটে “ডেলিভারি চার্জ ফোনে নিশ্চিত করা হবে” দেখাবে।
- **অর্ডারের অবস্থা:** “new” মানে অনুরোধ এসেছে। AZRA গ্রাহকের সঙ্গে কথা বলে নিশ্চিত না করা পর্যন্ত অর্ডার নিশ্চিত হয়েছে বলবেন না।
- **ব্যাকআপ:** D1 SQL ম্যানুয়ালি রপ্তানি করে তারিখসহ ফোল্ডারে repository-এর বাইরে রাখুন এবং কপি যাচাই করুন। `BACKUP_SETUP.md` অনুসরণ করুন; ব্যাকআপের সময় ডেটাবেস অনুরোধ সাময়িকভাবে আটকে যেতে পারে, তাই কম ব্যস্ত সময় বেছে নিন।
- **গোপনীয়তা:** অর্ডারে নাম, ফোন, ঠিকানা, এলাকা, নোট, দাম, পণ্য ও অবস্থা থাকে। চালুর আগে কতদিন অর্ডার রাখা হবে এবং কীভাবে মুছবেন তা AZRA-কে ঠিক করতে হবে।
