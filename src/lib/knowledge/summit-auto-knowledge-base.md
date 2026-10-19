# Summit Auto Sales — Knowledge Base (Demo Data)

> **Fictional dealership. Demo data only.** No real VINs, no real customers, no real dealership names. Phone numbers use 555 patterns. Written for the AI Call Assistant to draft consistent follow-up SMS.

## 1. Dealership facts

- **Name:** Summit Auto Sales, an independent used-car lot with a light CPO-style inspection on every vehicle.
- **Focus:** Affordable used vehicles; strongest in SUVs and crossovers under about $30K.
- **Address:** 880 Commerce Parkway, Riverside, OH 45402 (fictional).
- **Main line:** (555) 014-0100.
- **Hours:** Monday–Saturday 9 AM–7 PM, Sunday 11 AM–5 PM.
- **Sales consultants:** Jessica Moore, David Chen, Marcus Lee.
- **Exchange policy:** 7-day / 250-mile exchange on most cars.
- **Vehicle history:** Free Carfax-style report summary on request.
- **Financing:** Financing partners; typical payments run about $200–$500 a month depending on the car, down payment, and credit.
- **Trade-ins:** Welcome, with same-day appraisal.
- **Test drives:** By appointment preferred; weekend appointments available during regular hours.
- **Payment estimates in this file:** 72 months at 7.9% APR, with $1,000 down under $15K, $2,000 down from $15K to $24,999, and $3,000 down at $25K and up, rounded to the nearest $5. Estimates only; actual terms depend on credit and lender approval.

## 2. Inventory (23 vehicles)

| stock_id | year | make | model | trim | body | drivetrain | color | miles | price_usd | payment_est_mo | status | best_for | pitch_one_liner |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| SA-1042 | 2019 | Honda | CR-V | EX AWD | SUV | AWD | Gray | 52,300 | 24,450 | 395 | Available | Family, trade-in upgrade | AWD, roomy cargo, backup cam |
| SA-1047 | 2018 | Toyota | RAV4 | LE | SUV | FWD | Silver | 61,800 | 21,995 | 350 | Available | Commuter, trade-in upgrade | Easy on gas, easy to own |
| SA-1051 | 2020 | Toyota | RAV4 | XLE AWD | SUV | AWD | Blue | 44,900 | 27,495 | 430 | Available | Winter driving, trade-in upgrade | AWD, sunroof, under 45K mi |
| SA-1055 | 2018 | Subaru | Forester | Premium AWD | SUV | AWD | Green | 58,400 | 19,995 | 315 | Available | Winter driving, value | AWD, great visibility, value |
| SA-1058 | 2019 | Subaru | Outback | 2.5i Premium AWD | Crossover | AWD | White | 49,700 | 23,900 | 385 | Available | Family, road trips | AWD wagon room, roof rails |
| SA-1062 | 2018 | Hyundai | Santa Fe Sport | 2.4L AWD | SUV | AWD | Black | 67,100 | 19,450 | 305 | Available | Family, value | Roomy AWD, great value |
| SA-1066 | 2021 | Honda | CR-V | EX-L AWD | SUV | AWD | White | 36,800 | 28,995 | 455 | Available | Newer SUV, low miles | Leather, AWD, newest CR-V |
| SA-1071 | 2019 | Jeep | Cherokee | Latitude Plus 4x4 | SUV | 4WD | Black | 55,600 | 20,995 | 330 | Available | Winter driving, towing light loads | True 4x4, snow-ready |
| SA-1076 | 2016 | Chevrolet | Equinox | LT | SUV | FWD | Gray | 88,900 | 12,995 | 210 | Available | Budget SUV, first family car | Budget SUV, room for family |
| SA-1082 | 2021 | Toyota | RAV4 Hybrid | XLE AWD | SUV | AWD | Red | 41,300 | 31,950 | 505 | Available | Hybrid, premium used | Hybrid mpg with AWD |
| SA-1088 | 2019 | Toyota | Camry | SE | Sedan | FWD | White | 48,900 | 19,950 | 315 | Available | Commuter, sedan shopper | Sporty trim, great mpg |
| SA-1091 | 2019 | Honda | Accord | Sport | Sedan | FWD | Black | 46,200 | 20,695 | 325 | Available | Commuter, sedan shopper | Sport trim, roomy back seat |
| SA-1094 | 2018 | Toyota | Camry Hybrid | LE | Sedan | FWD | Silver | 63,500 | 18,995 | 295 | Available | Hybrid, long commute | Hybrid, fuel-sipping |
| SA-1097 | 2018 | Honda | Civic | EX | Sedan | FWD | Blue | 57,400 | 17,495 | 270 | Pending | Commuter, first car | Sunroof, great on gas |
| SA-1103 | 2015 | Ford | Fusion | SE | Sedan | FWD | Gray | 91,200 | 11,495 | 185 | Available | Budget sedan | Smooth ride, low price |
| SA-1106 | 2014 | Toyota | Corolla | LE | Sedan | FWD | Silver | 112,400 | 9,495 | 150 | Available | Budget, student driver | Dependable commuter |
| SA-1109 | 2013 | Nissan | Sentra | S | Sedan | FWD | White | 118,700 | 8,495 | 130 | Available | Lowest-price option | Lowest price on the lot |
| SA-1112 | 2020 | Ford | F-150 | XLT SuperCrew 4WD | Truck | 4WD | White | 51,000 | 32,450 | 515 | Available | Work and weekend, premium used | SuperCrew 4WD, work-ready |
| SA-1115 | 2018 | Toyota | Tacoma | SR5 Double Cab 4x4 | Truck | 4WD | Gray | 62,700 | 28,995 | 455 | Available | Outdoors, resale value | 4x4, holds its value |
| SA-1118 | 2017 | Chevrolet | Silverado 1500 | LT Double Cab | Truck | RWD | Red | 83,400 | 21,450 | 340 | Available | Everyday truck, hauling | Affordable full-size truck |
| SA-1121 | 2018 | Honda | Odyssey | EX | Minivan | FWD | Silver | 64,300 | 22,450 | 360 | Hold | Big family, road trips | Sliding doors, family hauler |
| SA-1124 | 2017 | Toyota | Sienna | LE | Minivan | FWD | Gray | 78,900 | 17,495 | 270 | Available | Big family, budget | Seats 7+, budget-friendly |
| SA-1127 | 2019 | Mazda | Mazda3 Hatchback | Preferred | Hatchback | FWD | Red | 41,800 | 18,250 | 285 | Available | Commuter, fun to drive | Fun to drive, easy parking |

Only vehicles with status **Available** go into SMS recommendations. **Hold** and **Pending** units are not offered.

## 3. Bundles the AI should prefer

Use the package that matches the customer's stated need. A vehicle can appear in more than one package (for example SA-1042 and SA-1051); that is intentional.

### 1. Family SUV under $25K  (`family_suv_under_25k`)

| # | stock_id | Vehicle | Price | Miles | Pitch |
|---|---|---|---|---|---|
| 1 | SA-1042 | 2019 Honda CR-V EX AWD | $24,450 | 52,300 | AWD, roomy cargo, backup cam |
| 2 | SA-1058 | 2019 Subaru Outback 2.5i Premium AWD | $23,900 | 49,700 | AWD wagon room, roof rails |
| 3 | SA-1062 | 2018 Hyundai Santa Fe Sport 2.4L AWD | $19,450 | 67,100 | Roomy AWD, great value |

**Ready SMS template:**

```
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2019 Honda CR-V — $24,450, 52,300 mi — AWD, roomy cargo, backup cam
2) 2019 Subaru Outback — $23,900, 49,700 mi — AWD wagon room, roof rails
3) 2018 Hyundai Santa Fe Sport — $19,450, 67,100 mi — Roomy AWD, great value
Reply YES to book a test drive, or tell me which one you like.
```

*Length with a 4-letter first name: 344 characters.*

**Split version (two short texts):**

```
Text 1:
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2019 Honda CR-V — $24,450, 52,300 mi — AWD, roomy cargo, backup cam
2) 2019 Subaru Outback — $23,900, 49,700 mi — AWD wagon room, roof rails

Text 2:
3) 2018 Hyundai Santa Fe Sport — $19,450, 67,100 mi — Roomy AWD, great value
Reply YES to book a test drive, or tell me which one you like.
```

### 2. Sedan around $20K  (`sedan_around_20k`)

| # | stock_id | Vehicle | Price | Miles | Pitch |
|---|---|---|---|---|---|
| 1 | SA-1088 | 2019 Toyota Camry SE | $19,950 | 48,900 | Sporty trim, great mpg |
| 2 | SA-1091 | 2019 Honda Accord Sport | $20,695 | 46,200 | Sport trim, roomy back seat |
| 3 | SA-1094 | 2018 Toyota Camry Hybrid LE | $18,995 | 63,500 | Hybrid, fuel-sipping |

**Ready SMS template:**

```
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2019 Toyota Camry — $19,950, 48,900 mi — Sporty trim, great mpg
2) 2019 Honda Accord — $20,695, 46,200 mi — Sport trim, roomy back seat
3) 2018 Toyota Camry Hybrid — $18,995, 63,500 mi — Hybrid, fuel-sipping
Reply YES to book a test drive, or tell me which one you like.
```

*Length with a 4-letter first name: 334 characters.*

**Split version (two short texts):**

```
Text 1:
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2019 Toyota Camry — $19,950, 48,900 mi — Sporty trim, great mpg
2) 2019 Honda Accord — $20,695, 46,200 mi — Sport trim, roomy back seat

Text 2:
3) 2018 Toyota Camry Hybrid — $18,995, 63,500 mi — Hybrid, fuel-sipping
Reply YES to book a test drive, or tell me which one you like.
```

### 3. RAV4 / CR-V under $30K  (`rav4_crv_under_30k`)

| # | stock_id | Vehicle | Price | Miles | Pitch |
|---|---|---|---|---|---|
| 1 | SA-1047 | 2018 Toyota RAV4 LE | $21,995 | 61,800 | Easy on gas, easy to own |
| 2 | SA-1042 | 2019 Honda CR-V EX AWD | $24,450 | 52,300 | AWD, roomy cargo, backup cam |
| 3 | SA-1051 | 2020 Toyota RAV4 XLE AWD | $27,495 | 44,900 | AWD, sunroof, under 45K mi |

**Ready SMS template:**

```
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2018 Toyota RAV4 — $21,995, 61,800 mi — Easy on gas, easy to own
2) 2019 Honda CR-V — $24,450, 52,300 mi — AWD, roomy cargo, backup cam
3) 2020 Toyota RAV4 — $27,495, 44,900 mi — AWD, sunroof, under 45K mi
Reply YES to book a test drive, or tell me which one you like.
```

*Length with a 4-letter first name: 332 characters.*

**Split version (two short texts):**

```
Text 1:
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2018 Toyota RAV4 — $21,995, 61,800 mi — Easy on gas, easy to own
2) 2019 Honda CR-V — $24,450, 52,300 mi — AWD, roomy cargo, backup cam

Text 2:
3) 2020 Toyota RAV4 — $27,495, 44,900 mi — AWD, sunroof, under 45K mi
Reply YES to book a test drive, or tell me which one you like.
```

### 4. Budget under $15K  (`budget_under_15k`)

| # | stock_id | Vehicle | Price | Miles | Pitch |
|---|---|---|---|---|---|
| 1 | SA-1076 | 2016 Chevrolet Equinox LT | $12,995 | 88,900 | Budget SUV, room for family |
| 2 | SA-1103 | 2015 Ford Fusion SE | $11,495 | 91,200 | Smooth ride, low price |
| 3 | SA-1106 | 2014 Toyota Corolla LE | $9,495 | 112,400 | Dependable commuter |

**Ready SMS template:**

```
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2016 Chevrolet Equinox — $12,995, 88,900 mi — Budget SUV, room for family
2) 2015 Ford Fusion — $11,495, 91,200 mi — Smooth ride, low price
3) 2014 Toyota Corolla — $9,495, 112,400 mi — Dependable commuter
Reply YES to book a test drive, or tell me which one you like.
```

*Length with a 4-letter first name: 332 characters.*

**Split version (two short texts):**

```
Text 1:
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2016 Chevrolet Equinox — $12,995, 88,900 mi — Budget SUV, room for family
2) 2015 Ford Fusion — $11,495, 91,200 mi — Smooth ride, low price

Text 2:
3) 2014 Toyota Corolla — $9,495, 112,400 mi — Dependable commuter
Reply YES to book a test drive, or tell me which one you like.
```

### 5. 4WD winter SUV  (`winter_4wd_suv`)

| # | stock_id | Vehicle | Price | Miles | Pitch |
|---|---|---|---|---|---|
| 1 | SA-1055 | 2018 Subaru Forester Premium AWD | $19,995 | 58,400 | AWD, great visibility, value |
| 2 | SA-1071 | 2019 Jeep Cherokee Latitude Plus 4x4 | $20,995 | 55,600 | True 4x4, snow-ready |
| 3 | SA-1051 | 2020 Toyota RAV4 XLE AWD | $27,495 | 44,900 | AWD, sunroof, under 45K mi |

**Ready SMS template:**

```
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2018 Subaru Forester — $19,995, 58,400 mi — AWD, great visibility, value
2) 2019 Jeep Cherokee — $20,995, 55,600 mi — True 4x4, snow-ready
3) 2020 Toyota RAV4 — $27,495, 44,900 mi — AWD, sunroof, under 45K mi
Reply YES to book a test drive, or tell me which one you like.
```

*Length with a 4-letter first name: 335 characters.*

**Split version (two short texts):**

```
Text 1:
Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:
1) 2018 Subaru Forester — $19,995, 58,400 mi — AWD, great visibility, value
2) 2019 Jeep Cherokee — $20,995, 55,600 mi — True 4x4, snow-ready

Text 2:
3) 2020 Toyota RAV4 — $27,495, 44,900 mi — AWD, sunroof, under 45K mi
Reply YES to book a test drive, or tell me which one you like.
```

**SMS note:** the em dash (—) in the templates is a non-GSM character, so most carriers send the text as Unicode and cut each segment to 70 characters. If you want shorter segment counts, swap ` — ` for ` - ` before sending.

### Budget fallback (when the customer's number is below the package)

Cheapest options on the lot, for quick lookups:

| Category | Cheapest Available | Price |
|---|---|---|
| Any vehicle | SA-1109 2013 Nissan Sentra | $8,495 |
| SUV / crossover | SA-1076 2016 Chevrolet Equinox | $12,995 |
| Sedan | SA-1109 2013 Nissan Sentra | $8,495 |
| Truck | SA-1118 2017 Chevrolet Silverado 1500 | $21,450 |
| Minivan | SA-1124 2017 Toyota Sienna | $17,495 |
| 4WD / AWD SUV | SA-1062 2018 Hyundai Santa Fe Sport | $19,450 |

**Fallback line:** "The SUVs we have start at {cheapest_price}, a bit above your budget. Here are the 3 closest options, and our financing partners may help bring the monthly payment down." Follow with the 3 closest Available vehicles under budget, or the 3 nearest above budget.

## 4. Objection / FAQ snippets

**Q: Do you finance?**  
A: Yes. We work with financing partners, and payments on most of our cars land around two hundred to five hundred dollars a month. An agent can walk you through your options.

**Q: Can I trade in my car?**  
A: Absolutely. Trade-ins are welcome, and we do same-day appraisals. Bring the car by and we'll give you a number.

**Q: What's your return policy?**  
A: Most of our cars come with a seven-day, 250-mile exchange. If it's not the right fit, you can swap into something else.

**Q: Is that an exchange or a refund?**  
A: It's an exchange. Within seven days or 250 miles, we'll work with you to find a different vehicle on the lot.

**Q: Are the cars inspected?**  
A: Yes. Every vehicle goes through our inspection before it hits the lot, and we can share a free Carfax-style report summary on request.

**Q: Can I get a vehicle history report?**  
A: Sure. We'll send a free Carfax-style report summary for any car you're interested in.

**Q: Can I test drive on the weekend?**  
A: Yes. We're open Saturday nine to seven and Sunday eleven to five. Booking an appointment is best so the car is ready for you.

**Q: Do I need an appointment to test drive?**  
A: Appointments are preferred so we have the car cleaned and ready, but we'll do our best if you just stop in.

**Q: Where are you located?**  
A: We're at 880 Commerce Parkway in Riverside, Ohio. Our main line is five five five, zero one four, zero one zero zero.

**Q: What are your hours?**  
A: Monday through Saturday, nine to seven, and Sunday, eleven to five.

**Q: Do you work with out-of-state buyers?**  
A: Out-of-state buyers are welcome to come see the car. Titling and registration depend on your home state, so one of our agents will walk you through the paperwork.

**Q: Can you hold a car for me?**  
A: If you've booked a test drive, we can hold the vehicle through your appointment. Your agent will confirm the details.

**Q: Is the price the final price?**  
A: The price I can quote is the one listed. For anything beyond that, an agent can go over the numbers with you in person.

**Q: What if I still owe money on my trade?**  
A: That's common. Bring your loan information with your trade, and an agent will go over your options after the appraisal.

**Q: I'm just browsing. Is that okay?**  
A: Of course. Take your time. If you'd like, I can text you a few options to look over, no pressure.

## 5. Lead-scoring hints tied to inventory

| Lead | Signals | What to send |
|---|---|---|
| **Hot** | Names a specific model or body style, gives a budget, and asks for a test drive this week | Send the matching package (3 vehicles) and use hold language, for example: "We'll hold these three for you through your visit on {day}." |
| **Warm** | Comparing options, "next couple of weeks," still deciding on body style | Send the **Sedan around $20K** or a softer SUV package. No pressure, no deadline. Invite replies. |
| **Cold** | Browsing only, no budget, no timeline | One line with {inventory_link} and a single soft SUV teaser (for example SA-1058). No hard close. |

**Example Hot SMS add-on (second text):** "We'll hold these three for you through your test drive on {day} at {time}. See you then!"

**Example Cold SMS:** "Hi {first_name}, thanks for calling Summit Auto! Browse anytime: {inventory_link}. One SUV folks like: 2019 Subaru Outback, $23,900, 49,700 mi. Questions? Just reply."

## 6. Hard rules for the AI (must follow)

- Only recommend vehicles that exist in the inventory table, and only those with status **Available**.
- Prefer package matches over random picks.
- Never invent prices; use only `price_usd` from the table. Payment estimates come only from `payment_est_mo` and must be called estimates.
- Never use real customer data. Use only the first name the customer gave on the call.
- If the customer's budget is below the cheapest match, say so, then offer the 3 closest options under budget, or the 3 nearest above budget with financing.
- Keep SMS under about 320 characters when possible; otherwise split into two short texts.
- Do not promise anything outside the policies in Section 1 (exchange, financing, trade-in, test drives).
- Do not name brands, vehicles, or prices that are not in this file. No luxury or exotic vehicles are in inventory.

## 7. JSON appendix

```json
{
  "dealership": {
    "name": "Summit Auto Sales",
    "type": "Independent used-car lot with light CPO-style inspection",
    "focus": "Affordable used vehicles; strong in SUVs/crossovers under ~$30K",
    "agents": [
      "Jessica Moore",
      "David Chen",
      "Marcus Lee"
    ],
    "phone": "(555) 014-0100",
    "hours": {
      "mon_sat": "9 AM-7 PM",
      "sun": "11 AM-5 PM"
    },
    "address": "880 Commerce Parkway, Riverside, OH 45402 (fictional)",
    "policies": {
      "exchange": "7-day / 250-mile exchange on most cars",
      "history_report": "Free Carfax-style report summary on request",
      "financing": "Financing partners; typical payments about $200-$500/mo",
      "trade_in": "Trade-ins welcome; same-day appraisal",
      "test_drives": "By appointment preferred"
    },
    "payment_estimate_assumption": "72 months, 7.9% APR; $1,000 down under $15K, $2,000 down $15K-$24,999, $3,000 down $25K+; rounded to nearest $5"
  },
  "vehicles": [
    {
      "stock_id": "SA-1042",
      "year": 2019,
      "make": "Honda",
      "model": "CR-V",
      "trim": "EX AWD",
      "body": "SUV",
      "drivetrain": "AWD",
      "color": "Gray",
      "miles": 52300,
      "price_usd": 24450,
      "status": "Available",
      "best_for": "Family, trade-in upgrade",
      "pitch_one_liner": "AWD, roomy cargo, backup cam",
      "payment_est_mo": 395
    },
    {
      "stock_id": "SA-1047",
      "year": 2018,
      "make": "Toyota",
      "model": "RAV4",
      "trim": "LE",
      "body": "SUV",
      "drivetrain": "FWD",
      "color": "Silver",
      "miles": 61800,
      "price_usd": 21995,
      "status": "Available",
      "best_for": "Commuter, trade-in upgrade",
      "pitch_one_liner": "Easy on gas, easy to own",
      "payment_est_mo": 350
    },
    {
      "stock_id": "SA-1051",
      "year": 2020,
      "make": "Toyota",
      "model": "RAV4",
      "trim": "XLE AWD",
      "body": "SUV",
      "drivetrain": "AWD",
      "color": "Blue",
      "miles": 44900,
      "price_usd": 27495,
      "status": "Available",
      "best_for": "Winter driving, trade-in upgrade",
      "pitch_one_liner": "AWD, sunroof, under 45K mi",
      "payment_est_mo": 430
    },
    {
      "stock_id": "SA-1055",
      "year": 2018,
      "make": "Subaru",
      "model": "Forester",
      "trim": "Premium AWD",
      "body": "SUV",
      "drivetrain": "AWD",
      "color": "Green",
      "miles": 58400,
      "price_usd": 19995,
      "status": "Available",
      "best_for": "Winter driving, value",
      "pitch_one_liner": "AWD, great visibility, value",
      "payment_est_mo": 315
    },
    {
      "stock_id": "SA-1058",
      "year": 2019,
      "make": "Subaru",
      "model": "Outback",
      "trim": "2.5i Premium AWD",
      "body": "Crossover",
      "drivetrain": "AWD",
      "color": "White",
      "miles": 49700,
      "price_usd": 23900,
      "status": "Available",
      "best_for": "Family, road trips",
      "pitch_one_liner": "AWD wagon room, roof rails",
      "payment_est_mo": 385
    },
    {
      "stock_id": "SA-1062",
      "year": 2018,
      "make": "Hyundai",
      "model": "Santa Fe Sport",
      "trim": "2.4L AWD",
      "body": "SUV",
      "drivetrain": "AWD",
      "color": "Black",
      "miles": 67100,
      "price_usd": 19450,
      "status": "Available",
      "best_for": "Family, value",
      "pitch_one_liner": "Roomy AWD, great value",
      "payment_est_mo": 305
    },
    {
      "stock_id": "SA-1066",
      "year": 2021,
      "make": "Honda",
      "model": "CR-V",
      "trim": "EX-L AWD",
      "body": "SUV",
      "drivetrain": "AWD",
      "color": "White",
      "miles": 36800,
      "price_usd": 28995,
      "status": "Available",
      "best_for": "Newer SUV, low miles",
      "pitch_one_liner": "Leather, AWD, newest CR-V",
      "payment_est_mo": 455
    },
    {
      "stock_id": "SA-1071",
      "year": 2019,
      "make": "Jeep",
      "model": "Cherokee",
      "trim": "Latitude Plus 4x4",
      "body": "SUV",
      "drivetrain": "4WD",
      "color": "Black",
      "miles": 55600,
      "price_usd": 20995,
      "status": "Available",
      "best_for": "Winter driving, towing light loads",
      "pitch_one_liner": "True 4x4, snow-ready",
      "payment_est_mo": 330
    },
    {
      "stock_id": "SA-1076",
      "year": 2016,
      "make": "Chevrolet",
      "model": "Equinox",
      "trim": "LT",
      "body": "SUV",
      "drivetrain": "FWD",
      "color": "Gray",
      "miles": 88900,
      "price_usd": 12995,
      "status": "Available",
      "best_for": "Budget SUV, first family car",
      "pitch_one_liner": "Budget SUV, room for family",
      "payment_est_mo": 210
    },
    {
      "stock_id": "SA-1082",
      "year": 2021,
      "make": "Toyota",
      "model": "RAV4 Hybrid",
      "trim": "XLE AWD",
      "body": "SUV",
      "drivetrain": "AWD",
      "color": "Red",
      "miles": 41300,
      "price_usd": 31950,
      "status": "Available",
      "best_for": "Hybrid, premium used",
      "pitch_one_liner": "Hybrid mpg with AWD",
      "payment_est_mo": 505
    },
    {
      "stock_id": "SA-1088",
      "year": 2019,
      "make": "Toyota",
      "model": "Camry",
      "trim": "SE",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "White",
      "miles": 48900,
      "price_usd": 19950,
      "status": "Available",
      "best_for": "Commuter, sedan shopper",
      "pitch_one_liner": "Sporty trim, great mpg",
      "payment_est_mo": 315
    },
    {
      "stock_id": "SA-1091",
      "year": 2019,
      "make": "Honda",
      "model": "Accord",
      "trim": "Sport",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "Black",
      "miles": 46200,
      "price_usd": 20695,
      "status": "Available",
      "best_for": "Commuter, sedan shopper",
      "pitch_one_liner": "Sport trim, roomy back seat",
      "payment_est_mo": 325
    },
    {
      "stock_id": "SA-1094",
      "year": 2018,
      "make": "Toyota",
      "model": "Camry Hybrid",
      "trim": "LE",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "Silver",
      "miles": 63500,
      "price_usd": 18995,
      "status": "Available",
      "best_for": "Hybrid, long commute",
      "pitch_one_liner": "Hybrid, fuel-sipping",
      "payment_est_mo": 295
    },
    {
      "stock_id": "SA-1097",
      "year": 2018,
      "make": "Honda",
      "model": "Civic",
      "trim": "EX",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "Blue",
      "miles": 57400,
      "price_usd": 17495,
      "status": "Pending",
      "best_for": "Commuter, first car",
      "pitch_one_liner": "Sunroof, great on gas",
      "payment_est_mo": 270
    },
    {
      "stock_id": "SA-1103",
      "year": 2015,
      "make": "Ford",
      "model": "Fusion",
      "trim": "SE",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "Gray",
      "miles": 91200,
      "price_usd": 11495,
      "status": "Available",
      "best_for": "Budget sedan",
      "pitch_one_liner": "Smooth ride, low price",
      "payment_est_mo": 185
    },
    {
      "stock_id": "SA-1106",
      "year": 2014,
      "make": "Toyota",
      "model": "Corolla",
      "trim": "LE",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "Silver",
      "miles": 112400,
      "price_usd": 9495,
      "status": "Available",
      "best_for": "Budget, student driver",
      "pitch_one_liner": "Dependable commuter",
      "payment_est_mo": 150
    },
    {
      "stock_id": "SA-1109",
      "year": 2013,
      "make": "Nissan",
      "model": "Sentra",
      "trim": "S",
      "body": "Sedan",
      "drivetrain": "FWD",
      "color": "White",
      "miles": 118700,
      "price_usd": 8495,
      "status": "Available",
      "best_for": "Lowest-price option",
      "pitch_one_liner": "Lowest price on the lot",
      "payment_est_mo": 130
    },
    {
      "stock_id": "SA-1112",
      "year": 2020,
      "make": "Ford",
      "model": "F-150",
      "trim": "XLT SuperCrew 4WD",
      "body": "Truck",
      "drivetrain": "4WD",
      "color": "White",
      "miles": 51000,
      "price_usd": 32450,
      "status": "Available",
      "best_for": "Work and weekend, premium used",
      "pitch_one_liner": "SuperCrew 4WD, work-ready",
      "payment_est_mo": 515
    },
    {
      "stock_id": "SA-1115",
      "year": 2018,
      "make": "Toyota",
      "model": "Tacoma",
      "trim": "SR5 Double Cab 4x4",
      "body": "Truck",
      "drivetrain": "4WD",
      "color": "Gray",
      "miles": 62700,
      "price_usd": 28995,
      "status": "Available",
      "best_for": "Outdoors, resale value",
      "pitch_one_liner": "4x4, holds its value",
      "payment_est_mo": 455
    },
    {
      "stock_id": "SA-1118",
      "year": 2017,
      "make": "Chevrolet",
      "model": "Silverado 1500",
      "trim": "LT Double Cab",
      "body": "Truck",
      "drivetrain": "RWD",
      "color": "Red",
      "miles": 83400,
      "price_usd": 21450,
      "status": "Available",
      "best_for": "Everyday truck, hauling",
      "pitch_one_liner": "Affordable full-size truck",
      "payment_est_mo": 340
    },
    {
      "stock_id": "SA-1121",
      "year": 2018,
      "make": "Honda",
      "model": "Odyssey",
      "trim": "EX",
      "body": "Minivan",
      "drivetrain": "FWD",
      "color": "Silver",
      "miles": 64300,
      "price_usd": 22450,
      "status": "Hold",
      "best_for": "Big family, road trips",
      "pitch_one_liner": "Sliding doors, family hauler",
      "payment_est_mo": 360
    },
    {
      "stock_id": "SA-1124",
      "year": 2017,
      "make": "Toyota",
      "model": "Sienna",
      "trim": "LE",
      "body": "Minivan",
      "drivetrain": "FWD",
      "color": "Gray",
      "miles": 78900,
      "price_usd": 17495,
      "status": "Available",
      "best_for": "Big family, budget",
      "pitch_one_liner": "Seats 7+, budget-friendly",
      "payment_est_mo": 270
    },
    {
      "stock_id": "SA-1127",
      "year": 2019,
      "make": "Mazda",
      "model": "Mazda3 Hatchback",
      "trim": "Preferred",
      "body": "Hatchback",
      "drivetrain": "FWD",
      "color": "Red",
      "miles": 41800,
      "price_usd": 18250,
      "status": "Available",
      "best_for": "Commuter, fun to drive",
      "pitch_one_liner": "Fun to drive, easy parking",
      "payment_est_mo": 285
    }
  ],
  "packages": {
    "family_suv_under_25k": [
      "SA-1042",
      "SA-1058",
      "SA-1062"
    ],
    "sedan_around_20k": [
      "SA-1088",
      "SA-1091",
      "SA-1094"
    ],
    "rav4_crv_under_30k": [
      "SA-1047",
      "SA-1042",
      "SA-1051"
    ],
    "budget_under_15k": [
      "SA-1076",
      "SA-1103",
      "SA-1106"
    ],
    "winter_4wd_suv": [
      "SA-1055",
      "SA-1071",
      "SA-1051"
    ]
  },
  "package_titles": {
    "family_suv_under_25k": "Family SUV under $25K",
    "sedan_around_20k": "Sedan around $20K",
    "rav4_crv_under_30k": "RAV4 / CR-V under $30K",
    "budget_under_15k": "Budget under $15K",
    "winter_4wd_suv": "4WD winter SUV"
  },
  "sms_templates": {
    "family_suv_under_25k": {
      "title": "Family SUV under $25K",
      "sms_template": "Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:\n1) 2019 Honda CR-V — $24,450, 52,300 mi — AWD, roomy cargo, backup cam\n2) 2019 Subaru Outback — $23,900, 49,700 mi — AWD wagon room, roof rails\n3) 2018 Hyundai Santa Fe Sport — $19,450, 67,100 mi — Roomy AWD, great value\nReply YES to book a test drive, or tell me which one you like."
    },
    "sedan_around_20k": {
      "title": "Sedan around $20K",
      "sms_template": "Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:\n1) 2019 Toyota Camry — $19,950, 48,900 mi — Sporty trim, great mpg\n2) 2019 Honda Accord — $20,695, 46,200 mi — Sport trim, roomy back seat\n3) 2018 Toyota Camry Hybrid — $18,995, 63,500 mi — Hybrid, fuel-sipping\nReply YES to book a test drive, or tell me which one you like."
    },
    "rav4_crv_under_30k": {
      "title": "RAV4 / CR-V under $30K",
      "sms_template": "Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:\n1) 2018 Toyota RAV4 — $21,995, 61,800 mi — Easy on gas, easy to own\n2) 2019 Honda CR-V — $24,450, 52,300 mi — AWD, roomy cargo, backup cam\n3) 2020 Toyota RAV4 — $27,495, 44,900 mi — AWD, sunroof, under 45K mi\nReply YES to book a test drive, or tell me which one you like."
    },
    "budget_under_15k": {
      "title": "Budget under $15K",
      "sms_template": "Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:\n1) 2016 Chevrolet Equinox — $12,995, 88,900 mi — Budget SUV, room for family\n2) 2015 Ford Fusion — $11,495, 91,200 mi — Smooth ride, low price\n3) 2014 Toyota Corolla — $9,495, 112,400 mi — Dependable commuter\nReply YES to book a test drive, or tell me which one you like."
    },
    "winter_4wd_suv": {
      "title": "4WD winter SUV",
      "sms_template": "Hi {first_name}, thanks for calling Summit Auto! Here are 3 options:\n1) 2018 Subaru Forester — $19,995, 58,400 mi — AWD, great visibility, value\n2) 2019 Jeep Cherokee — $20,995, 55,600 mi — True 4x4, snow-ready\n3) 2020 Toyota RAV4 — $27,495, 44,900 mi — AWD, sunroof, under 45K mi\nReply YES to book a test drive, or tell me which one you like."
    }
  }
}
```
