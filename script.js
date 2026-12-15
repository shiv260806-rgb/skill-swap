"use strict";

// Demo members let you test learner and mentor workflows in one browser.
const DEMO_MEMBERS = [
 {id:"M001",name:"Alex Morgan"},{id:"M002",name:"Priya Sharma"},
 {id:"M003",name:"Daniel Kim"},{id:"M004",name:"Meera Iyer"},
 {id:"M005",name:"Lucas Chen"},{id:"M006",name:"Fatima Noor"},
 {id:"M007",name:"Rohan Das"},{id:"M008",name:"Sofia Garcia"},
 {id:"M009",name:"Arjun Patel"},{id:"M010",name:"Nina Williams"},
 {id:"M011",name:"Kabir Mehta"},{id:"M012",name:"Aisha Rahman"},
 {id:"M099",name:"Taylor Demo"}
];
const MEMBER_KEY = "sm_current_member_v3";
let CURRENT_MEMBER = DEMO_MEMBERS.find(m=>m.id===localStorage.getItem(MEMBER_KEY)) || DEMO_MEMBERS[0];
const STARTING_CREDITS = 10;
const KEYS = { offers:"sm_offers_v2", slots:"sm_slots_v2", bookings:"sm_bookings_v2", ledger:"sm_ledger_v2", ratings:"sm_ratings_v2" };
const $ = id => document.getElementById(id);
const uid = prefix => `${prefix}-${(crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`).toUpperCase()}`;
const addDays = (days, hour, minute=0) => { const d = new Date(); d.setDate(d.getDate()+days); d.setHours(hour,minute,0,0); return d.toISOString(); };

const seedOffers = [
 {id:"S101",title:"JavaScript Foundations",mentor:"Priya Sharma",mentorId:"M002",category:"Programming",level:"Beginner",duration:60,cost:3,rating:4.9,initials:"PS",tone:"lavender"},
 {id:"S102",title:"Build Your First Portfolio",mentor:"Daniel Kim",mentorId:"M003",category:"Web Development",level:"Beginner",duration:60,cost:4,rating:4.8,initials:"DK",tone:"peach"},
 {id:"S103",title:"UI Design Systems",mentor:"Alex Morgan",mentorId:"M001",category:"Design",level:"Intermediate",duration:60,cost:5,rating:4.9,initials:"AM",tone:"mint"},
 {id:"S104",title:"Social Media Strategy",mentor:"Meera Iyer",mentorId:"M004",category:"Marketing",level:"Intermediate",duration:30,cost:2,rating:4.7,initials:"MI",tone:"pink"},
 {id:"S105",title:"Speak With Confidence",mentor:"Lucas Chen",mentorId:"M005",category:"Communication",level:"Beginner",duration:30,cost:2,rating:4.8,initials:"LC",tone:"blue"},
 {id:"S106",title:"Python for Data Analysis",mentor:"Fatima Noor",mentorId:"M006",category:"Data Science",level:"Intermediate",duration:60,cost:5,rating:5.0,initials:"FN",tone:"mint"},
 {id:"S107",title:"Freelancing Essentials",mentor:"Rohan Das",mentorId:"M007",category:"Business",level:"Beginner",duration:30,cost:3,rating:4.6,initials:"RD",tone:"peach"},
 {id:"S108",title:"Portrait Photography",mentor:"Sofia Garcia",mentorId:"M008",category:"Photography",level:"Intermediate",duration:60,cost:4,rating:4.9,initials:"SG",tone:"pink"},
 {id:"S109",title:"Advanced Java OOP",mentor:"Arjun Patel",mentorId:"M009",category:"Programming",level:"Advanced",duration:60,cost:5,rating:4.8,initials:"AP",tone:"blue"},
 {id:"S110",title:"Responsive CSS Mastery",mentor:"Nina Williams",mentorId:"M010",category:"Web Development",level:"Intermediate",duration:30,cost:3,rating:4.7,initials:"NW",tone:"lavender"},
 {id:"S111",title:"Brand Identity Basics",mentor:"Kabir Mehta",mentorId:"M011",category:"Design",level:"Beginner",duration:30,cost:2,rating:4.5,initials:"KM",tone:"peach"},
 {id:"S112",title:"Machine Learning Concepts",mentor:"Aisha Rahman",mentorId:"M012",category:"Data Science",level:"Advanced",duration:60,cost:5,rating:4.9,initials:"AR",tone:"mint"},
 {id:"S113",title:"Product Photography on a Budget",mentor:"Sofia Garcia",mentorId:"M008",category:"Photography",level:"Beginner",duration:30,cost:1,rating:4.6,initials:"SG",tone:"pink"},
 {id:"S114",title:"Marketing Analytics",mentor:"Meera Iyer",mentorId:"M004",category:"Marketing",level:"Advanced",duration:60,cost:4,rating:4.8,initials:"MI",tone:"pink"}
];
const read = (key, fallback) => { try { const v=JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; } };
let offers = read(KEYS.offers, seedOffers);
let slots = read(KEYS.slots, null);
let bookings = read(KEYS.bookings, []);
let ledger = read(KEYS.ledger, null);
let ratings = read(KEYS.ratings, {});
let selectedOffer = null;
let toastTimer;

// Existing browser data from the first version is deliberately migrated to the new rules.
if (!Array.isArray(slots)) {
 slots = [];
 offers.forEach((offer, oi) => {
   const count = 3;
   for (let j=0;j<count;j++) slots.push({id:`${offer.id}-T${j+1}`,offerId:offer.id,startAt:addDays(1 + ((oi+j)%6), [10,13,16][j], 0),takenBy:(oi === 4 || oi === 7) ? "M099" : null});
 });
}
if (!Array.isArray(ledger)) ledger = [];
// Migrate legacy single-wallet entries to the original demo member.
ledger = ledger.map(t=>{
 const related=bookings.find(b=>b.id===t.bookingId);
 const inferred=t.type==="Earning" ? related?.mentorId : related?.memberId;
 return {...t,memberId:t.memberId || inferred || "M001"};
});
for (const member of DEMO_MEMBERS) {
 if (!ledger.some(t=>t.memberId===member.id && t.type==="Starting balance")) {
  ledger.push({id:uid("TX"),type:"Starting balance",date:new Date().toISOString(),amount:STARTING_CREDITS,session:"New member welcome credits",bookingId:null,memberId:member.id});
 }
}
function save(){
 // Persist every part of the marketplace state so bookings, wallet history,
 // ratings, new offers and released slots survive a page refresh.
 try {
  localStorage.setItem(KEYS.offers,JSON.stringify(offers));
  localStorage.setItem(KEYS.slots,JSON.stringify(slots));
  localStorage.setItem(KEYS.bookings,JSON.stringify(bookings));
  localStorage.setItem(KEYS.ledger,JSON.stringify(ledger));
  localStorage.setItem(KEYS.ratings,JSON.stringify(ratings));
 } catch (error) { console.error("Could not save marketplace data:",error); toast("Your browser could not save changes. Check available storage."); }
}
function balance(memberId=CURRENT_MEMBER.id){ return ledger.filter(t=>t.memberId===memberId).reduce((sum,t)=>sum+Number(t.amount),0); }
function walletLedgerIsConsistent(){return DEMO_MEMBERS.every(m=>Number.isFinite(balance(m.id)) && ledger.filter(t=>t.memberId===m.id).every(t=>Number.isFinite(Number(t.amount))));}
function moneyDate(iso){ return new Date(iso).toLocaleString([], {weekday:"short",month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}); }
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function slotsFor(offerId){const now=Date.now(),limit=now+7*24*60*60*1000;return slots.filter(s=>s.offerId===offerId && !s.takenBy && new Date(s.startAt).getTime()>now && new Date(s.startAt).getTime()<=limit).sort((a,b)=>new Date(a.startAt)-new Date(b.startAt));}
function own(offer){return offer.mentorId===CURRENT_MEMBER.id;}
function activeBookings(){return bookings.filter(b=>b.memberId===CURRENT_MEMBER.id && b.status==="Booked");}
function overlaps(startAt,duration,ignoreId=null){const a=new Date(startAt).getTime(), b=a+duration*60000;return activeBookings().some(s=>{if(s.id===ignoreId)return false;const x=new Date(s.startAt).getTime(),y=x+s.duration*60000;return a<y&&x<b;});}
function renderOffers(){
 const q=$("searchInput").value.trim().toLowerCase(),cat=$("categoryFilter").value,lvl=$("levelFilter").value,sort=$("sortSelect").value;
 let list=offers.filter(o=>(!q||o.title.toLowerCase().includes(q)||o.mentor.toLowerCase().includes(q))&&(!cat||o.category===cat)&&(!lvl||o.level===lvl));
 if(sort==="cost-asc")list.sort((a,b)=>a.cost-b.cost);if(sort==="cost-desc")list.sort((a,b)=>b.cost-a.cost);if(sort==="rating-desc")list.sort((a,b)=>b.rating-a.rating);if(sort==="rating-asc")list.sort((a,b)=>a.rating-b.rating);
 $("resultCount").textContent=`Showing ${list.length} of ${offers.length} skills`;$("totalOffers").textContent=`${offers.length}+`;
 $("emptyState").hidden=!!list.length;$("offerGrid").hidden=!list.length;
 $("offerGrid").innerHTML=list.map(o=>{const open=slotsFor(o.id).length,disabled=own(o)||open===0;let label=own(o)?"Your Own Offer":open===0?"Fully Booked":"Choose a time";
 return `<article class="offer-card"><div class="card-top"><span class="category-tag">${esc(o.category)}</span><span class="level-tag">${esc(o.level)}</span></div><h3 class="card-title">${esc(o.title)}</h3><div class="mentor-row"><div class="mentor-avatar ${esc(o.tone)}">${esc(o.initials)}</div><div><div class="mentor-name">${esc(o.mentor)}</div><div class="mentor-caption">Skill mentor</div></div><div class="rating"><span class="star">★</span>${Number(o.rating).toFixed(1)}</div></div><div class="card-meta"><div><div class="meta-label">DURATION</div><div class="meta-value">${o.duration} minutes</div></div><div><div class="meta-label">CREDIT COST</div><div class="meta-value cost">✦ ${o.cost} credits</div></div></div><div class="slots-row"><span class="slots-label">Availability</span><span class="slots-value ${open===0?"none":open<=2?"low":""}">${open===0?"Fully Booked":`${open} open ${open===1?"slot":"slots"}`}</span></div><div class="card-actions"><button class="button button-primary book-button" data-book="${esc(o.id)}" ${disabled?"disabled":""}>${label}${disabled?"":" <span>→</span>"}</button></div></article>`;}).join("");
 const active=[q?`Search: ${q}`:"",cat,lvl,sort!=="recommended"?$("sortSelect").selectedOptions[0].text:""] .filter(Boolean);$("activeFilters").hidden=!active.length;$("filterSummary").textContent=active.join(" · ");
}
function openBooking(id){const o=offers.find(x=>x.id===id);if(!o)return;if(own(o))return toast("You cannot book your own offer.");if(balance()<o.cost)return toast("Not enough credits. Complete a session to earn credits or choose a lower-cost session.");if(activeBookings().length>=3)return toast("You already have 3 active bookings.");
 const available=slotsFor(id);if(!available.length)return toast("This offer is fully booked. Please choose another skill.");selectedOffer=id;$("modalTitle").textContent="Choose your session time";$("modalDetails").innerHTML=`<div class="detail-line"><span>Skill</span><strong>${esc(o.title)}</strong></div><div class="detail-line"><span>Mentor</span><strong>${esc(o.mentor)}</strong></div><div class="detail-line"><span>Duration</span><strong>${o.duration} minutes</strong></div><label class="slot-picker-label" for="slotSelect">Available times (next 7 days)</label><select id="slotSelect" class="slot-select">${available.map(s=>`<option value="${s.id}">${moneyDate(s.startAt)}</option>`).join("")}</select>`;$("modalCost").textContent=`${o.cost} credits`;$ ("modalError").textContent="";$("bookingModal").hidden=false;}
function addTransaction(type,amount,session,bookingId,memberId=CURRENT_MEMBER.id){
 // One transaction of each lifecycle type per booking prevents duplicate charges,
 // refunds or mentor earnings if a handler is triggered more than once.
 if(bookingId && ledger.some(t=>t.bookingId===bookingId && t.type===type)) return false;
 ledger.push({id:uid("TX"),type,date:new Date().toISOString(),amount,session,bookingId,memberId});
 return true;
}
function confirmBooking(){const o=offers.find(x=>x.id===selectedOffer);const slot=slots.find(s=>s.id===$("slotSelect")?.value);if(!o||!slot)return bookingError("Please choose an available time.");if(own(o))return bookingError("You cannot book your own offer.");if(slot.takenBy)return bookingError("That slot has already been taken. Please choose another time.");if(new Date(slot.startAt)<=new Date())return bookingError("That slot has already started or passed.");if(new Date(slot.startAt).getTime()>Date.now()+7*24*60*60*1000)return bookingError("Bookings are limited to the next 7 days.");if(balance()<o.cost)return bookingError("You do not have enough credits.");if(activeBookings().length>=3)return bookingError("You can have at most 3 active bookings.");if(overlaps(slot.startAt,o.duration))return bookingError("This session overlaps another booked session.");
 const bookingId=uid("BOOK");slot.takenBy=CURRENT_MEMBER.id;const booking={id:bookingId,offerId:o.id,memberId:CURRENT_MEMBER.id,title:o.title,mentor:o.mentor,mentorId:o.mentorId,duration:o.duration,cost:o.cost,startAt:slot.startAt,slotId:slot.id,status:"Booked",createdAt:new Date().toISOString(),rated:false};bookings.unshift(booking);addTransaction("Booking",-o.cost,o.title,bookingId);save();closeModal();renderAll();toast(`Booking confirmed! ID: ${bookingId}`);}
function bookingError(msg){$("modalError").textContent=msg;}function closeModal(){$("bookingModal").hidden=true;selectedOffer=null;}
function cancelSession(id){
 const b=bookings.find(x=>x.id===id);
 if(!b||b.memberId!==CURRENT_MEMBER.id||b.status!=="Booked")return toast("Only a Booked session can be cancelled.");
 const hours=(new Date(b.startAt)-Date.now())/3600000;
 if(hours<=0)return toast("This session has already started or passed.");
 // At least 2 hours: full refund. Less than 2 hours: half, rounded down.
 const refund=hours>=2?b.cost:Math.floor(b.cost/2);
 b.status="Cancelled";
 const slot=slots.find(s=>s.id===b.slotId);
 if(slot)slot.takenBy=null; // make the slot bookable again
 addTransaction("Refund",refund,b.title,b.id);
 save();renderAll();toast(`Session cancelled. ${refund} credit${refund===1?"":"s"} refunded.`);
}
function completeMentorBooking(id){
 const b=bookings.find(x=>x.id===id);
 if(!b || b.mentorId!==CURRENT_MEMBER.id) return;
 if(b.status!=="Booked") return toast("Only Booked sessions can be completed.");
 if(new Date(b.startAt).getTime()>Date.now()) return toast("You can complete this session only after its start time.");
 b.status="Completed";
 if(!ledger.some(t=>t.type==="Earning" && t.bookingId===b.id && t.memberId===b.mentorId)) addTransaction("Earning",b.cost,b.title,b.id,b.mentorId);
 save();renderAll();toast(`Session completed. ${b.cost} credits added to your wallet.`);
}
function createOffer(event){
 event.preventDefault();
 const title=$("newTitle").value.trim(),category=$("newCategory").value,level=$("newLevel").value,duration=Number($("newDuration").value),cost=Number($("newCost").value),rawSlot=$("newSlot").value;
 const startAt=rawSlot?new Date(rawSlot):null,now=Date.now(),limit=now+7*24*60*60*1000;
 if(!title||!category||!level||![30,60].includes(duration)||!Number.isInteger(cost)||cost<1||cost>5||!rawSlot||!startAt||Number.isNaN(startAt.getTime())) return toast("Please complete every field with valid values.");
 if(startAt.getTime()<=now||startAt.getTime()>limit) return toast("Your first slot must be in the future and within the next 7 days.");
 const id=uid("SKILL"),initials=CURRENT_MEMBER.name.split(/\s+/).map(x=>x[0]).join("").slice(0,2).toUpperCase();
 offers.push({id,title,mentor:CURRENT_MEMBER.name,mentorId:CURRENT_MEMBER.id,category,level,duration,cost,rating:0,initials,tone:"lavender"});
 slots.push({id:uid("SLOT"),offerId:id,startAt:startAt.toISOString(),takenBy:null});
 save();$("offerForm").reset();$("newDuration").value="30";$("newCost").value="1";renderAll();toast("Your skill offer is now published.");
}
function renderMentorDesk(){
 const mine=offers.filter(o=>o.mentorId===CURRENT_MEMBER.id);
 $("mentorOfferCount").textContent=`${mine.length} offers`;
 $("mentorOfferList").innerHTML=mine.length?mine.map(o=>{const future=slots.filter(s=>s.offerId===o.id&&!s.takenBy&&new Date(s.startAt)>new Date()).sort((a,b)=>new Date(a.startAt)-new Date(b.startAt));return `<article class="mentor-offer-row"><div><strong>${esc(o.title)}</strong><small>${esc(o.category)} · ${esc(o.level)} · ${o.duration} min · ${o.cost} credits</small></div><span>${future.length} open slot${future.length===1?"":"s"}</span></article>`;}).join(""):'<p class="empty-mentor">You have not published an offer yet.</p>';
 const mineBookings=bookings.filter(b=>b.mentorId===CURRENT_MEMBER.id).sort((a,b)=>new Date(a.startAt)-new Date(b.startAt));
 $("mentorBookingCount").textContent=`${mineBookings.length} bookings`;
 $("mentorBookingList").innerHTML=mineBookings.length?mineBookings.map(b=>`<article class="mentor-booking-row"><div class="mentor-booking-main"><strong>${esc(b.title)}</strong><small>Learner: ${esc(b.memberId)} · Booking ID: ${esc(b.id)}</small><span>${moneyDate(b.startAt)} · ${b.cost} credits</span></div><span class="status-pill ${b.status.toLowerCase()}">${b.status}</span>${b.status==="Booked"?`<button class="button button-primary mentor-complete" data-complete="${esc(b.id)}" ${new Date(b.startAt)>new Date()?"disabled title='Available after session start'":""}>Mark completed</button>`:""}</article>`).join(""):'<p class="empty-mentor">No one has booked your offers yet.</p>';
}
function rateSession(id,value){
 const b=bookings.find(x=>x.id===id);
 if(!b||b.memberId!==CURRENT_MEMBER.id||b.status!=="Completed"||b.rated)return toast("Only completed sessions can be rated, and each session can be rated once.");
 const v=Number(value);if(!Number.isInteger(v)||v<1||v>5)return;
 ratings[b.offerId]=ratings[b.offerId]||[];ratings[b.offerId].push(v);
 const o=offers.find(x=>x.id===b.offerId);
 if(o){
  // Preserve the offer's seeded average as one initial rating, then include new votes.
  if(!Number.isFinite(o.ratingBaseCount)){o.ratingBase=Number(o.rating)||0;o.ratingBaseCount=1;}
  const baseCount=o.ratingBaseCount;
  const votes=ratings[b.offerId];
  o.rating=((Number(o.ratingBase)||0)*baseCount+votes.reduce((a,n)=>a+n,0))/(baseCount+votes.length);
 }
 b.rated=true;save();renderAll();toast("Thanks! Your rating has been saved.");
}
function renderSessions(){const mine=bookings.filter(b=>b.memberId===CURRENT_MEMBER.id);$("bookingCount").textContent=mine.length;$("sessionList").innerHTML=mine.length?mine.map(b=>`<article class="session-item"><div class="session-main"><strong>${esc(b.title)}</strong><span>${esc(b.mentor)} · ${b.duration} minutes</span><small>Booking ID: ${esc(b.id)}</small></div><div class="session-time">${moneyDate(b.startAt)}</div><div class="session-cost">${b.cost} credits</div><span class="status-pill ${b.status.toLowerCase()}">${b.status}</span><div class="session-actions">${b.status==="Booked"?`<button class="text-button" data-cancel="${b.id}">Cancel session</button>`:b.status==="Completed"&&!b.rated?`<label class="rate-control">Rate <select data-rate="${b.id}"><option value="">Choose</option><option>1</option><option>2</option><option>3</option><option>4</option><option>5</option></select> ★</label>`:b.rated?'<span class="rated-note">Rated ✓</span>':""}</div></article>`).join(""):'<div class="no-bookings">No sessions yet. Book a skill to see it here.</div>';}
function renderLedger(){const sorted=ledger.filter(t=>t.memberId===CURRENT_MEMBER.id).sort((a,b)=>new Date(b.date)-new Date(a.date));$("ledgerList").innerHTML=sorted.map(t=>`<div class="ledger-row"><div><strong>${esc(t.type)}</strong><span>${esc(t.session)}</span><small>${moneyDate(t.date)}</small></div><b class="${t.amount>=0?"positive":"negative"}">${t.amount>0?"+":""}${t.amount} credits</b></div>`).join("");}
function renderAll(){const total=balance();$("memberSelect").value=CURRENT_MEMBER.id;if(!walletLedgerIsConsistent())console.error("Wallet/ledger integrity check failed.");$("creditBalance").textContent=total;$("walletBalance").textContent=total;renderOffers();renderSessions();renderLedger();renderMentorDesk();}
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("show"),3600);}
function clearFilters(){$("searchInput").value="";$("categoryFilter").value="";$("levelFilter").value="";$("sortSelect").value="recommended";renderOffers();}
$("offerGrid").addEventListener("click",e=>{const b=e.target.closest("[data-book]");if(b&&!b.disabled)openBooking(b.dataset.book);});
["searchInput","categoryFilter","levelFilter","sortSelect"].forEach(id=>$(id).addEventListener(id==="searchInput"?"input":"change",renderOffers));
$("clearFilters").addEventListener("click",clearFilters);$("emptyReset").addEventListener("click",clearFilters);$("confirmBooking").addEventListener("click",confirmBooking);$("cancelBooking").addEventListener("click",closeModal);$("modalClose").addEventListener("click",closeModal);$("bookingModal").addEventListener("click",e=>{if(e.target===$("bookingModal"))closeModal();});
$("sessionList").addEventListener("click",e=>{const b=e.target.closest("[data-cancel]");if(b)cancelSession(b.dataset.cancel);});$("sessionList").addEventListener("change",e=>{if(e.target.matches("[data-rate]")){rateSession(e.target.dataset.rate,e.target.value);}});
$("offerForm").addEventListener("submit",createOffer);
$("mentorBookingList").addEventListener("click",e=>{const b=e.target.closest("[data-complete]");if(b&&!b.disabled)completeMentorBooking(b.dataset.complete);});
$("profileButton").addEventListener("click",()=>toast(`Signed in as ${CURRENT_MEMBER.name} · Demo member ${CURRENT_MEMBER.id}`));
$("memberSelect").addEventListener("change",e=>{
 const next=DEMO_MEMBERS.find(m=>m.id===e.target.value);if(!next)return;
 CURRENT_MEMBER=next;localStorage.setItem(MEMBER_KEY,next.id);closeModal();renderAll();
 toast(`Switched demo member to ${next.name}.`);
});$("mentorNav").addEventListener("click",()=>$ ("mentor-desk").scrollIntoView({behavior:"smooth"}));$("bookingsNav").addEventListener("click",()=>$("my-bookings").scrollIntoView({behavior:"smooth"}));$("walletNav").addEventListener("click",()=>$("wallet").scrollIntoView({behavior:"smooth"}));
$("sortSelect").value="recommended";save();renderAll();
