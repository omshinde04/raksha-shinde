const BASE_URL = "http://localhost:3005";

async function runTests() {
  console.log("==================================================");
  console.log("🚀 STARTING WEDDING FUNDS E2E TEST SUITE (MONGODB)");
  console.log("==================================================");

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  try {
    // ---------------- TEST 1: Stats & Initial Seed ----------------
    console.log("\n--- TEST 1: Verifying Initial Database Seed & Stats ---");
    const statsRes = await fetch(`${BASE_URL}/api/stats`);
    assert(statsRes.status === 200, "GET /api/stats returns 200 OK");
    const stats = await statsRes.json();
    assert(stats.settings.total_budget === 2500000, `Initial total budget is ₹25,00,000 (got ${stats.settings.total_budget})`);
    assert(Array.isArray(stats.people) && stats.people.length >= 2, `People seeded with at least 2 default members (got ${stats.people.length})`);
    assert(Array.isArray(stats.events) && stats.events.length >= 8, `Events seeded with at least 8 ceremonies (got ${stats.events.length})`);

    const dad = stats.people.find(p => p.name === "Dad");
    const om = stats.people.find(p => p.name === "Om");
    assert(dad && dad.is_treasury === 1, "Dad exists as Treasury (is_treasury: 1)");
    assert(om && om.is_treasury === 0, "Om exists as Funds Manager (is_treasury: 0)");

    // ---------------- TEST 2: Settings CRUD ----------------
    console.log("\n--- TEST 2: Settings CRUD (Budget & Details) ---");
    const patchSettingsRes = await fetch(`${BASE_URL}/api/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wedding_title: "Raksha & Family Grand Wedding",
        total_budget: 3000000,
        wedding_date: "2026-12-20",
        groom_name: "Groom"
      })
    });
    assert(patchSettingsRes.status === 200, "PATCH /api/settings returns 200 OK");
    const updatedSettings = await patchSettingsRes.json();
    assert(updatedSettings.total_budget === 3000000, "Budget successfully updated to ₹30,00,000");
    assert(updatedSettings.wedding_title === "Raksha & Family Grand Wedding", "Wedding title updated");

    // Reset budget back to 25,00,000
    await fetch(`${BASE_URL}/api/settings`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        wedding_title: "Raksha's Wedding",
        total_budget: 2500000,
        wedding_date: "2026-12-15"
      })
    });

    // ---------------- TEST 3: People CRUD ----------------
    console.log("\n--- TEST 3: People CRUD (Add, Edit, List) ---");
    const addPersonRes = await fetch(`${BASE_URL}/api/people`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Mama Ji Suresh",
        role: "Catering Lead",
        phone: "9876543210",
        is_treasury: 0,
        color: "#059669"
      })
    });
    assert(addPersonRes.status === 201, "POST /api/people creates new person (201 Created)");
    const mamaJi = await addPersonRes.json();
    assert(mamaJi.id && mamaJi.name === "Mama Ji Suresh", `Mama Ji created with ID ${mamaJi.id}`);

    // Edit Person
    const editPersonRes = await fetch(`${BASE_URL}/api/people/${mamaJi.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Mama Ji Suresh Shinde",
        phone: "9876543211"
      })
    });
    assert(editPersonRes.status === 200, "PATCH /api/people/:id updates person details");
    const editedMama = await editPersonRes.json();
    assert(editedMama.name === "Mama Ji Suresh Shinde", "Person name successfully edited");

    // Add temporary person for delete test
    const tempPersonRes = await fetch(`${BASE_URL}/api/people`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Rohit Temp", role: "Logistics" })
    });
    const tempPerson = await tempPersonRes.json();
    const deleteTempRes = await fetch(`${BASE_URL}/api/people/${tempPerson.id}`, { method: "DELETE" });
    assert(deleteTempRes.status === 200, "DELETE /api/people/:id successfully deletes unused person");

    // ---------------- TEST 4: Events CRUD ----------------
    console.log("\n--- TEST 4: Events CRUD (Add, Edit, Delete) ---");
    const addEventRes = await fetch(`${BASE_URL}/api/events`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Ganesh Pooja",
        allocated_budget: 50000,
        color: "#E11D48"
      })
    });
    assert(addEventRes.status === 201, "POST /api/events creates custom ceremony");
    const ganeshPooja = await addEventRes.json();

    const editEventRes = await fetch(`${BASE_URL}/api/events/${ganeshPooja.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ allocated_budget: 75000 })
    });
    assert(editEventRes.status === 200, "PATCH /api/events/:id updates ceremony budget");
    const editedPooja = await editEventRes.json();
    assert(editedPooja.allocated_budget === 75000, "Ceremony budget updated to ₹75,000");

    // ---------------- TEST 5: Cash Advance Delegation ----------------
    console.log("\n--- TEST 5: Cash Advance Flow (Dad -> Om: ₹1,50,000 & Dad -> Mama Ji: ₹50,000) ---");
    let preStats = await (await fetch(`${BASE_URL}/api/stats`)).json();
    let preOm = preStats.people.find(p => p.id === om.id) || { cash_in_hand: 0 };
    let preMama = preStats.people.find(p => p.id === mamaJi.id) || { cash_in_hand: 0 };
    const baseOmCash = preOm.cash_in_hand;
    const baseMamaCash = preMama.cash_in_hand;
    const baseTotalSpent = preStats.total_spent;
    const baseTotalCash = preStats.total_cash_in_hands;
    const baseRemainingBudget = preStats.remaining_budget;

    const adv1Res = await fetch(`${BASE_URL}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "FUND_ADVANCE",
        amount: 150000,
        title: "Cash given to Om for Sangeet & Decor",
        person_id: om.id,
        giver_id: dad.id,
        payment_mode: "CASH"
      })
    });
    assert(adv1Res.status === 201, "Recorded advance: Dad -> Om: ₹1,50,000");
    const adv1 = await adv1Res.json();

    const adv2Res = await fetch(`${BASE_URL}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "FUND_ADVANCE",
        amount: 50000,
        title: "Cash given to Mama Ji for Sweets & Grocery",
        person_id: mamaJi.id,
        giver_id: dad.id,
        payment_mode: "CASH"
      })
    });
    assert(adv2Res.status === 201, "Recorded advance: Dad -> Mama Ji: ₹50,000");
    const adv2 = await adv2Res.json();

    // Verify Balances after advances
    let checkStats = await (await fetch(`${BASE_URL}/api/stats`)).json();
    let omLive = checkStats.people.find(p => p.id === om.id);
    let mamaLive = checkStats.people.find(p => p.id === mamaJi.id);

    assert(omLive.cash_in_hand === baseOmCash + 150000, `Om's cash in hand increased by ₹1,50,000 (got ${omLive.cash_in_hand})`);
    assert(mamaLive.cash_in_hand === baseMamaCash + 50000, `Mama Ji's cash in hand increased by ₹50,000 (got ${mamaLive.cash_in_hand})`);
    assert(checkStats.total_spent === baseTotalSpent, `Total wedding spent didn't change (advances are NOT expenses yet)`);
    assert(checkStats.total_cash_in_hands === baseTotalCash + 200000, `Total floating cash in family hands increased by ₹2,00,000 (got ${checkStats.total_cash_in_hands})`);

    // ---------------- TEST 6: Multi-Person Expense Logging ----------------
    console.log("\n--- TEST 6: Multi-Person Expense Logging & Automatic Calculations ---");
    const haldiEvent = checkStats.events.find(e => e.name.includes("Haldi"));
    const cateringEvent = checkStats.events.find(e => e.name.includes("Catering"));

    // 1. Om spends ₹25,000 on Haldi flowers
    const exp1Res = await fetch(`${BASE_URL}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "EXPENSE",
        amount: 25000,
        title: "Haldi flowers and yellow marigolds",
        person_id: om.id,
        event_id: haldiEvent.id,
        payment_mode: "CASH",
        category: "Decor & Flowers"
      })
    });
    assert(exp1Res.status === 201, "Om logs ₹25,000 expense for Haldi");
    const exp1 = await exp1Res.json();

    // 2. Om spends ₹15,000 on dry fruits (UPI)
    const exp2Res = await fetch(`${BASE_URL}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "EXPENSE",
        amount: 15000,
        title: "Dry fruits and gift packs",
        person_id: om.id,
        event_id: cateringEvent.id,
        payment_mode: "UPI",
        category: "Food & Sweets"
      })
    });
    assert(exp2Res.status === 201, "Om logs ₹15,000 expense for Catering (UPI)");
    const exp2 = await exp2Res.json();

    // 3. Mama Ji spends ₹20,000 on grocery (CASH)
    const exp3Res = await fetch(`${BASE_URL}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "EXPENSE",
        amount: 20000,
        title: "Grocery & vegetables for Haldi lunch",
        person_id: mamaJi.id,
        event_id: cateringEvent.id,
        payment_mode: "CASH",
        category: "Food & Sweets"
      })
    });
    assert(exp3Res.status === 201, "Mama Ji logs ₹20,000 expense for Catering (Cash)");
    const exp3 = await exp3Res.json();

    // Verify Balances after expenses
    checkStats = await (await fetch(`${BASE_URL}/api/stats`)).json();
    omLive = checkStats.people.find(p => p.id === om.id);
    mamaLive = checkStats.people.find(p => p.id === mamaJi.id);

    // Om had base + ₹1,50,000 - ₹25,000 - ₹15,000 = base + ₹1,10,000
    assert(omLive.cash_in_hand === baseOmCash + 110000, `Om's remaining pocket cash auto-deducted to base + ₹1,10,000 (got ${omLive.cash_in_hand})`);
    // Mama Ji had base + ₹50,000 - ₹20,000 = base + ₹30,000
    assert(mamaLive.cash_in_hand === baseMamaCash + 30000, `Mama Ji's remaining pocket cash auto-deducted to base + ₹30,000 (got ${mamaLive.cash_in_hand})`);
    // Total spent increased by 25k + 15k + 20k = ₹60,000
    assert(checkStats.total_spent === baseTotalSpent + 60000, `Total Wedding Spent increased by ₹60,000 (got ${checkStats.total_spent})`);
    // Remaining budget decreased by ₹60,000
    assert(checkStats.remaining_budget === baseRemainingBudget - 60000, `Remaining Wedding Budget correctly reduced by ₹60,000 (got ${checkStats.remaining_budget})`);
    // Total floating cash increased by 1,10,000 + 30,000 = ₹1,40,000 over base
    assert(checkStats.total_cash_in_hands === baseTotalCash + 140000, `Total cash in family hands increased by ₹1,40,000 (got ${checkStats.total_cash_in_hands})`);

    // ---------------- TEST 7: Settlement (Returning Cash) ----------------
    console.log("\n--- TEST 7: Cash Settlement (Mama Ji returns leftover ₹30,000 to Dad) ---");
    const settleRes = await fetch(`${BASE_URL}/api/transactions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "SETTLEMENT",
        amount: 30000,
        title: "Leftover cash returned to Dad by Mama Ji",
        person_id: mamaJi.id,
        giver_id: dad.id,
        payment_mode: "CASH"
      })
    });
    assert(settleRes.status === 201, "Settlement transaction recorded: ₹30,000");
    const settleTx = await settleRes.json();

    checkStats = await (await fetch(`${BASE_URL}/api/stats`)).json();
    mamaLive = checkStats.people.find(p => p.id === mamaJi.id);
    assert(mamaLive.cash_in_hand === baseMamaCash, `Mama Ji's pocket is settled back to baseline (${baseMamaCash}) ✅`);
    assert(checkStats.total_cash_in_hands === baseTotalCash + 110000, `Total floating cash is base + ₹1,10,000 (only Om has new advance cash)`);

    // ---------------- TEST 7.5: Transaction Edit & Notes Update ----------------
    console.log("\n--- TEST 7.5: Transaction Edit (Updating Notes / Where Spent) ---");
    const patchTxRes = await fetch(`${BASE_URL}/api/transactions/${exp1.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        notes: "Paid to Ramesh Florist near main gate; full advance paid",
        category: "Decor & Flowers"
      })
    });
    assert(patchTxRes.status === 200, "PATCH /api/transactions/:id successfully updated notes");
    const patchedTx = await patchTxRes.json();
    assert(patchedTx.notes === "Paid to Ramesh Florist near main gate; full advance paid", "Transaction notes updated properly");

    // ---------------- TEST 8: Transaction Deletion & Reverse Deduction ----------------
    console.log("\n--- TEST 8: Delete Transaction & Verify Reverse Deduction ---");
    // Delete Om's ₹15,000 dry fruits expense
    const delTxRes = await fetch(`${BASE_URL}/api/transactions/${exp2.id}`, { method: "DELETE" });
    assert(delTxRes.status === 200, "DELETE /api/transactions/:id successfully deleted transaction");

    checkStats = await (await fetch(`${BASE_URL}/api/stats`)).json();
    omLive = checkStats.people.find(p => p.id === om.id);
    // Om should get ₹15,000 back in his pocket: base + ₹1,10,000 + ₹15,000 = base + ₹1,25,000
    assert(omLive.cash_in_hand === baseOmCash + 125000, `Om's pocket cash reversed back to base + ₹1,25,000 (got ${omLive.cash_in_hand})`);
    // Total spent should drop from base + ₹60,000 to base + ₹45,000
    assert(checkStats.total_spent === baseTotalSpent + 45000, `Total wedding spent reversed to base + ₹45,000 (got ${checkStats.total_spent})`);

    // ---------------- TEST 9: Foreign Key Protection on Person Delete ----------------
    console.log("\n--- TEST 9: Safe Person Deletion Guard ---");
    const delOmAttempt = await fetch(`${BASE_URL}/api/people/${om.id}`, { method: "DELETE" });
    assert(delOmAttempt.status === 400, "Attempt to delete Om with active transactions correctly BLOCKED (400)");

    // Clean up test transactions & pooja event
    await fetch(`${BASE_URL}/api/transactions/${adv1.id}`, { method: "DELETE" });
    await fetch(`${BASE_URL}/api/transactions/${adv2.id}`, { method: "DELETE" });
    await fetch(`${BASE_URL}/api/transactions/${exp1.id}`, { method: "DELETE" });
    await fetch(`${BASE_URL}/api/transactions/${exp3.id}`, { method: "DELETE" });
    await fetch(`${BASE_URL}/api/transactions/${settleTx.id}`, { method: "DELETE" });
    await fetch(`${BASE_URL}/api/events/${ganeshPooja.id}`, { method: "DELETE" });

    // ---------------- TEST 10: Export CSV & JSON ----------------
    console.log("\n--- TEST 10: Export CSV & JSON ---");
    const csvRes = await fetch(`${BASE_URL}/api/export?format=csv`);
    assert(csvRes.status === 200, "GET /api/export?format=csv returns 200 OK");
    const csvText = await csvRes.text();
    assert(csvText.startsWith("ID,Type,Date,Time"), "CSV has valid header structure");

    const jsonRes = await fetch(`${BASE_URL}/api/export?format=json`);
    assert(jsonRes.status === 200, "GET /api/export?format=json returns 200 OK");

    console.log("\n==================================================");
    console.log(`🎯 TEST RESULTS: ${passed} PASSED, ${failed} FAILED`);
    console.log("==================================================");
    if (failed > 0) process.exit(1);
  } catch (err) {
    console.error("Test execution exception:", err);
    process.exit(1);
  }
}

runTests();
