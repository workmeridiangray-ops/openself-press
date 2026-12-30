-- Fixes leftover writing notes in live blog posts. Leaves version unchanged so other pending update files (guarded by version) still apply.
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 13. This completes the book review and success story series: 100 reviews and 100 success stories across 50 authors.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='0e3bc391-6807-4872-981e-d8ea0b1eee42' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 13. This completes the book review and success story series: 100 reviews and 100 success stories across 50 authors.'))='
---

End of Batch 13. This completes the book review and success story series: 100 reviews and 100 success stories across 50 authors.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 12. Remaining after this batch: 8 posts. Next: Kiran Manral and Sonali Dev — the final batch.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='f04243ae-e929-4892-a081-ff29951842ae' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 12. Remaining after this batch: 8 posts. Next: Kiran Manral and Sonali Dev — the final batch.'))='
---

End of Batch 12. Remaining after this batch: 8 posts. Next: Kiran Manral and Sonali Dev — the final batch.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 11. Remaining after this batch: 24 posts. Next: Ira Trivedi, Advaita Kala, Novoneel Chakraborty, Rupa Gulab, then Kiran Manral and Sonali Dev.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='442b8d01-dd47-4467-9a0c-59a08d3b35c7' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 11. Remaining after this batch: 24 posts. Next: Ira Trivedi, Advaita Kala, Novoneel Chakraborty, Rupa Gulab, then Kiran Manral and Sonali Dev.'))='
---

End of Batch 11. Remaining after this batch: 24 posts. Next: Ira Trivedi, Advaita Kala, Novoneel Chakraborty, Rupa Gulab, then Kiran Manral and Sonali Dev.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 10. Remaining after this batch: 40 posts. Next: Twinkle Khanna, Ashwin Sanghi, Amish Tripathi, Devapriya Roy.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='b7951c44-29de-4d0e-82aa-eb9e781c0c52' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 10. Remaining after this batch: 40 posts. Next: Twinkle Khanna, Ashwin Sanghi, Amish Tripathi, Devapriya Roy.'))='
---

End of Batch 10. Remaining after this batch: 40 posts. Next: Twinkle Khanna, Ashwin Sanghi, Amish Tripathi, Devapriya Roy.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 9. Remaining after this batch: 56 posts. Next: Vikram Seth, Bhavik Sarkhedi, Sudha Nair, Anuja Chauhan.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='77ea7af9-dcaf-494f-b8fd-3c7ed5622922' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 9. Remaining after this batch: 56 posts. Next: Vikram Seth, Bhavik Sarkhedi, Sudha Nair, Anuja Chauhan.'))='
---

End of Batch 9. Remaining after this batch: 56 posts. Next: Vikram Seth, Bhavik Sarkhedi, Sudha Nair, Anuja Chauhan.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 8. Remaining after this batch: 72 posts. Next: Durjoy Datta, Preeti Shenoy, Nikita Singh, Sudeep Nagarkar.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='11597742-875c-466d-a80b-b4b60160ea6d' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 8. Remaining after this batch: 72 posts. Next: Durjoy Datta, Preeti Shenoy, Nikita Singh, Sudeep Nagarkar.'))='
---

End of Batch 8. Remaining after this batch: 72 posts. Next: Durjoy Datta, Preeti Shenoy, Nikita Singh, Sudeep Nagarkar.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 7. Remaining after this batch: 88 posts. Next: Meghan Quinn, Jane Austen, Chetan Bhagat, Ravinder Singh.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='47a295d3-2efa-4c58-b5e0-e32cef167407' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 7. Remaining after this batch: 88 posts. Next: Meghan Quinn, Jane Austen, Chetan Bhagat, Ravinder Singh.'))='
---

End of Batch 7. Remaining after this batch: 88 posts. Next: Meghan Quinn, Jane Austen, Chetan Bhagat, Ravinder Singh.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 6. Remaining after this batch: 104 posts. Next: Devney Perry, Mia Sheridan, Sarah MacLean, Lauren Asher.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='f19fd717-4a68-4e4d-b1d5-3d68cb7400b0' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 6. Remaining after this batch: 104 posts. Next: Devney Perry, Mia Sheridan, Sarah MacLean, Lauren Asher.'))='
---

End of Batch 6. Remaining after this batch: 104 posts. Next: Devney Perry, Mia Sheridan, Sarah MacLean, Lauren Asher.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 5. Remaining after this batch: 120 posts. Next: Elena Armas, Ana Huang, Lucy Score, Freida McFadden.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='c33981e1-25f5-4bb9-ba8d-3751466024e4' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 5. Remaining after this batch: 120 posts. Next: Elena Armas, Ana Huang, Lucy Score, Freida McFadden.'))='
---

End of Batch 5. Remaining after this batch: 120 posts. Next: Elena Armas, Ana Huang, Lucy Score, Freida McFadden.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 4 (16 posts covering 4 authors — 64 of 200 total). Batch 5 will cover: Casey McQuiston, Tessa Bailey, Abby Jimenez, and Beth O''Leary.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='c5ad0c4d-ab3c-41af-9e01-485076dcf595' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 4 (16 posts covering 4 authors — 64 of 200 total). Batch 5 will cover: Casey McQuiston, Tessa Bailey, Abby Jimenez, and Beth O''Leary.'))='
---

End of Batch 4 (16 posts covering 4 authors — 64 of 200 total). Batch 5 will cover: Casey McQuiston, Tessa Bailey, Abby Jimenez, and Beth O''Leary.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 3 (16 posts covering 4 authors — 48 of 200 total). Batch 4 will cover: Sarah Adams, Christina Lauren, Helen Hoang, and Talia Hibbert.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='692a0674-7ebf-4f87-a8a3-aefad6473f63' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 3 (16 posts covering 4 authors — 48 of 200 total). Batch 4 will cover: Sarah Adams, Christina Lauren, Helen Hoang, and Talia Hibbert.'))='
---

End of Batch 3 (16 posts covering 4 authors — 48 of 200 total). Batch 4 will cover: Sarah Adams, Christina Lauren, Helen Hoang, and Talia Hibbert.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 2 (16 posts covering 4 authors — 32 of 200 total). Batch 3 will cover: Danielle Steel, Jojo Moyes, Taylor Jenkins Reid, and Sally Rooney.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='9589b628-75ab-4219-b933-7815d4104a09' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 2 (16 posts covering 4 authors — 32 of 200 total). Batch 3 will cover: Danielle Steel, Jojo Moyes, Taylor Jenkins Reid, and Sally Rooney.'))='
---

End of Batch 2 (16 posts covering 4 authors — 32 of 200 total). Batch 3 will cover: Danielle Steel, Jojo Moyes, Taylor Jenkins Reid, and Sally Rooney.';
UPDATE records SET data=json_set(data,'$.body',substr(json_extract(data,'$.body'),1,length(json_extract(data,'$.body'))-length('
---

End of Batch 1 (16 posts covering 4 authors). Batch 2 will cover the next 4 authors from the master list: Sarah J. Maas, Nicholas Sparks, Julia Quinn, and Nora Roberts.'))),updated='2026-12-31T05:00:00.000Z' WHERE id='5d0255ef-e7d8-4aeb-b5b4-677ffc7b7e08' AND kind='Blog' AND substr(json_extract(data,'$.body'),-length('
---

End of Batch 1 (16 posts covering 4 authors). Batch 2 will cover the next 4 authors from the master list: Sarah J. Maas, Nicholas Sparks, Julia Quinn, and Nora Roberts.'))='
---

End of Batch 1 (16 posts covering 4 authors). Batch 2 will cover the next 4 authors from the master list: Sarah J. Maas, Nicholas Sparks, Julia Quinn, and Nora Roberts.';
UPDATE records SET data=json_set(data,'$.body',replace(json_extract(data,'$.body'),'reviewed earlier in Batch 8','reviewed elsewhere on this blog')),updated='2026-12-31T05:00:00.000Z' WHERE id='264620d4-3712-473a-aa99-0c41a158aeec' AND kind='Blog' AND instr(json_extract(data,'$.body'),'reviewed earlier in Batch 8')>0;
UPDATE records SET data=json_set(data,'$.tags',(SELECT json_group_array(CASE WHEN value='End of Kindle-to-India Distribution' THEN 'Kindle-to-India Distribution' ELSE value END) FROM json_each(json_extract(records.data,'$.tags')))),updated='2026-12-31T05:00:00.000Z' WHERE kind='Blog' AND id IN ('238750ce-4e32-48e9-b4b8-1047caf9c917','80df441d-9dd6-40e6-80c2-d23efaf73435','64bfde9b-9c7f-469e-acf6-15894a9d592a','3477779e-0e9c-4f8e-b75b-db2f30310926','b82bf5de-f410-4fc5-996c-fae51ab31715','d164bbbf-c0e6-47ad-b15e-c97f38c3cf6e','02b46a7c-7910-4384-bb39-a26b88c4ec6e','44ffe337-2ad6-4677-8140-c39101b1fef1','ea2747b8-5128-4a94-bb9d-1dc7ecff6307','553554ea-ab65-4508-8c9d-3e7353c811b0') AND EXISTS (SELECT 1 FROM json_each(json_extract(records.data,'$.tags')) WHERE value='End of Kindle-to-India Distribution');
UPDATE records SET data=json_set(data,'$.tags',(SELECT json_group_array(CASE WHEN value='End of Pricing Batch + Start of Zero-Cos' THEN 'Pricing & Package Comparisons' ELSE value END) FROM json_each(json_extract(records.data,'$.tags')))),updated='2026-12-31T05:00:00.000Z' WHERE kind='Blog' AND id IN ('b3d461da-9937-43ea-bf18-89e64eb980b8','f318a66a-3c67-44cb-b53b-fac1ca3dc824','191c7ab7-8af2-4e2c-8663-30aacf61c14d','d9ed00aa-7f02-4275-8ffb-2a8f2188d9d3','cad815ff-0b5e-4a18-b386-9a53c65e7d34','bf9ac67c-c87f-406c-9177-778b0fd3e487','82ffd163-51db-446e-aa15-194d41e35055','0aeaec48-e6de-4b4a-b575-b05192988296','8cd774d5-ee1d-4d96-90ec-bbd79dcd9ac6','e124398b-aa6d-488f-b25a-8fb948a9a15f') AND EXISTS (SELECT 1 FROM json_each(json_extract(records.data,'$.tags')) WHERE value='End of Pricing Batch + Start of Zero-Cos');
UPDATE records SET data=json_set(data,'$.tags',(SELECT json_group_array(CASE WHEN value='End of UK/US Author & Publisher Outreach' THEN 'UK/US Author & Publisher Outreach' ELSE value END) FROM json_each(json_extract(records.data,'$.tags')))),updated='2026-12-31T05:00:00.000Z' WHERE kind='Blog' AND id IN ('82a96224-d1bd-47cf-b1a0-7ac802b9465e','c5e6c8ef-9728-4a83-a236-16ace5ed0734','c876e90f-9170-4d5c-86fa-2359b78a6485','33950752-a81f-45fa-ab0a-3aa645fb1a0f','7c5ad174-ea83-4c3b-92d7-cf10d8e966f3','d3dc73e4-4e98-4a34-a788-e51745fef1c7','50620b8c-986d-4f40-9eee-5e42703c6595','fd3f1a6c-361a-432a-b8d6-38e543305188','fe4281b4-6d8f-4c55-aac6-e1bf4c2a8316','86e44dfb-048d-43d4-bf54-b5710ef4e9bd') AND EXISTS (SELECT 1 FROM json_each(json_extract(records.data,'$.tags')) WHERE value='End of UK/US Author & Publisher Outreach');
UPDATE records SET data=json_set(data,'$.tags',(SELECT json_group_array(CASE WHEN value='End of Zero-Cost Value Proposition' THEN 'Zero-Cost Value Proposition' ELSE value END) FROM json_each(json_extract(records.data,'$.tags')))),updated='2026-12-31T05:00:00.000Z' WHERE kind='Blog' AND id IN ('ea077450-d381-4f11-a57e-11af3e8823f5','213c463b-5c6a-46af-af38-c30dc8a630df','57603386-3ed6-453c-b3eb-3c65363d2177','d2062bdc-4dda-494b-9017-a215c0f75f8a','01b7cc47-b21a-4e3f-af66-14780a96a797','6a65c5ed-5509-4ddb-9204-4837ef7e0739','cf58f089-f870-4454-bc41-83c7cab35dee','cdc09173-b58f-442f-bb2b-ea4c72179501','b6a1f436-52e2-45db-bfb6-91efea45bf8c','7804a062-dd08-4323-b5b4-9142dcb4dd72') AND EXISTS (SELECT 1 FROM json_each(json_extract(records.data,'$.tags')) WHERE value='End of Zero-Cost Value Proposition');
UPDATE records SET data=json_set(data,'$.tags',(SELECT json_group_array(CASE WHEN value='Pricing & Package Comparisons, continued' THEN 'Pricing & Package Comparisons' ELSE value END) FROM json_each(json_extract(records.data,'$.tags')))),updated='2026-12-31T05:00:00.000Z' WHERE kind='Blog' AND id IN ('6158aaed-1b9e-42bc-aa8f-ad9beb37889d','c6e13b72-6f9b-446b-bb0f-311a0948b4da','b3c0e315-5845-4639-88fd-eadeac02e3e3','8daa5b59-7a62-420c-adcf-752598b25eca','57584fd6-a58d-4836-a4d2-800c1623dc1b','33f3230a-a01d-4af9-9855-f847c74ae8b3','990d3c36-d7eb-4f51-875a-86990d0e7632','72ca6005-f875-4326-bff3-61f862eebc38','2947dc3a-12a1-458a-b9f2-74d59ca03f12','e41eeee0-544e-4947-b1d8-ce5516c526cf') AND EXISTS (SELECT 1 FROM json_each(json_extract(records.data,'$.tags')) WHERE value='Pricing & Package Comparisons, continued');
