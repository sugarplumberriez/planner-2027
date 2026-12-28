# Spec: 2027 Planner Web App

## Konsep
Planner digital satu halaman (one-page navigation) terinspirasi Softhour Planner — kalem, minimalis, warna krem/pastel — tapi isi kontennya mengikuti PDF "2027 Planner" (printable planner bergaya hyperlink/tap-to-jump). Semua bisa diisi langsung di browser, data tersimpan di localStorage (tidak perlu backend/login untuk versi awal).

## Navigasi utama (sticky nav, selalu terlihat)
Start · Year · Dates · Goals · Vision · Bucket list · Habit · Highlights · Memories · Templates
Plus shortcut 12 bulan: JAN–DEC (klik bulan → lompat ke calendar bulan itu)

## Struktur halaman/section

### 1. Start here
Daftar isi dengan link ke semua section (seperti daftar di atas, masing-masing clickable).

### 2. Year at a glance
Kalender 12 bulan dalam grid kecil (mini calendar), tiap tanggal & nomor minggu bisa diklik → lompat ke halaman harian/mingguan terkait.

### 3. Important dates
12 kartu (satu per bulan) untuk catat ulang tahun, anniversary, hari libur, janji temu.

### 4. Annual goals
- 1 input "Word of the Year"
- 6 kartu area hidup: Health & body, Family & relationships, Work & study, Money, Personal growth, Fun & rest — masing-masing area free-text goals.

### 5. Vision board
Grid drag-and-drop/upload gambar + text box untuk kata-kata inspirasi (kategori: tempat, perasaan, mimpi besar, rumah, orang tercinta, kesehatan, kerja, me-time).

### 6. Bucket list
36 item checklist bernomor ("36 little adventures").

### 7. Annual habit tracker
1 habit, 365 lingkaran (grid per bulan 7 kolom) yang bisa di-klik untuk "warnai" / tandai selesai.

### 8. Yearly highlights
12 kotak (1 per bulan) — momen terbaik bulan itu.

### 9. 2027 memories
4 kolom: Favourite memories, Proudest moments, Lessons learned, Grateful for.

### 10–14. Per bulan (×12, Jan–Dec) — tiap bulan punya sub-tab:
- **Calendar**: grid Senin–Minggu dengan nomor minggu (W1, W2, dst mengikuti ISO week yang dipakai PDF), tiap tanggal clickable ke daily page; kolom "My intention" (teks singkat, PDF punya kalimat unik tiap bulan misal "begin softly", "make room for love", dst — bisa dipakai sebagai default/placeholder) + Notes box.
- **Goals**: 3 goal per bulan, masing-masing: Action steps, Deadline, Reward.
- **To-do**: 3 kolom — Must do / Should do / Could do.
- **Habits**: tabel habit checklist harian (baris = habit, kolom = tanggal 1–28/30/31 sesuai bulan, dengan huruf hari di header).
- **Budget**: 
  - Income (Source / Expected / Actual)
  - Bills (Bill / Due / Amount / Paid)
  - Savings (Account / Goal / Saved)
  - Spending by category (14 kategori tetap: Groceries, Eating out, Transport, Home, Utilities, Health, Beauty, Clothing, Fun, Gifts, Travel, Education, Pets, Other) — tiap baris Budget vs Spent, auto-total
  - Month summary (Income/Bills/Spending/Savings/Left over) — dihitung otomatis dari input di atas
  - Daily spending log (Date/Item/Amount, bisa tambah baris)

### 15. Weekly pages (53 minggu, Senin–Minggu)
Per minggu: rentang tanggal, link ke 7 halaman harian, tombol prev/next minggu + link ke "Month" dan "Year".

### 16. Daily pages (365 hari)
Per hari: 
- Header: nama hari, tanggal, "day X of 365", minggu ke-, link prev/next
- Top 3 (3 input)
- To-do (checklist bebas tambah)
- Schedule per jam: 6 AM – 10 PM (satu baris per jam)
- Water tracker (misal 8 ikon gelas klik untuk isi)
- Notes (textarea)

### 17. 31 Templates (freestanding, tidak terikat tanggal)
1. Annual budget (12 bulan x kategori, total per kategori & per bulan)
2. Savings challenge (grid 100 lingkaran, nilai per lingkaran custom)
3. Savings goals (6 goal, progress bar/isi 1–100%)
4. Debt payoff (tabel: payment/interest/balance left + starting balance & interest rate per debt)
5. Bill tracker (bill x 12 bulan checklist)
6. Subscriptions (service/cost/monthly-yearly/renewal/keep-cancel)
7. Expense log (date/item/category/paid by/amount)
8. Wish list (item/where/price/priority/bought)
9. Meal planner (7 hari x breakfast/lunch/dinner/snacks)
10. Grocery list (8 kategori: fruit, veg, protein, dairy&eggs, bakery&grains, pantry, frozen, household)
11. Recipe card (ingredients + 12 step method + rating)
12. Recipe index (daftar resep: type/time/rating/where to find)
13. Travel planner (destination/dates/budget/flights/accommodation/places/food/to book/contacts)
14. Trip itinerary (8 hari grid)
15. Packing list (8 kategori: clothes, toiletries, tech, documents, health, shoes, extras, before I leave)
16. Workout planner (7 hari x focus/exercises/time/done)
17. Workout log (date/exercise/sets/reps/weight/how it felt)
18. Steps & water (per minggu, 7 hari)
19. Mood tracker (365 hari, warna 5 kategori: great/good/okay/low/hard)
20. Sleep tracker (per bulan, 31 baris: bed/wake/hours/quality 1–5/notes)
21. Reading log (title/author/started/finished/rating)
22. Book review (title/author/rating/about/favourite parts/lines to remember/takeaway)
23. Movies & series (title/type/where/watched/rating/thoughts)
24. Gratitude journal (7 hari x 10 slot + "this week I loved" 10 slot)
25. Self-care plan (body/mind/heart + rest + stress coping + people to call)
26. Cleaning schedule (daily/weekly/monthly x kitchen/bathroom/seasonal)
27. Project planner (project/start/due/why&outcome/tasks table/notes)
28. Study planner (subject/exam date/topic/resources/study on/review on/confidence 1–5)
29. Gift planner (person/occasion/idea/budget/bought/wrapped)
30. Contacts (grid 12 kontak)
31. Dot grid notes (canvas dot grid kosong untuk gambar/tulis bebas)

## Catatan teknis
- Semua data (habit tracker, to-do, budget, dll) disimpan di `localStorage`, key per section/tanggal, supaya data tidak hilang saat refresh.
- Struktur routing: gunakan hash routing sederhana (`#/month/jan`, `#/day/2027-01-01`, dll) biar bisa di-bookmark/deep link tanpa backend.
- Styling: palet krem/pastel, font serif untuk judul + sans-serif untuk isi (lihat gaya Softhour Planner), banyak whitespace, rounded corners.
- Generate 365 daily pages & 53 weekly pages sebaiknya dari 1 template komponen + data tanggal 2027 (jangan hardcode manual tiap halaman).
