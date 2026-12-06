# Frontend data contracts

SupportTopic: id/category/title/description/icon or actionTo. SupportArticle: existing GuideArticle plus display keyword/thumbnail mapping; no new backend entity. ProcessStep: four IDs, heading/body/action/illustration. FAQ: five stable IDs/questions/answers. Filter: q up to120 chars, topic from known category IDs. SearchState: unsent input + URL-backed committed filters; LoadState discriminated loading/ready/error. Derived results are not separately stored.
