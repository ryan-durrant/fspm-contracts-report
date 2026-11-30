import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const report = JSON.parse(fs.readFileSync(path.join(root, "data/report.json"), "utf8"));
const fall = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-08-24.json"), "utf8"));
const october5 = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-10-05.json"), "utf8"));
const october12 = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-10-12.json"), "utf8"));

const approved = {
  "carriage-house": [234, 234, 0, 2],
  "carriage-townhouse": [8, 8, 0, 0],
  "avonlea-house": [14, 14, 0, 0],
  "avonlea-women": [66, 63, 1, 3],
  "haven-blue": [140, 118, 8, 14],
  "haven-179": [7, 5, 1, 1],
  "haven-175": [7, 7, 0, 2],
  "haven-163": [7, 6, 0, 0],
  "haven-149": [12, 12, 0, 1],
  "haven-white": [24, 23, 1, 3],
  "avonlea-men": [79, 73, 5, 6],
  "haven-129": [6, 4, 2, 2],
  "haven-green": [48, 47, 1, 2],
  "haven-red": [48, 43, 3, 6],
};

const spring = {
  "carriage-house": [234, 78],
  "carriage-townhouse": [8, 6],
  "avonlea-house": [14, 4],
  "avonlea-women": [66, 21],
  "haven-blue": [140, 38],
  "haven-179": [7, 3],
  "haven-175": [7, 5],
  "haven-163": [7, 0],
  "haven-149": [12, 1],
  "haven-white": [24, 9],
  "avonlea-men": [79, 21],
  "haven-129": [6, 1],
  "haven-green": [48, 12],
  "haven-red": [48, 6],
};

const lastYear = {
  "carriage-house": 232,
  "carriage-townhouse": 7,
  "avonlea-house": 14,
  "avonlea-women": 63,
  "haven-blue": 115,
  "haven-179": 6,
  "haven-175": 5,
  "haven-163": 6,
  "haven-149": 11,
  "haven-white": 19,
  "avonlea-men": 50,
  "haven-129": 4,
  "haven-green": 38,
  "haven-red": 18,
};

test("10/12 archive stays the week that was published", () => {
  assert.equal(october12.semester, "Winter 2027");
  assert.equal(october12.reportDate, "2026-10-12");
  assert.equal(october12.capacity, 700);
  let filled = 0;
  let unapproved = 0;
  let inactive = 0;
  for (const [id, [capacity, approvedCount, green, blue]] of Object.entries(approved)) {
    const row = october12.properties[id];
    assert.equal(row.capacity, capacity, id);
    assert.equal(row.filled, approvedCount, id);
    assert.equal(row.unapproved, green, id);
    assert.equal(row.inactive, blue, id);
    assert.equal(row.lastYear, lastYear[id], id);
    filled += approvedCount;
    unapproved += green;
    inactive += blue;
  }
  assert.equal(filled, 657);
  assert.equal(unapproved, 22);
  assert.equal(inactive, 42);
  assert.equal(Object.values(lastYear).reduce((sum, value) => sum + value, 0), 588);
  assert.equal(Math.round(october12.callouts.bnh * 100), 94);
  assert.equal(october12.callouts.bnh, 0.94);
  assert.equal(Math.round(october12.callouts.women * 100), 96);
  assert.equal(Math.round(october12.callouts.men * 100), 90);
  assert.equal(Math.round(october12.callouts.market * 100), 65);
  assert.equal(october12.highlights.contractsSoldThisWeek, 37);
  assert.equal(october12.highlights.marketSold, 10563);
  assert.equal(october12.highlights.marketCapacity, 16244);
  assert.equal(Math.round(october12.highlights.market * 100), 65);
  assert.equal(Math.round(october12.highlights.women * 100), 64);
  assert.equal(Math.round(october12.highlights.men * 100), 66);
  assert.equal(Math.round(october12.callouts.market * 100) === 59, false);
  const history = Object.fromEntries(october12.monthlyContracts.map((point) => [point.label, point.value]));
  assert.equal(history["8/24"], 361);
  assert.equal(history["9/28"], 516);
  assert.equal(history["10/5"], 620);
  assert.equal(history["10/12"], 657);
  const prior = october12.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(
    prior.map((point) => [point.label, point.value]),
    [
      ["9/22", 457],
      ["10/12", 588],
    ],
  );
  assert.equal(Math.round(october12.lastYear.bnh * 100), 84);
  assert.equal(october12.lastYear.market, 11089 / 16176);
  assert.equal(october12.lastYear.marketSold, 11089);
  assert.equal(october12.lastYear.marketCapacity, 16176);
  assert.equal(october12.nextSemester.semester, "Spring 2027");
  assert.equal(october12.nextSemester.capacity, 700);
  let nextFilled = 0;
  for (const [id, [capacity, count]] of Object.entries(spring)) {
    const row = october12.nextSemester.properties[id];
    assert.equal(row.capacity, capacity, id);
    assert.equal(row.filled, count, id);
    nextFilled += count;
  }
  assert.equal(nextFilled, 205);
  assert.equal(october12.nextSemester.callouts.market, null);
  assert.equal(october12.nextSemester.callouts.decimals, 0);
  assert.equal(Math.round(october12.nextSemester.callouts.bnh * 100), 29);
  assert.equal(october12.goals["shalynn-kate"].week, 11);
  assert.equal(october12.goals["kelsee-shaylee"].week, 15);
  assert.equal(october12.goals["kenzie-lauren"].week, 11);
  assert.equal(october12.goals["shalynn-kate"].month, 66);
  assert.equal(october12.goals["kelsee-shaylee"].month, 24);
  assert.equal(october12.goals["kenzie-lauren"].month, 51);
  assert.equal(october12.highlights.houses.label, "Haven 149");
  assert.equal(october12.highlights.houses.count, 6);
  assert.equal(october12.highlights.apartments.label, "There was a tie");
  assert.equal(october12.highlights.apartments.count, 11);
  assert.equal(october12.communityHousing.asOf, "2026-10-12");
  assert.deepEqual(october12.communityHousing.properties["liberty-corner"], { filled: 17, capacity: 18 });
  assert.deepEqual(october12.communityHousing.properties["lc-ii"], { filled: 7, capacity: 8 });
  assert.deepEqual(october12.communityHousing.properties["lc-house"], { filled: 3, capacity: 3 });
  assert.deepEqual(october12.communityHousing.properties["lc-duplex"], { filled: 1, capacity: 2 });
  assert.deepEqual(october12.communityHousing.properties["classic-122"], {
    filled: 1,
    capacity: 2,
    note: "Dec 1 Start",
  });
  assert.deepEqual(october12.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(october12.communityHousing.properties["haven-green-townhouse"], { filled: 0, capacity: 1 });
  assert.deepEqual(october12.communityHousing.offices["avonlea-office"], {
    name: "Avonlea Office",
    filled: 28,
    capacity: 31,
  });
  assert.deepEqual(october12.communityHousing.offices["haven-office"], {
    name: "Haven Office",
    filled: 15,
    capacity: 17,
  });
  assert.equal(
    october12.tip.intro,
    "What a week. You added 37 contracts and pushed us to 657/700 (94%). You also cut the people holding beds without completed approval from 47 to 22, more than half gone in one week. Carriage House is 100% full. That's great work, and it shows.",
  );
  assert.equal(
    october12.tip.closing,
    "We're close, so let's finish strong. Every team has the same focus this week: 43 beds are still open, 22 people are holding a bed without completed approval, and 42 leads are inactive. Haven Blue has the most to go, with 22 open beds, 8 unsigned and 14 inactive leads. Henry Ford said, \"Whether you think you can or you think you can't, you're right.\" I think we can. Work those lists, get every contract signed and get the payment in.",
  );
  assert.equal(october12.tip.link, "");
  assert.equal(JSON.stringify(october12).includes("notes"), false);
  assert.equal(october12.warnings.length, 0);
});

const approved1019 = {
  "carriage-house": [234, 234, 0, 6, 232],
  "carriage-townhouse": [8, 8, 0, 0, 7],
  "avonlea-house": [14, 14, 0, 0, 14],
  "avonlea-women": [66, 65, 0, 7, 66],
  "haven-blue": [140, 122, 8, 9, 119],
  "haven-179": [7, 5, 1, 1, 6],
  "haven-175": [7, 7, 0, 1, 6],
  "haven-163": [7, 6, 1, 2, 6],
  "haven-149": [12, 12, 0, 1, 11],
  "haven-white": [24, 24, 0, 3, 23],
  "avonlea-men": [79, 75, 4, 8, 68],
  "haven-129": [6, 4, 2, 4, 6],
  "haven-green": [48, 47, 1, 4, 43],
  "haven-red": [48, 42, 6, 9, 24],
};

const spring1019 = {
  "carriage-house": [234, 78],
  "carriage-townhouse": [8, 7],
  "avonlea-house": [14, 4],
  "avonlea-women": [66, 21],
  "haven-blue": [140, 39],
  "haven-179": [7, 3],
  "haven-175": [7, 5],
  "haven-163": [7, 0],
  "haven-149": [12, 1],
  "haven-white": [24, 9],
  "avonlea-men": [79, 23],
  "haven-129": [6, 1],
  "haven-green": [48, 13],
  "haven-red": [48, 6],
};

test("10/19 archive stays the week that was published", () => {
  const report = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-10-19.json"), "utf8"));
  assert.equal(report.semester, "Winter 2027");
  assert.equal(report.reportDate, "2026-10-19");
  assert.equal(report.capacity, 700);
  let filled = 0;
  let unapproved = 0;
  let inactive = 0;
  let priorFilled = 0;
  for (const [id, [capacity, approvedCount, green, blue, priorCount]] of Object.entries(approved1019)) {
    const row = report.properties[id];
    assert.equal(row.capacity, capacity, id);
    assert.equal(row.filled, approvedCount, id);
    assert.equal(row.unapproved, green, id);
    assert.equal(row.inactive, blue, id);
    assert.equal(row.lastYear, priorCount, id);
    filled += approvedCount;
    unapproved += green;
    inactive += blue;
    priorFilled += priorCount;
  }
  assert.equal(filled, 665);
  assert.equal(unapproved, 23);
  assert.equal(inactive, 55);
  assert.equal(priorFilled, 631);
  assert.equal(report.callouts.bnh, 665 / 700);
  assert.equal(report.callouts.women, 0.96);
  assert.equal(report.callouts.men, 0.9);
  assert.equal(report.callouts.decimals, 0);
  assert.equal(report.callouts.market, 11607 / 16244);
  assert.equal(report.highlights.contractsSoldThisWeek, 8);
  assert.equal(report.highlights.marketSold, 11607);
  assert.equal(report.highlights.marketCapacity, 16244);
  assert.equal(report.highlights.women, 5813 / 8333);
  assert.equal(report.highlights.men, 5794 / 7911);
  assert.equal(report.highlights.houses.label, "There was a tie");
  assert.equal(report.highlights.houses.count, 0);
  assert.equal(report.highlights.apartments.label, "Haven Blue");
  assert.equal(report.highlights.apartments.count, 4);
  const history = Object.fromEntries(report.monthlyContracts.map((point) => [point.label, point.value]));
  assert.equal(history["10/12"], 657);
  assert.equal(history["10/19"], 665);
  const prior = report.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(prior.at(-1), { label: "10/19", value: 631 });
  assert.deepEqual(prior.at(-2), { label: "10/12", value: 588 });
  assert.equal(report.lastYear.bnh, 631 / 700);
  assert.equal(report.lastYear.marketSold, 12134);
  assert.equal(report.lastYear.marketCapacity, 16176);
  assert.equal(report.lastYear.market, 12134 / 16176);
  assert.equal(report.nextSemester.semester, "Spring 2027");
  assert.equal(report.nextSemester.reportDate, "2026-10-19");
  let nextFilled = 0;
  for (const [id, [capacity, count]] of Object.entries(spring1019)) {
    const row = report.nextSemester.properties[id];
    assert.equal(row.capacity, capacity, id);
    assert.equal(row.filled, count, id);
    nextFilled += count;
  }
  assert.equal(nextFilled, 210);
  assert.equal(report.nextSemester.callouts.market, 1368 / 16244);
  assert.equal(report.nextSemester.callouts.decimals, 0);
  assert.equal(report.nextSemester.callouts.bnh, 210 / 700);
  assert.equal(report.goals["shalynn-kate"].week, 0);
  assert.equal(report.goals["kelsee-shaylee"].week, 4);
  assert.equal(report.goals["kenzie-lauren"].week, 4);
  assert.equal(report.goals["shalynn-kate"].month, 66);
  assert.equal(report.goals["kelsee-shaylee"].month, 28);
  assert.equal(report.goals["kenzie-lauren"].month, 55);
  assert.equal(report.communityHousing.asOf, "2026-10-16");
  assert.deepEqual(report.communityHousing.properties["liberty-corner"], { filled: 17, capacity: 18 });
  assert.deepEqual(report.communityHousing.properties["lc-ii"], { filled: 7, capacity: 8 });
  assert.deepEqual(report.communityHousing.properties["lc-duplex"], { filled: 1, capacity: 2 });
  assert.deepEqual(report.communityHousing.properties["lc-house"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.properties["classic-122"], {
    filled: 1,
    capacity: 2,
    note: "Dec 1 Start",
  });
  assert.deepEqual(report.communityHousing.properties["haven-green-townhouse"], {
    filled: 0,
    capacity: 1,
    note: "Dec 1 Start",
  });
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.offices["avonlea-office"], {
    name: "Avonlea Office",
    filled: 28,
    capacity: 31,
  });
  assert.deepEqual(report.communityHousing.offices["haven-office"], {
    name: "Haven Office",
    filled: 15,
    capacity: 17,
  });
  assert.equal(
    report.tip.intro,
    "We're at 665 of 700 (95%), with just 35 beds left to fill. Great work, team. 23 people are holding a bed and haven't signed yet: Haven Blue has 8, Haven Red 6 and Avonlea Men 4. They've already picked their spot, so walk each one through signing and paying this week. Inactive leads also climbed from 42 to 55. Haven Blue and Haven Red have 9 each, and Avonlea Men has 8. Reach out to every one of them. A quick \"still interested?\" brings a lot of them back.",
  );
  assert.equal(
    report.tip.closing,
    "We're also in a slower stretch of the semester, so let's use it to get our properties in tip-top shape. Walk your property the way a parent would, like we practiced at the manager meeting training. Check the parking lot, the entry, the hallways and any open units, and fix anything you wouldn't want a parent to see. A great-looking property helps close every one of these leads.",
  );
  assert.equal(report.tip.link, "");
  assert.equal(JSON.stringify(report).includes("notes"), false);
  assert.equal(report.warnings.length, 0);
});

const approved1026 = {
  "carriage-house": [234, 233, 0, 8, 233],
  "carriage-townhouse": [8, 8, 0, 1, 8],
  "avonlea-house": [14, 14, 0, 0, 14],
  "avonlea-women": [66, 65, 1, 2, 66],
  "haven-blue": [140, 131, 6, 12, 128],
  "haven-179": [7, 5, 1, 1, 7],
  "haven-175": [7, 7, 0, 0, 6],
  "haven-163": [7, 6, 1, 0, 6],
  "haven-149": [12, 12, 0, 0, 11],
  "haven-white": [24, 24, 0, 1, 23],
  "avonlea-men": [79, 78, 1, 6, 74],
  "haven-129": [6, 4, 2, 2, 6],
  "haven-green": [48, 48, 0, 0, 42],
  "haven-red": [48, 44, 4, 9, 36],
};

const spring1026 = {
  "carriage-house": [234, 91],
  "carriage-townhouse": [8, 7],
  "avonlea-house": [14, 4],
  "avonlea-women": [66, 23],
  "haven-blue": [140, 46],
  "haven-179": [7, 3],
  "haven-175": [7, 5],
  "haven-163": [7, 1],
  "haven-149": [12, 1],
  "haven-white": [24, 9],
  "avonlea-men": [79, 27],
  "haven-129": [6, 1],
  "haven-green": [48, 16],
  "haven-red": [48, 6],
};

test("10/26 archive stays the week that was published", () => {
  const report = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-10-26.json"), "utf8"));
  assert.equal(report.semester, "Winter 2027");
  assert.equal(report.reportDate, "2026-10-26");
  assert.equal(report.capacity, 700);
  let filled = 0;
  let unapproved = 0;
  let inactive = 0;
  let priorFilled = 0;
  for (const [id, [capacity, approvedCount, green, blue, priorCount]] of Object.entries(approved1026)) {
    const row = report.properties[id];
    assert.equal(row.capacity, capacity, id);
    assert.equal(row.filled, approvedCount, id);
    assert.equal(row.unapproved, green, id);
    assert.equal(row.inactive, blue, id);
    assert.equal(row.lastYear, priorCount, id);
    filled += approvedCount;
    unapproved += green;
    inactive += blue;
    priorFilled += priorCount;
  }
  assert.equal(filled, 679);
  assert.equal(unapproved, 16);
  assert.equal(inactive, 42);
  assert.equal(priorFilled, 660);
  assert.equal(report.callouts.bnh, 679 / 700);
  assert.equal(report.callouts.decimals, 0);
  assert.equal((report.callouts.women * 100).toFixed(0), "97");
  assert.equal((report.callouts.men * 100).toFixed(0), "96");
  assert.equal(report.callouts.market, 12849 / 16244);
  assert.equal(report.highlights.contractsSoldThisWeek, 14);
  assert.equal(report.highlights.marketSold, 12849);
  assert.equal(report.highlights.marketCapacity, 16244);
  assert.equal(report.highlights.women, 6391 / 8333);
  assert.equal(report.highlights.men, 6458 / 7911);
  assert.equal(report.highlights.houses.label, "There was a tie");
  assert.equal(report.highlights.houses.count, 0);
  assert.equal(report.highlights.apartments.label, "Haven Blue");
  assert.equal(report.highlights.apartments.count, 9);
  const history = Object.fromEntries(report.monthlyContracts.map((point) => [point.label, point.value]));
  assert.equal(history["10/19"], 665);
  assert.equal(history["10/26"], 679);
  const prior = report.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(prior.at(-1), { label: "10/26", value: 660 });
  assert.deepEqual(prior.at(-2), { label: "10/19", value: 631 });
  assert.equal(report.lastYear.bnh, 660 / 700);
  assert.equal(report.lastYear.marketSold, 13290);
  assert.equal(report.lastYear.marketCapacity, 16176);
  assert.equal(report.lastYear.market, 13290 / 16176);
  assert.equal(report.nextSemester.semester, "Spring 2027");
  assert.equal(report.nextSemester.reportDate, "2026-10-26");
  let nextFilled = 0;
  for (const [id, [capacity, count]] of Object.entries(spring1026)) {
    const row = report.nextSemester.properties[id];
    assert.equal(row.capacity, capacity, id);
    assert.equal(row.filled, count, id);
    nextFilled += count;
  }
  assert.equal(nextFilled, 240);
  assert.equal(report.nextSemester.callouts.market, 1592 / 16244);
  assert.equal(report.nextSemester.callouts.decimals, 0);
  assert.equal(report.nextSemester.callouts.bnh, 240 / 700);
  assert.equal(report.goals["shalynn-kate"].week, -1);
  assert.equal(report.goals["kelsee-shaylee"].week, 3);
  assert.equal(report.goals["kenzie-lauren"].week, 12);
  assert.equal(report.goals["shalynn-kate"].month, 65);
  assert.equal(report.goals["kelsee-shaylee"].month, 31);
  assert.equal(report.goals["kenzie-lauren"].month, 67);
  assert.equal(report.communityHousing.asOf, "2026-10-16");
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.offices["haven-office"], {
    name: "Haven Office",
    filled: 15,
    capacity: 17,
  });
  assert.deepEqual(report.tip.paragraphs, [
    "Great job on sales, team. We really appreciate the effort you're putting in. We're at 679 of 700 (97%) for Winter and close to full, so let's start shifting our focus to Spring 2027.",
    "\"Attitude is a little thing that makes a big difference.\" – Winston Churchill. Let's make every resident feel like the most important person we'll see today. Greet them with a smile when they walk in, and let them hear it in your voice when they call. We're always happy to see them.",
    "Also, remember Trista's social media training and let's build up our online presence, especially Google reviews. They matter most because they also show up on BYU-Idaho's TIS page. I just updated our photos on TIS and our company website with shots taken over the 7-week break, so everything looks a lot fresher. When a resident is happy, ask them for a review.",
  ]);
  assert.equal(report.tip.intro, undefined);
  assert.equal(JSON.stringify(report).includes("notes"), false);
  assert.equal(report.warnings.length, 0);
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
});

test("11/02 archive stays the corrected week", () => {
  const report = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-02.json"), "utf8"));
  assert.equal(report.semester, "Winter 2027");
  assert.equal(report.reportDate, "2026-11-02");
  assert.equal(report.capacity, 700);
  const filled = Object.values(report.properties).reduce((sum, property) => sum + property.filled, 0);
  const unapproved = Object.values(report.properties).reduce((sum, property) => sum + property.unapproved, 0);
  const inactive = Object.values(report.properties).reduce((sum, property) => sum + property.inactive, 0);
  assert.equal(filled, 688);
  assert.equal(unapproved, 7);
  assert.equal(inactive, 53);
  assert.equal(report.properties["carriage-house"].filled, 232);
  assert.equal(report.properties["carriage-house"].inactive, 17);
  assert.equal(report.properties["haven-blue"].filled, 136);
  assert.equal(report.properties["haven-blue"].inactive, 11);
  assert.equal(report.properties["haven-blue"].unapproved, 4);
  assert.equal(report.properties["avonlea-men"].filled, 79);
  assert.equal(report.properties["haven-red"].filled, 47);
  assert.equal(report.callouts.bnh, 688 / 700);
  const womenFilled = 232 + 8 + 14 + 65 + 7 + 6 + 136 * (92 / 140) + 47 * (24 / 48) + 47 * (24 / 48);
  const menFilled = 79 + 24 + 5 + 12 + 6 + 136 * (48 / 140) + 47 * (24 / 48) + 47 * (24 / 48);
  assert.equal(womenFilled + menFilled, 688);
  assert.equal(report.callouts.women, womenFilled / 476);
  assert.equal(report.callouts.men, menFilled / 224);
  assert.equal((report.callouts.women * 100).toFixed(0), "98");
  assert.equal((report.callouts.men * 100).toFixed(0), "98");
  assert.equal(report.callouts.market, 13451 / 16244);
  assert.equal(report.highlights.contractsSoldThisWeek, 9);
  assert.equal(report.highlights.marketSold, 13451);
  assert.equal(report.highlights.women, 6623 / 8333);
  assert.equal(report.highlights.men, 6828 / 7911);
  assert.equal(report.lastYear.marketSold, 14005);
  assert.equal(report.lastYear.bnh, 671 / 700);
  assert.equal(report.properties["carriage-house"].lastYear, 232);
  assert.equal(report.properties["haven-blue"].lastYear, 132);
  const prior = report.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(prior.at(-1), { label: "11/2", value: 671 });
  assert.equal(report.nextSemester.properties["carriage-house"].filled, 99);
  const nextFilled = Object.values(report.nextSemester.properties).reduce((sum, property) => sum + property.filled, 0);
  assert.equal(nextFilled, 260);
  assert.equal(report.nextSemester.properties["haven-blue"].filled, 48);
  assert.equal(report.nextSemester.callouts.bnh, 260 / 700);
  assert.equal(report.nextSemester.callouts.market, 1766 / 16244);
  assert.equal(report.goals["shalynn-kate"].week, -1);
  assert.equal(report.goals["kelsee-shaylee"].week, 1);
  assert.equal(report.goals["kenzie-lauren"].week, 9);
  assert.equal(report.goals["shalynn-kate"].month, -1);
  assert.equal(report.goals["kelsee-shaylee"].month, 1);
  assert.equal(report.goals["kenzie-lauren"].month, 9);
  assert.equal(report.communityHousing.asOf, "2026-10-30");
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.equal(report.community["rock-casa"], 3);
  assert.equal(report.communityHousing.properties["rock-casa"].leaseStarts, undefined);
  assert.deepEqual(report.communityHousing.properties["lc-duplex"].leaseStarts, [
    { unit: "Upstairs", text: "start date of December 7" },
  ]);
  assert.deepEqual(report.communityHousing.properties["classic-122"].leaseStarts, [
    { unit: "Basement", text: "start date of December 1" },
  ]);
  assert.deepEqual(report.communityHousing.properties["haven-green-townhouse"].leaseStarts, [
    { text: "start date of December 1" },
  ]);
  assert.deepEqual(report.communityHousing.offices["haven-office"], {
    name: "Haven Office",
    filled: 13,
    capacity: 15,
  });
  assert.equal(
    report.tip.paragraphs[0],
    "Nice work, team. Winter 2027 is at 688 of 700 (98%), and the BYUI market is at 83%, so we're well ahead. The cancellation deadline is this Wednesday, November 4. Before then, let's get the 7 Unapproved residents through to approval and work the 53 inactive leads, starting with Carriage House (17) and Haven Blue (11). Every contract after Wednesday counts toward a full Winter, so Winter stays our focus until it's full. Don't pivot to Spring yet.",
  );
  assert.equal(report.tip.paragraphs[1].startsWith("Also, remember Ava's advice from manager training."), true);
  assert.equal(JSON.stringify(report).includes("notes"), false);
  assert.equal(report.warnings.length, 0);
  const archive = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-02.json"), "utf8"));
  assert.equal(JSON.stringify(archive), JSON.stringify(report));
});

test("11/09 archive stays the published week", () => {
  const report = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-09.json"), "utf8"));
  assert.equal(report.reportDate, "2026-11-09");
  assert.equal(report.capacity, 700);
  const filled = Object.values(report.properties).reduce((sum, property) => sum + property.filled, 0);
  const unapproved = Object.values(report.properties).reduce((sum, property) => sum + property.unapproved, 0);
  const inactive = Object.values(report.properties).reduce((sum, property) => sum + property.inactive, 0);
  assert.equal(filled, 689);
  assert.equal(unapproved, 9);
  assert.equal(inactive, 54);
  assert.equal(report.properties["avonlea-house"].filled, 13);
  assert.equal(report.properties["avonlea-men"].filled, 78);
  assert.equal(report.properties["carriage-house"].filled, 231);
  assert.equal(report.properties["carriage-house"].inactive, 29);
  assert.equal(report.callouts.bnh, 689 / 700);
  const womenFilled = 231 + 8 + 13 + 63 + 6 + 7 + 139 * (92 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  const menFilled = 78 + 24 + 6 + 11 + 7 + 139 * (48 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  assert.equal(womenFilled + menFilled, 689);
  assert.equal(report.callouts.women, womenFilled / 476);
  assert.equal(report.callouts.men, menFilled / 224);
  assert.equal((report.callouts.women * 100).toFixed(0), "98");
  assert.equal((report.callouts.men * 100).toFixed(0), "99");
  assert.equal(report.highlights.women, 6749 / 8333);
  assert.equal(report.highlights.men, 7159 / 7911);
  assert.equal(report.highlights.marketSold, 13908);
  assert.equal((report.callouts.market * 100).toFixed(0), "86");
  assert.equal(report.highlights.contractsSoldThisWeek, 1);
  assert.equal(report.nextSemester.callouts.bnh, 268 / 700);
  assert.equal(report.nextSemester.callouts.market, 1882 / 16244);
  assert.equal((report.nextSemester.callouts.market * 100).toFixed(0), "12");
  assert.equal(report.goals["shalynn-kate"].month, -2);
  assert.equal(report.goals["kelsee-shaylee"].month, -3);
  assert.equal(report.goals["kenzie-lauren"].month, 15);
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.properties["lc-duplex"], { filled: 2, capacity: 2 });
  assert.equal(report.community["lc-duplex"], 2);
  assert.equal(report.communityHousing.properties["lc-duplex"].leaseStarts, undefined);
  assert.deepEqual(report.communityHousing.properties["classic-122"].leaseStarts, [
    { text: "start date of December 1", unit: "Basement" },
  ]);
  assert.deepEqual(report.communityHousing.properties["haven-green-townhouse"], {
    filled: 1,
    capacity: 1,
    leaseStarts: [{ text: "Moving in now, finishing this week" }],
  });
  assert.equal(report.community["haven-green-townhouse"], 1);
  assert.equal(report.communityHousing.offices, undefined);
  assert.deepEqual(report.communityHousing.total, { filled: 45, capacity: 48 });
  assert.equal(report.communityHousing.asOf, "2026-11-09");
  assert.equal(report.communityAsOf, "2026-11-09");
  assert.deepEqual(report.tip.paragraphs, [
    "Keep making a personal connection with each resident. Our easiest customers already live with us.",
    "Things feel a little slow right now, so let's use that time well. Get ready for check-outs and check-ins now, because Christmas break is going to go fast.",
  ]);
  assert.equal(JSON.stringify(report).includes("notes"), false);
  const archive = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-09.json"), "utf8"));
  assert.equal(JSON.stringify(archive), JSON.stringify(report));
});

test("11/16 archive stays the published week", () => {
  const report = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-16.json"), "utf8"));
  assert.equal(report.reportDate, "2026-11-16");
  assert.equal(report.semester, "Winter 2027");
  assert.equal(report.capacity, 700);
  const filled = Object.values(report.properties).reduce((sum, property) => sum + property.filled, 0);
  const unapproved = Object.values(report.properties).reduce((sum, property) => sum + property.unapproved, 0);
  const inactive = Object.values(report.properties).reduce((sum, property) => sum + property.inactive, 0);
  assert.equal(filled, 694);
  assert.equal(unapproved, 5);
  assert.equal(inactive, 32);
  assert.equal(report.properties["carriage-house"].filled, 232);
  assert.equal(report.properties["carriage-house"].unapproved, 1);
  assert.equal(report.properties["carriage-house"].inactive, 8);
  assert.equal(report.properties["avonlea-women"].filled, 65);
  assert.equal(report.properties["avonlea-men"].filled, 79);
  assert.equal(report.properties["haven-149"].filled, 12);
  assert.equal(report.callouts.bnh, 694 / 700);
  const womenFilled = 232 + 8 + 13 + 65 + 6 + 7 + 139 * (92 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  const menFilled = 79 + 24 + 6 + 12 + 7 + 139 * (48 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  assert.equal(womenFilled + menFilled, 694);
  assert.equal(report.callouts.women, womenFilled / 476);
  assert.equal(report.callouts.men, menFilled / 224);
  assert.equal((report.callouts.women * 100).toFixed(0), "99");
  assert.equal((report.callouts.men * 100).toFixed(0), "100");
  assert.equal(report.highlights.women, 6946 / 8333);
  assert.equal(report.highlights.men, 7326 / 7911);
  assert.equal(report.highlights.marketSold, 14272);
  assert.equal((report.callouts.market * 100).toFixed(0), "88");
  assert.equal((report.highlights.women * 100).toFixed(0), "83");
  assert.equal((report.highlights.men * 100).toFixed(0), "93");
  assert.equal(report.highlights.contractsSoldThisWeek, 5);
  assert.deepEqual(report.highlights.houses, { label: "Haven 149", count: 1 });
  assert.deepEqual(report.highlights.apartments, { label: "Avonlea Women", count: 2 });
  assert.equal(report.nextSemester.callouts.bnh, 281 / 700);
  assert.equal(report.nextSemester.callouts.market, 2039 / 16244);
  assert.equal((report.nextSemester.callouts.market * 100).toFixed(0), "13");
  assert.equal(report.goals["shalynn-kate"].week, 1);
  assert.equal(report.goals["kelsee-shaylee"].week, 3);
  assert.equal(report.goals["kenzie-lauren"].week, 1);
  assert.equal(report.goals["shalynn-kate"].month, -1);
  assert.equal(report.goals["kelsee-shaylee"].month, 0);
  assert.equal(report.goals["kenzie-lauren"].month, 16);
  assert.equal(
    report.goals["shalynn-kate"].month + report.goals["kelsee-shaylee"].month + report.goals["kenzie-lauren"].month,
    15,
  );
  assert.equal(report.lastYear.bnh, 696 / 700);
  assert.equal(report.lastYear.marketSold, 14781);
  assert.equal(report.lastYear.marketCapacity, 16176);
  assert.equal(report.properties["carriage-house"].lastYear, 234);
  assert.equal(report.properties["haven-blue"].lastYear, 139);
  const prior = report.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(prior.at(-1), { label: "11/16", value: 696 });
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.properties["lc-duplex"], { filled: 2, capacity: 2 });
  assert.equal(report.communityHousing.properties["lc-duplex"].leaseStarts, undefined);
  assert.deepEqual(report.communityHousing.properties["classic-122"].leaseStarts, [
    { text: "start date of December 1", unit: "Basement" },
  ]);
  assert.deepEqual(report.communityHousing.properties["haven-green-townhouse"], { filled: 1, capacity: 1 });
  assert.equal(report.communityHousing.properties["haven-green-townhouse"].leaseStarts, undefined);
  assert.equal(report.communityHousing.offices, undefined);
  assert.deepEqual(report.communityHousing.total, { filled: 45, capacity: 48 });
  assert.equal(report.communityHousing.asOf, "2026-11-09");
  assert.equal(report.communityAsOf, "2026-11-09");
  assert.deepEqual(report.tip.paragraphs, [
    "Christmas break will be here before we know it, and check-outs and check-ins are going to come fast. Get fully prepped as soon as you can. Everything we finish now makes that week smoother for everyone.",
    "Winter is almost full. Keep working those last few open beds, and follow up with anyone who hasn't finished signing.",
  ]);
  assert.equal(JSON.stringify(report).includes("notes"), false);
  assert.equal(report.warnings.length, 0);
  const archive = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-16.json"), "utf8"));
  assert.equal(JSON.stringify(archive), JSON.stringify(report));
});

test("11/23 archive stays the published week", () => {
  const report = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-23.json"), "utf8"));
  assert.equal(report.reportDate, "2026-11-23");
  assert.equal(report.semester, "Winter 2027");
  assert.equal(report.capacity, 700);
  const filled = Object.values(report.properties).reduce((sum, property) => sum + property.filled, 0);
  const unapproved = Object.values(report.properties).reduce((sum, property) => sum + property.unapproved, 0);
  const inactive = Object.values(report.properties).reduce((sum, property) => sum + property.inactive, 0);
  assert.equal(filled, 698);
  assert.equal(unapproved, 3);
  assert.equal(inactive, 16);
  assert.equal(report.properties["carriage-house"].filled, 234);
  assert.equal(report.properties["haven-green"].filled, 48);
  assert.equal(report.properties["haven-blue"].filled, 140);
  assert.equal(report.properties["avonlea-house"].filled, 13);
  assert.equal(report.properties["haven-175"].filled, 6);
  assert.equal(report.callouts.bnh, 698 / 700);
  const womenFilled = 234 + 8 + 13 + 66 + 6 + 7 + 140 * (92 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  const menFilled = 79 + 24 + 6 + 12 + 7 + 140 * (48 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  assert.equal(womenFilled + menFilled, 698);
  assert.equal(report.callouts.women, womenFilled / 476);
  assert.equal(report.callouts.men, menFilled / 224);
  assert.equal((report.callouts.women * 100).toFixed(0), "100");
  assert.equal((report.callouts.men * 100).toFixed(0), "100");
  assert.equal(report.highlights.women, 7057 / 8333);
  assert.equal(report.highlights.men, 7577 / 7911);
  assert.equal(report.highlights.marketSold, 14634);
  assert.equal((report.callouts.market * 100).toFixed(0), "90");
  assert.equal((report.highlights.women * 100).toFixed(0), "85");
  assert.equal((report.highlights.men * 100).toFixed(0), "96");
  assert.equal(report.highlights.contractsSoldThisWeek, 4);
  assert.deepEqual(report.highlights.houses, { label: "There was a tie", count: 0 });
  assert.deepEqual(report.highlights.apartments, { label: "Carriage House", count: 2 });
  assert.equal(report.nextSemester.callouts.bnh, 292 / 700);
  assert.equal(report.nextSemester.callouts.market, 2207 / 16244);
  assert.equal((report.nextSemester.callouts.market * 100).toFixed(0), "14");
  assert.equal(report.goals["shalynn-kate"].week, 2);
  assert.equal(report.goals["kelsee-shaylee"].week, 1);
  assert.equal(report.goals["kenzie-lauren"].week, 1);
  assert.equal(report.goals["shalynn-kate"].month, 1);
  assert.equal(report.goals["kelsee-shaylee"].month, 1);
  assert.equal(report.goals["kenzie-lauren"].month, 17);
  assert.equal(
    report.goals["shalynn-kate"].month + report.goals["kelsee-shaylee"].month + report.goals["kenzie-lauren"].month,
    19,
  );
  assert.equal(report.lastYear.bnh, 697 / 700);
  assert.equal(report.lastYear.marketSold, 15138);
  assert.equal(report.properties["carriage-house"].lastYear, 234);
  assert.equal(report.properties["avonlea-men"].lastYear, 78);
  const prior = report.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(prior.at(-1), { label: "11/23", value: 697 });
  assert.deepEqual(report.communityHousing.total, { filled: 45, capacity: 48 });
  assert.equal(report.communityHousing.asOf, "2026-11-20");
  assert.equal(report.communityHousing.offices, undefined);
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.properties["classic-122"].leaseStarts, [
    { text: "start date of December 1", unit: "Basement" },
  ]);
  assert.deepEqual(report.communityHousing.properties["liberty-corner"].leaseStarts, [
    { text: "#1 vacant, application under review" },
  ]);
  assert.deepEqual(report.communityHousing.properties["lc-ii"].leaseStarts, [{ text: "#7 leased for 12/12" }]);
  assert.deepEqual(report.communityHousing.properties["north-triplex"].leaseStarts, [
    { text: "basement moves out 11/30, re-leased for 12/14" },
  ]);
  assert.deepEqual(report.tip.paragraphs, [
    "Thanksgiving week is here, so take a minute to thank your residents. A quick note or a hello at the door goes a long way.",
    "We are two beds away from being completely full! Great work! Time to start focusing on spring of next year.",
    "To wrap things up, there are some people that have been unapproved for a while now, specifically Nico at Avonlea House. At this point, and in future semesters as we get closer to filling, we should give people time limits of when they have to sign by, or we're going to open up the bed to allow others to sign.",
  ]);
  assert.equal(JSON.stringify(report).includes("notes"), false);
  assert.equal(report.warnings.length, 0);
  const archive = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-23.json"), "utf8"));
  assert.equal(JSON.stringify(archive), JSON.stringify(report));
});

test("shipped report is the 11/30/2026 Winter week", () => {
  assert.equal(report.reportDate, "2026-11-30");
  assert.equal(report.semester, "Winter 2027");
  assert.equal(report.capacity, 700);
  const filled = Object.values(report.properties).reduce((sum, property) => sum + property.filled, 0);
  const unapproved = Object.values(report.properties).reduce((sum, property) => sum + property.unapproved, 0);
  const inactive = Object.values(report.properties).reduce((sum, property) => sum + property.inactive, 0);
  assert.equal(filled, 700);
  assert.equal(unapproved, 0);
  assert.equal(inactive, 19);
  assert.equal(report.properties["carriage-house"].filled, 234);
  assert.equal(report.properties["carriage-house"].inactive, 5);
  assert.equal(report.properties["avonlea-house"].filled, 14);
  assert.equal(report.properties["haven-175"].filled, 7);
  assert.equal(report.properties["haven-green"].filled, 48);
  assert.equal(report.properties["haven-163"].filled, 7);
  assert.equal(report.callouts.bnh, 700 / 700);
  const womenFilled = 234 + 8 + 14 + 66 + 7 + 7 + 140 * (92 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  const menFilled = 79 + 24 + 6 + 12 + 7 + 140 * (48 / 140) + 48 * (24 / 48) + 48 * (24 / 48);
  assert.equal(womenFilled + menFilled, 700);
  assert.equal(report.callouts.women, womenFilled / 476);
  assert.equal(report.callouts.men, menFilled / 224);
  assert.equal((report.callouts.women * 100).toFixed(0), "100");
  assert.equal((report.callouts.men * 100).toFixed(0), "100");
  assert.equal(report.highlights.women, 7181 / 8333);
  assert.equal(report.highlights.men, 7646 / 7911);
  assert.equal(report.highlights.marketSold, 14827);
  assert.equal((report.callouts.market * 100).toFixed(0), "91");
  assert.equal((report.highlights.women * 100).toFixed(0), "86");
  assert.equal((report.highlights.men * 100).toFixed(0), "97");
  assert.equal(report.highlights.contractsSoldThisWeek, 2);
  assert.deepEqual(report.highlights.houses, { label: "There was a tie", count: 1 });
  assert.deepEqual(report.highlights.apartments, { label: "There was a tie", count: 0 });
  assert.equal(report.nextSemester.properties["carriage-house"].filled, 114);
  assert.equal(report.nextSemester.properties["haven-163"].filled, 7);
  assert.equal(report.nextSemester.properties["haven-green"].filled, 18);
  assert.equal(report.nextSemester.callouts.bnh, 302 / 700);
  assert.equal(report.nextSemester.callouts.market, 2269 / 16244);
  assert.equal((report.nextSemester.callouts.bnh * 100).toFixed(0), "43");
  assert.equal((report.nextSemester.callouts.market * 100).toFixed(0), "14");
  assert.equal(report.goals["shalynn-kate"].week, 0);
  assert.equal(report.goals["kelsee-shaylee"].week, 1);
  assert.equal(report.goals["kenzie-lauren"].week, 1);
  assert.equal(report.goals["shalynn-kate"].month, 1);
  assert.equal(report.goals["kelsee-shaylee"].month, 2);
  assert.equal(report.goals["kenzie-lauren"].month, 18);
  assert.equal(
    report.goals["shalynn-kate"].month + report.goals["kelsee-shaylee"].month + report.goals["kenzie-lauren"].month,
    21,
  );
  assert.equal(report.lastYear.bnh, 697 / 700);
  assert.equal(report.lastYear.marketSold, 15238);
  assert.equal(report.lastYear.marketCapacity, 16176);
  assert.equal(report.properties["carriage-house"].lastYear, 234);
  assert.equal(report.properties["haven-blue"].lastYear, 139);
  assert.equal(report.properties["avonlea-men"].lastYear, 78);
  const prior = report.lastYear.monthlyContracts.filter((point) => point.value != null);
  assert.deepEqual(prior.at(-1), { label: "11/30", value: 697 });
  assert.deepEqual(prior.at(-2), { label: "11/23", value: 697 });
  assert.deepEqual(report.communityHousing.total, { filled: 45, capacity: 48 });
  assert.equal(report.communityHousing.asOf, "2026-11-20");
  assert.equal(report.communityHousing.offices, undefined);
  assert.deepEqual(report.communityHousing.properties["rock-casa"], { filled: 3, capacity: 3 });
  assert.deepEqual(report.communityHousing.properties["classic-122"].leaseStarts, [
    { text: "start date of December 1", unit: "Basement" },
  ]);
  assert.deepEqual(report.tip.paragraphs, [
    "Congratulations to every team, Winter 2027 is completely full! That's a huge accomplishment, and it happened because of the work each of you put in. Thank you.",
    "Now let's do everything we can to get ready for checkouts and check-ins. Here are the key dates:",
  ]);
  assert.deepEqual(report.tip.items, [
    "Dec 16-19 (Wed-Sat): Checkouts and cleaning",
    "Dec 21-23 (Mon-Wed): Office closed",
    "Dec 24-25 (Thu-Fri): Christmas Eve and Christmas",
    "Dec 28 (Mon): Office closed",
    "Dec 29-30 (Tue-Wed): Office open, RFOs",
    "Dec 31-Jan 1 (Thu-Fri): New Year's Eve and New Year's Day",
    "Jan 2 (Sat): Work day, office open, RFOs. If everything is done and prepped, you can take it off, but plan on it in case it's needed.",
    "Jan 4-5 (Mon-Tue): Move-in days",
    "Jan 6 (Wed): Classes begin",
  ]);
  assert.equal(report.tip.closing.startsWith("A manager shared this insight in the handbook:"), true);
  assert.equal(report.tip.closing.includes("Jan 2"), false);
  assert.equal(JSON.stringify(report).includes("notes"), false);
  assert.equal(report.warnings.length, 0);
  const archive = JSON.parse(fs.readFileSync(path.join(root, "data/archive/2026-11-30.json"), "utf8"));
  assert.equal(JSON.stringify(archive), JSON.stringify(report));
});

test("10/5 archive stays the week that was published", () => {
  assert.equal(october5.reportDate, "2026-10-05");
  assert.equal(october5.capacity, 700);
  const filled = Object.values(october5.properties).reduce((sum, property) => sum + property.filled, 0);
  assert.equal(filled, 620);
  assert.equal(october5.properties["carriage-house"].filled, 223);
  assert.equal(october5.properties["carriage-house"].unapproved, 11);
  assert.equal(october5.nextSemester.capacity, 701);
  assert.equal(october5.nextSemester.properties["haven-149"].capacity, 13);
  assert.equal(october5.nextSemester.properties["haven-149"].filled, 1);
  assert.equal(october5.communityHousing.properties["rock-casa"].filled, 1);
  assert.equal(october5.communityHousing.properties["rock-casa"].capacity, 1);
  assert.equal(october5.communityHousing.offices["haven-office"].filled, 13);
  assert.equal(october5.callouts.women, null);
  assert.equal(Math.round(october5.callouts.market * 100), 59);
  assert.equal(october5.highlights.contractsSoldThisWeek, 104);
  assert.equal(october5.goals["shalynn-kate"].month, 55);
  assert.equal(october5.goals["kelsee-shaylee"].month, 9);
  assert.equal(october5.goals["kenzie-lauren"].month, 40);
});

test("08/24 archive still matches the Fall 2026 PDF", () => {
  assert.equal(fall.semester, "Fall 2026");
  assert.equal(fall.reportDate, "2026-08-24");
  assert.equal(fall.capacity, 700);
  const filled = Object.values(fall.properties).reduce((sum, property) => sum + property.filled, 0);
  assert.equal(filled, 695);
  assert.equal(fall.properties["carriage-house"].filled, 231);
  assert.equal(fall.community["liberty-corner"], 17);
  assert.equal(fall.highlights.contractsSoldThisWeek, 8);
  assert.equal(fall.goals["shalynn-kate"].month, 1);
  assert.equal(fall.goals["kelsee-shaylee"].month, 1);
  assert.equal(fall.goals["kenzie-lauren"].month, 6);
});
