
"use strict";
/* ================= Supabase backend configuration =================
   Parent/owner: paste the Supabase Project URL and the anon/publishable key
   below after creating the project and running supabase/schema.sql.
   The anon/publishable key is public-safe ONLY with the RLS policies in
   schema.sql. NEVER put a service-role/secret key in this file.
   Leave both empty for local demo mode (teacher-safe, data in browser). */
var SUPABASE_URL="https://hsxjrmbzhwyegfebysfr.supabase.co";
var SUPABASE_ANON_KEY="sb_publishable_1Ww3Wo8a4xPewqiJDHuSBA_cgOSeYZs";
var UIU_COORDS={lat:23.798038,lng:90.449842};
var AREA_COORDS={"Bashundhara R/A":{lat:23.8025,lng:90.4435},"Vatara":{lat:23.8085,lng:90.4470},"Notun Bazar":{lat:23.7930,lng:90.4335},"Aftabnagar":{lat:23.7820,lng:90.4370},"Merul":{lat:23.7800,lng:90.4300},"Badda":{lat:23.7950,lng:90.4200},"Satarkul":{lat:23.8050,lng:90.4550}};
var LISTING_COORDS={1:[23.8025,90.4435],2:[23.8085,90.4470],3:[23.7930,90.4335],4:[23.8015,90.4458],5:[23.8090,90.4440],6:[23.8040,90.4425],7:[23.7900,90.4320],8:[23.8120,90.4420],9:[23.8030,90.4438],10:[23.7820,90.4370],11:[23.7950,90.4200],12:[23.7800,90.4300]};
function haversineKm(a,b,c,d){var R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180;var h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)*Math.sin(y/2);return 2*R*Math.asin(Math.sqrt(h))}
function coordsOf(l){var la=parseFloat(l&&l.lat),ln=parseFloat(l&&l.lng);if(isFinite(la)&&isFinite(ln)&&la>=-90&&la<=90&&ln>=-180&&ln<=180&&!(la===0&&ln===0))return{lat:la,lng:ln};var c=l&&LISTING_COORDS[l.id];if(c)return{lat:c[0],lng:c[1]};return AREA_COORDS[l&&l.area]||UIU_COORDS}
function ensureListingCoords(){LISTINGS.forEach(function(l){var c=coordsOf(l);l.lat=c.lat;l.lng=c.lng;if(LISTING_COORDS[l.id])l.dist=Math.round(haversineKm(UIU_COORDS.lat,UIU_COORDS.lng,c.lat,c.lng)*10)/10;if(!l.ownerEmail&&l.id<=12)l.ownerEmail="demo-owner"})}
function backendConfigured(){return !!(SUPABASE_URL&&SUPABASE_ANON_KEY)}
function isDemoOwner(){return state.currentEmail==="demo-owner"}
function isDemoStudent(){return state.currentEmail==="demo-student"}
function appIsMine(a){if(typeof sbUser!=="undefined"&&sbUser&&a.studentId)return idEq(a.studentId,sbUser.id);if(a.studentEmail&&state.currentEmail)return a.studentEmail===state.currentEmail;return a.student===PEOPLE.student.name}
function landlordApps(){var ids={};myListings().forEach(function(l){ids[l.id]=true;if(l.backendId)ids[l.backendId]=true});return state.applications.filter(function(a){return ids[a.listingId]||(a.ownerId&&typeof sbUser!=="undefined"&&sbUser&&idEq(a.ownerId,sbUser.id))||(a.ownerEmail&&state.currentEmail&&a.ownerEmail===state.currentEmail)})}
function visibleRentalPosts(){if(state.role==="admin"||isDemoOwner())return rentalPosts();return rentalPosts().filter(function(r){return r.reviewerEmail&&r.reviewerEmail===state.currentEmail})}

/* ============ UIU Rent (UIU Rent) — frontend project ============ */
var IMGS={single:"assets/single-room.jpg",shared:"assets/shared-room.jpg",mess:"assets/mess.jpg",login:"assets/hero-login.jpg"};
/* Public listings so guests can browse and students can apply. Every listing shows
   who posted it and who the landlord is. Ratings/views/saves all appear as activity happens. */
var LISTINGS=[
 {id:1,beds:1,baths:1,name:"Bashundhara Garden Studio",cat:"Single room",dist:0.8,area:"Bashundhara R/A",price:8500,deposit:8500,extra:"Wi-Fi ৳ 500/mo",img:"assets/listing-01-bashundhara-garden-studio.jpg",gallery:["assets/listing-01-bashundhara-garden-studio.jpg","assets/bathroom-1.jpg","assets/bedroom-3.jpg"],alt:"Furnished single bedroom with a green bedspread, study desk and chair by the window",opens:"1 January 2027",landlord:"Farhana Ahmed",verified:true,status:"Published",featured:true,fac:["Wi-Fi","Furnished","Attached bath","Study desk","Lift"],about:"A furnished single room with a study desk and attached bath in Bashundhara R/A, 0.8 km from campus. Quiet building, mostly UIU students.",rules:["No smoking inside","Guests until 10 PM","Keep shared areas clean"]},
 {id:2,beds:2,baths:1,name:"Vatara Shared Flat",cat:"Shared",dist:1.2,area:"Vatara",price:6000,deposit:6000,extra:"Utilities shared",img:"assets/listing-02-vatara-shared-flat.jpg",gallery:["assets/listing-02-vatara-shared-flat.jpg","assets/kitchen-1.jpg","assets/living-room-1.jpg"],alt:"Shared student bedroom with an orange bedspread and a study desk",opens:"1 January 2027",landlord:"Farhana Ahmed",verified:true,status:"Published",featured:true,fac:["Wi-Fi","Shared kitchen","Balcony","Furnished"],about:"A bright shared flat in Vatara with a shared kitchen and balcony, 1.2 km from campus. Ideal if you want to split costs with a flatmate.",rules:["Shared cleaning rota","No loud music after 11 PM"]},
 {id:3,beds:4,baths:2,name:"Notun Bazar Student Mess",cat:"Mess",dist:1.8,area:"Notun Bazar",price:4800,deposit:3000,extra:"Meals ৳ 3,500/mo (optional)",img:"assets/listing-03-notun-bazar-student-mess.jpg",gallery:["assets/listing-03-notun-bazar-student-mess.jpg","assets/dining-1.jpg","assets/bathroom-2.jpg"],alt:"Student mess room with several beds and green bedding",opens:"1 January 2027",landlord:"Arif Chowdhury",verified:true,status:"Published",featured:false,fac:["Meals available","Wi-Fi","Security","Shared rooms","Water filter"],about:"A friendly student mess in Notun Bazar with meals available, Wi-Fi and security, 1.8 km from campus.",rules:["Meal booking a day ahead","Gate closes 11:30 PM"]},
 {id:4,beds:2,baths:2,name:"Bashundhara Sky Apartment",cat:"Apartment",dist:0.6,area:"Bashundhara R/A",price:16000,deposit:32000,extra:"Service charge ৳ 2,000/mo",img:"assets/listing-04-bashundhara-sky-apartment.jpg",gallery:["assets/listing-04-bashundhara-sky-apartment.jpg","assets/kitchen-2.jpg","assets/bedroom-1.jpg"],alt:"Bright apartment living space with large windows",opens:"1 February 2027",landlord:"Farhana Ahmed",verified:true,status:"Published",featured:true,fac:["Wi-Fi","Furnished","Lift","Generator","Parking","Attached bath"],about:"A two-bedroom apartment on the 7th floor, six minutes' walk from UIU. Great for two or three students sharing.",rules:["Family/student tenants only","No subletting without notice"]},
 {id:5,beds:1,baths:1,name:"Vatara Cozy Sublet",cat:"Sublet",dist:1.4,area:"Vatara",price:7500,deposit:5000,extra:"All bills included",img:"assets/listing-05-vatara-cozy-sublet.jpg",gallery:["assets/listing-05-vatara-cozy-sublet.jpg","assets/living-room-2.jpg","assets/kitchen-3.jpg"],alt:"Cozy sublet bedroom with desk and window light",opens:"15 January 2027",landlord:"Rafiq Islam",verified:false,status:"Published",featured:false,fac:["Wi-Fi","Furnished","Bills included"],about:"Sublet for one semester while the tenant is on exchange. Furnished room in a calm Vatara lane, bills included.",rules:["Semester sublet only","Keep furniture as found"]},
 {id:6,beds:2,baths:1,name:"Bashundhara Room for Two",cat:"Shared",dist:1.0,area:"Bashundhara R/A",price:5500,deposit:5500,extra:"Wi-Fi included",img:"assets/listing-06-bashundhara-room-for-two.jpg",gallery:["assets/listing-06-bashundhara-room-for-two.jpg","assets/dining-2.jpg","assets/bathroom-3.jpg"],alt:"Shared room with two beds and study desks",opens:"1 January 2027",landlord:"Farhana Ahmed",verified:true,status:"Published",featured:false,fac:["Wi-Fi","Furnished","Study desk","Shared kitchen"],about:"One seat in a two-person room near the Bashundhara gate. Bring a roommate or we will match you with another UIU student.",rules:["Study hours respected after 10 PM"]},
 {id:7,beds:4,baths:2,name:"Notun Bazar Single Seat",cat:"Mess",dist:2.0,area:"Notun Bazar",price:4200,deposit:2000,extra:"Meals optional",img:"assets/listing-07-notun-bazar-single-seat.jpg",gallery:["assets/listing-07-notun-bazar-single-seat.jpg","assets/listing-11-badda-student-mess.jpg","assets/dining-3.jpg"],alt:"Mess room seat with bed, shelf and shared study table",opens:"Now",landlord:"Arif Chowdhury",verified:true,status:"Published",featured:false,fac:["Wi-Fi","Security","Shared rooms"],about:"Budget-friendly single seat in a well-run mess. Rickshaw to UIU in about ten minutes.",rules:["Gate closes 11:30 PM"]},
 {id:8,beds:3,baths:2,name:"Vatara Family Apartment",cat:"Apartment",dist:1.6,area:"Vatara",price:14000,deposit:28000,extra:"Gas + water included",img:"assets/listing-08-vatara-family-apartment.jpg",gallery:["assets/listing-08-vatara-family-apartment.jpg","assets/bedroom-2.jpg","assets/dining-4.jpg"],alt:"Spacious apartment interior with sofa and dining area",opens:"1 February 2027",landlord:"Rafiq Islam",verified:false,status:"Paused",featured:false,fac:["Furnished","Balcony","Shared kitchen","Parking"],about:"Three-room apartment suited to a small group of senior students. Currently paused while repainting.",rules:["Maximum 4 tenants"]},
 {id:9,beds:1,baths:1,name:"Bashundhara Studio Sublet",cat:"Sublet",dist:0.9,area:"Bashundhara R/A",price:9500,deposit:9500,extra:"Wi-Fi ৳ 500/mo",img:"assets/listing-09-bashundhara-studio-sublet.jpg",gallery:["assets/listing-09-bashundhara-studio-sublet.jpg","assets/bathroom-1.jpg","assets/living-room-3.jpg"],alt:"Studio room with bed, desk and attached bath",opens:"1 January 2027",landlord:"Farhana Ahmed",verified:true,status:"Published",featured:false,fac:["Wi-Fi","Furnished","Attached bath","Lift"],about:"Self-contained studio sublet for the spring semester, under a kilometre from campus.",rules:["No parties","Deposit returned after inspection"]},
 {id:10,beds:2,baths:1,name:"Aftabnagar Shared Room",cat:"Shared",dist:2.4,area:"Aftabnagar",price:5200,deposit:5200,extra:"Wi-Fi included",img:"assets/listing-10-aftabnagar-shared-room.jpg",gallery:["assets/listing-10-aftabnagar-shared-room.jpg","assets/kitchen-1.jpg","assets/balcony-building.jpg"],alt:"Shared room with two beds and desks in Aftabnagar",opens:"1 January 2027",landlord:"Shirin Akter",verified:true,status:"Published",featured:false,fac:["Wi-Fi","Furnished","Shared kitchen","Security"],about:"One seat in a shared room in Aftabnagar, about 2.4 km from UIU — rickshaw or a short bus ride to campus.",rules:["Quiet after 11 PM","Shared cleaning rota"]},
 {id:11,beds:6,baths:2,name:"Badda Student Mess",cat:"Mess",dist:3.1,area:"Badda",price:4000,deposit:2000,extra:"Meals ৳ 3,000/mo (optional)",img:"assets/listing-11-badda-student-mess.jpg",gallery:["assets/listing-11-badda-student-mess.jpg","assets/dining-1.jpg","assets/building-exterior.jpg"],alt:"Mess room with shared beds in Badda",opens:"Now",landlord:"Kamrul Hasan",verified:true,status:"Published",featured:false,fac:["Meals available","Wi-Fi","Security","Water filter"],about:"Budget mess seat in Badda with meals available and a direct bus route toward UIU.",rules:["Gate closes 11:30 PM","Meal booking a day ahead"]},
 {id:12,beds:1,baths:1,name:"Merul Single Room",cat:"Single room",dist:2.8,area:"Merul",price:7000,deposit:7000,extra:"Bills shared",img:"assets/listing-12-merul-single-room.jpg",gallery:["assets/listing-12-merul-single-room.jpg","assets/bedroom-1.jpg","assets/living-room-1.jpg"],alt:"Single room with study desk in Merul",opens:"15 January 2027",landlord:"Shirin Akter",verified:true,status:"Published",featured:false,fac:["Wi-Fi","Furnished","Study desk","Balcony"],about:"Quiet single room in Merul with a balcony, 2.8 km from campus. Good for senior students who want their own space.",rules:["No smoking inside","Guests until 10 PM"]}
];
var AREAS=[
 {name:"Bashundhara R/A",dist:"0.8 km from UIU",color:"#1B4436",note:"0.8 km from UIU"},
 {name:"Vatara",dist:"1.2 km from UIU",color:"#8FAE7C",note:"1.2 km from UIU"},
 {name:"Notun Bazar",dist:"1.8 km from UIU",color:"#F2A03D",note:"1.8 km from UIU"},
 {name:"Aftabnagar",dist:"2.4 km from UIU",color:"#5B8C5A",note:"2.4 km from UIU"},
 {name:"Merul",dist:"2.8 km from UIU",color:"#7A6FA0",note:"2.8 km from UIU"},
 {name:"Badda",dist:"3.1 km from UIU",color:"#B3402A",note:"3.1 km from UIU"}
];
var CAT_COLORS={"Single room":"#1B4436","Shared":"#2A7F62","Mess":"#F2A03D","Sublet":"#7A6FA0","Apartment":"#B3402A"};
var PEOPLE={
 student:{name:"Tania Noor",initials:"TN",role:"Student",badge:"Verified student"},
 landlord:{name:"Farhana Ahmed",initials:"FA",role:"Landlord",badge:"Verified landlord"},
 admin:{name:"UIU Admin",initials:"UA",role:"Admin",badge:"Administrator"},
 guest:{name:"Guest",initials:"G",role:"Guest",badge:"Browse only"}
};
/* Demo owner: NO password/hash in this file. In demo mode (no backend
   configured) the Owner login page offers a one-tap demo owner button;
   with a backend configured, owner login is real Supabase auth only. */
var OWNER_EMAIL="mainuddinshakib05@gmail.com";
var ownerLoginBusy=false;
function isOwnerEmail(email){return String(email||"").trim().toLowerCase()===OWNER_EMAIL}
function verifyOwnerPassword(password){return Promise.resolve(false)}
var state={
 role:"guest",view:"home",loginChoice:"student",authPending:backendConfigured(),menuOpen:false,accountMenuOpen:false,authMsg:"",authMsgKind:"",contactMsg:"",loadingView:"",roomFilter:{area:"",budget:"",type:""},mapQ:"",mapMin:"",mapMax:"",visits:1,entered:{},
 detailId:1,detailImg:0,slot:"",
 filters:{q:"",area:"",cat:"",minRent:"",maxRent:"",maxDist:"",fac:"",avail:"",availability:""},sort:"newest",
 saved:[],compare:[],recent:[],alerts:[],accounts:{},currentEmail:"",forgotEmail:"",
 mapSel:1,mapZoom:1,mapBand:5,period:"Last 30 days",
 applications:[
  {id:9001,listingId:2,student:"Tania Noor",sid:"011 242 0XX",dept:"CSE",phone:"+880 17XX-XXXXXX",submitted:"18 December 2026",moveIn:"1 January 2027",status:"Pending",msg:"I am a CSE student looking for a quiet shared room near UIU.",reason:"",confirmed:false},
  {id:9002,listingId:4,student:"Tania Noor",sid:"011 242 0XX",dept:"CSE",phone:"+880 17XX-XXXXXX",submitted:"25 November 2026",moveIn:"1 December 2026",status:"Approved",msg:"Two classmates and I would like to rent the apartment together.",reason:"",confirmed:true},
  {id:9003,listingId:6,student:"Tania Noor",sid:"011 242 0XX",dept:"CSE",phone:"+880 17XX-XXXXXX",submitted:"5 December 2026",moveIn:"1 January 2027",status:"Rejected",msg:"Looking for one seat in a shared room.",reason:"The seat was filled by an earlier applicant.",confirmed:false}],
 maint:[{id:9101,issue:"Kitchen tap is leaking",cat:"Plumbing",priority:"Normal",photo:"",property:"Bashundhara Sky Apartment",tenant:"Tania Noor",updated:"19 December 2026",status:"In Progress",notes:["Submitted by tenant","Owner booked a plumber for Saturday morning."]}],
 offers:[],convs:[{id:9201,userName:"Tania Noor",ownerName:"Farhana Ahmed",context:"Vatara Shared Flat · Owner: Farhana Ahmed",listingId:2,msgs:[{who:"Tania Noor",role:"student",time:"Yesterday",text:"Assalamu alaikum, is the shared room still available for January?"},{who:"Farhana Ahmed",role:"landlord",time:"Yesterday",text:"Wa alaikum assalam. Yes, one seat is available. You can visit this Saturday."}],unread:{student:0,landlord:0}}],convSel:9201,
 notifs:[
  {id:9301,to:"student",user:"Tania Noor",icon:"📩",kind:"Application approved",text:"Your application for Bashundhara Sky Apartment was approved.",time:"2 days ago",read:false,go:"student-apps"},
  {id:9302,to:"student",user:"Tania Noor",icon:"💬",kind:"New message",text:"Farhana Ahmed replied about Vatara Shared Flat.",time:"Yesterday",read:false,go:"messages"},
  {id:9303,to:"landlord",user:"Farhana Ahmed",icon:"📩",kind:"Rental application",text:"Tania Noor applied for Vatara Shared Flat.",time:"Yesterday",read:false,go:"landlord-requests"},
  {id:9304,to:"landlord",user:"Farhana Ahmed",icon:"🛡",kind:"Rental verification",text:"Tania Noor submitted a rental post for verification.",time:"Today",read:false,go:"landlord-verify"}],
 feedback:[{id:9401,from:"Tania Noor",role:"Student",category:"General",stars:5,msg:"Distance and rent filters make it easy to shortlist rooms near UIU.",time:"Yesterday"}],
 ratings:[{id:9501,listingId:1,user:"Nafis Hasan",property:5,owner:5,comment:"Clean room, helpful owner and an easy walk to campus.",time:"Last week"},{id:9502,listingId:2,user:"Maliha Hasan",property:4,owner:5,comment:"Good value for money and a friendly flatmate.",time:"Last week"}],
 reports:[],paidApps:{},
 activity:["UIU Rent is live for students and landlords near UIU.","Tania Noor applied for Vatara Shared Flat.","Bashundhara Sky Apartment application approved."],
 posts:[
  {id:1,author:"Nafis Hasan",initials:"NH",authorRole:"Student",verified:true,type:"Roommate wanted",time:"2 hours ago",text:"Looking for a roommate to share a two-person room in Bashundhara from January. Budget around ৳ 5,500 each. I study late but keep things tidy.",likes:0,liked:false,comments:[],mine:false},
  {id:2,author:"Sabbir Rahman",initials:"SR",authorRole:"Student",verified:true,type:"Rental advice",time:"Yesterday",text:"Tip for new students: always visit the room in the evening before paying a deposit — you will hear the real noise level and check the water pressure.",likes:0,liked:false,comments:[],mine:false},
  {id:3,author:"UIU Admin",initials:"UA",authorRole:"Admin",verified:true,type:"Announcement",time:"Today",text:"Welcome to the new UIU Rent. Log in as a Student to apply for rent and post what you need, or as a Landlord to list your property and answer requests.",likes:0,liked:false,comments:[],mine:false},
  {id:4,author:"Maliha Hasan",initials:"MH",authorRole:"Student",verified:false,type:"Accommodation wanted",time:"3 days ago",text:"Looking for a shared room near UIU. Budget ৳ 4,000–6,000. Move-in from January. Prefer a furnished room with Wi-Fi.",likes:0,liked:false,comments:[],mine:false}
 ],
 postFilter:"All",commentOpen:0,
 roommates:[
  {id:1,name:"Nafis Hasan",initials:"NH",verified:true,budget:"৳ 5,000–6,500",area:"Bashundhara R/A",type:"Shared",moveIn:"1 January 2027",need:1,study:"Late-night study",clean:"Tidy",smoke:"Non-smoker",status:"Approved",photo:"assets/listing-06-bashundhara-room-for-two.jpg",avatar:"",about:"3rd-year CSE. Quiet on weekdays, football on Fridays."},
  {id:2,name:"Maliha Hasan",initials:"MH",verified:false,budget:"৳ 4,000–6,000",area:"Vatara",type:"Shared / Mess",moveIn:"1 January 2027",need:2,study:"Early riser",clean:"Very tidy",smoke:"Non-smoker",status:"Approved",photo:"assets/listing-02-vatara-shared-flat.jpg",avatar:"",about:"First-year BBA, new to Dhaka. Looking for friendly flatmates."},
  {id:3,name:"Ariful Islam",initials:"AI",verified:true,budget:"৳ 7,000–9,500",area:"Bashundhara R/A",type:"Apartment share",moveIn:"1 February 2027",need:2,study:"Library mostly",clean:"Relaxed",smoke:"Non-smoker",status:"Approved",photo:"assets/listing-09-bashundhara-sky-apartment.jpg",avatar:"",about:"Final-year EEE. Want to split the Sky Apartment three ways."}
 ],
 roomReq:{},incomingRoom:[],roommateImg:"",dataLoading:{},
 wanted:[
  {id:1,author:"Maliha Hasan",initials:"MH",verified:false,title:"Shared room near UIU",budget:"৳ 4,000–6,000",area:"Vatara / Notun Bazar",type:"Shared",moveIn:"January 2027",need:1,prefs:"Furnished, Wi-Fi, female flatmates preferred",status:"Open",mine:false},
  {id:2,author:"Imran Chowdhury",initials:"IC",verified:true,title:"Single room for spring semester",budget:"৳ 8,000–10,000",area:"Bashundhara R/A",type:"Single room / Sublet",moveIn:"January 2027",need:0,prefs:"Attached bath, study desk, quiet building",status:"Open",mine:false},
  {id:3,author:"Nafis Hasan",initials:"NH",verified:true,title:"Mess seat with meals",budget:"৳ 4,000–5,000",area:"Notun Bazar",type:"Mess",moveIn:"January 2027",need:0,prefs:"Meals available, security, Wi-Fi",status:"Open",mine:false}
 ],
 categories:[
  {name:"Single room",active:true,desc:"A private room for an individual tenant."},
  {name:"Shared",active:true,desc:"A room or flat shared with other tenants."},
  {name:"Mess",active:true,desc:"A student boarding arrangement with shared services."},
  {name:"Sublet",active:true,desc:"A rental offered for part of an existing lease."},
  {name:"Apartment",active:true,desc:"A full flat rented to one tenant or a group."}],
 stars:{property:0,owner:0,feedback:0},
 profile:{phone:"",area:"Bashundhara R/A",bio:"",showPhone:false,showEmail:false},
 regRole:"student",editListing:0,seq:1000,
 payments:[{id:9601,appId:9002,listingId:4,tenant:"Tania Noor",landlord:"Farhana Ahmed",property:"Bashundhara Sky Apartment",month:thisMonth(),amount:16000,method:"bKash",ref:"TXN-UIU2026",date:"15 December 2026"}],propImg:"",maintImg:"",payMonthFilter:"",reportFrom:"",reportTo:"",reportMade:false,
 pendingLandlords:[
  {id:501,name:"Rokeya Begum",area:"Aftabnagar",dist:2.4,property:"Aftabnagar 3-room flat for students (new listing)",phone:"+880 1712-XXXXXX",docs:["National ID checked","Property deed / holding tax receipt","Utility bill matches address","Property within 3 km of UIU"],status:"Pending"},
  {id:502,name:"Kamrul Hasan",area:"Badda",dist:3.1,property:"Badda mess building (12 seats)",phone:"+880 1819-XXXXXX",docs:["National ID checked","Trade licence for mess","Fire exit verified"],status:"Pending"},
  {id:503,name:"Nasrin Sultana",area:"Vatara",dist:1.5,property:"Vatara 2-room flat for students",phone:"+880 1911-XXXXXX",docs:["National ID checked","Ownership deed pending scan"],status:"Pending"}],
 rentalPosts:[
  {id:9701,student:"Tania Noor",title:"Sunny Shared Room in Vatara",desc:"One seat in a sunny two-person room in Vatara. Furnished, shared kitchen and a small balcony. Five minutes by rickshaw to UIU.",rent:5800,location:"Road 5, Vatara, Dhaka",area:"Vatara",dist:1.2,cat:"Shared",fac:["Wi-Fi","Furnished","Shared kitchen","Balcony"],photos:["assets/listing-02-vatara-shared-flat.jpg","assets/kitchen-1.jpg"],verifyImg:"assets/building-exterior.jpg",status:"Pending",reason:"",submitted:"20 December 2026",listingId:0},
  {id:9702,student:"Nafis Hasan",title:"Single Room near Bashundhara Gate",desc:"Quiet single room near the Bashundhara gate with a study desk and attached bath. Ideal for a final-year student.",rent:7800,location:"Block C, Bashundhara R/A, Dhaka",area:"Bashundhara R/A",dist:0.8,cat:"Single room",fac:["Wi-Fi","Furnished","Attached bath","Study desk"],photos:["assets/listing-01-bashundhara-garden-studio.jpg","assets/bathroom-1.jpg"],verifyImg:"assets/balcony-building.jpg",status:"Pending",reason:"",submitted:"19 December 2026",listingId:0},
  {id:9703,student:"Tania Noor",title:"Budget Mess Seat in Badda",desc:"Budget mess seat in Badda with meals available and a direct bus route toward UIU.",rent:3800,location:"Middle Badda, Dhaka",area:"Badda",dist:3.1,cat:"Mess",fac:["Meals available","Wi-Fi","Security"],photos:["assets/listing-11-badda-student-mess.jpg"],verifyImg:"assets/dining-1.jpg",status:"Rejected",reason:"The verification picture was unclear. Please upload a clearer photo of the room together with the rent receipt or agreement.",submitted:"15 December 2026",listingId:0}],
 pendingTenants:[
  {id:601,name:"Ariful Islam",sid:"011 242 0XX",dept:"EEE",batch:"242",area:"Bashundhara R/A",status:"Pending"},
  {id:602,name:"Maliha Hasan",sid:"011 251 1XX",dept:"BBA",batch:"251",area:"Vatara",status:"Pending"},
  {id:603,name:"Imran Chowdhury",sid:"011 233 0XX",dept:"CSE",batch:"233",area:"Notun Bazar",status:"Pending"}]
};
/* ---- localStorage persistence (frontend demo data) ----
   Bookmarks, applications + status changes, added/edited/deleted properties,
   profile edits, messages, notifications and the signed-in role survive a
   page refresh. Falls back to in-memory state where storage is unavailable. */
var STORAGE_KEY="uiu-rent-frontend-v2";
var SEED_DATA=JSON.stringify({listings:LISTINGS,people:PEOPLE,state:state});
function saveState(){
 syncSession();
 try{
  var toSave={v:1,listings:LISTINGS,people:PEOPLE,state:state};
  if(backendConfigured()){
   toSave=JSON.parse(JSON.stringify(toSave));
   toSave.listings=[];
   toSave.state.role="guest";toSave.state.currentEmail="";toSave.state.loginEmail="";
   ["applications","convs","notifs","payments","maint","reports","feedback","offers","saved","alerts","recent","compare","roommates","posts","wanted","rentalPosts","pendingLandlords","pendingTenants","contactMessages","activity","ratings","blocks"].forEach(function(k){toSave.state[k]=[]});
   toSave.state.alertPrices={};toSave.state.regDraft=null;toSave.state.adminProfile=null;toSave.state.roomReq={};toSave.state.incomingRoom=[];toSave.state.paidApps={};toSave.people={student:{name:"Student",initials:"S",role:"Student",badge:""},landlord:{name:"Landlord",initials:"L",role:"Landlord",badge:""},admin:{name:"Admin",initials:"A",role:"Admin",badge:""}};
   toSave.state.accounts={};toSave.state.profile=blankProfile();
  }
  localStorage.setItem(STORAGE_KEY,JSON.stringify(toSave));
 }catch(err){
  try{ /* quota: retry without uploaded image data */
   var slim=JSON.parse(JSON.stringify({v:1,listings:LISTINGS,people:PEOPLE,state:state}));
   slim.listings.forEach(function(l){if(l.img&&l.img.indexOf("data:")===0)l.img=IMGS.single;
    if(l.gallery)l.gallery=l.gallery.filter(function(g){return g.indexOf("data:")!==0})});
   (slim.state.rentalPosts||[]).forEach(function(r){
    r.photos=(r.photos||[]).map(function(g){return g.indexOf("data:")===0?IMGS.single:g});
    if(r.verifyImg&&r.verifyImg.indexOf("data:")===0)r.verifyImg=IMGS.single});
   if(backendConfigured()){slim.listings=[];slim.state.accounts={};slim.state.role="guest";slim.state.currentEmail="";["applications","convs","notifs","payments","maint","reports","feedback","offers","saved","alerts","recent","compare","roommates","posts","wanted","rentalPosts","pendingLandlords","pendingTenants","contactMessages","activity","ratings","blocks"].forEach(function(k){slim.state[k]=[]});slim.state.alertPrices={};slim.state.regDraft=null;slim.state.adminProfile=null;slim.state.profile=blankProfile()}
   slim.state.propImg="";slim.state.roommateImg="";if(slim.state.profile)slim.state.profile.avatar="";(slim.state.roommates||[]).forEach(function(r){if(r.photo&&r.photo.indexOf("data:")===0)r.photo="";if(r.avatar&&r.avatar.indexOf("data:")===0)r.avatar=""});
   localStorage.setItem(STORAGE_KEY,JSON.stringify(slim));
   if(!window.__quotaWarned){window.__quotaWarned=true;setTimeout(function(){var t=document.getElementById("toast");if(t){t.textContent="Storage is full in this browser, so some uploaded photos could not be saved. Remove photos or use smaller pictures.";t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show")},5000)}},50)}
  }catch(err2){/* storage unavailable: keep running in memory */}
 }}
function loadState(){
 var raw=null;
 try{raw=localStorage.getItem(STORAGE_KEY)}catch(err){return}
 if(!raw)return;
 try{
  var data=JSON.parse(raw);
  if(!data||data.v!==1||!Array.isArray(data.listings)||!data.listings.length||!data.state||!data.people)return;
  LISTINGS=data.listings;PEOPLE=data.people;
  state=Object.assign({},state,data.state);
  /* transient UI state never survives a refresh */
  state.menuOpen=false;state.accountMenuOpen=false;state.loadingView="";state.authMsg="";state.authMsgKind="";
  state.contactMsg="";state.editListing=0;state.propImg="";state.maintImg="";
  state.commentOpen=0;state.roommateImg="";state.stars={property:0,owner:0,feedback:0};
  if(!Array.isArray(state.rentalPosts))state.rentalPosts=[];
  if(!state.profile)state.profile={phone:"",area:"Bashundhara R/A",bio:"",showPhone:false,showEmail:false};
  if(!state.accounts||typeof state.accounts!=="object")state.accounts={};
  if(typeof state.currentEmail!=="string")state.currentEmail="";
  if(["guest","student","landlord","admin"].indexOf(state.role)<0)state.role="guest";
  var known=["home","explore","detail","map","about","contact","community","roommates","wanted","messages","notifications","profile","support","privacy","terms","login","owner-login","register","forgot","reset","student","student-apps","student-rental","student-saved","student-post","landlord","landlord-props","landlord-add","landlord-requests","landlord-verify","landlord-tenants","landlord-area","admin","admin-verify","admin-moderate","admin-feedback","admin-reports"];
  if(known.indexOf(state.view)<0)state.view="home";
  if(state.view.indexOf("student")===0&&state.role!=="student")state.view="home";
  if(state.view.indexOf("landlord")===0&&state.role!=="landlord")state.view="home";
  if(state.view.indexOf("admin")===0&&state.role!=="admin")state.view="home";
  if((state.view==="messages"||state.view==="notifications"||state.view==="profile")&&state.role==="guest")state.view="home";
  if(!LISTINGS.some(function(l){return idEq(l.id,state.detailId)}))state.detailId=LISTINGS[0].id;
  state.saved=(state.saved||[]).filter(function(id){return LISTINGS.some(function(l){return idEq(l.id,id)})});
  if(state.role==="guest"){state.saved=[];state.alerts=[];state.currentEmail=""}
  state.recent=(state.recent||[]).filter(function(id){return LISTINGS.some(function(l){return idEq(l.id,id)})});
  state.compare=(state.compare||[]).filter(function(id){return LISTINGS.some(function(l){return idEq(l.id,id)})});
 }catch(err){/* corrupted saved data: start from the sample data */}
}
function resetDemoData(){
 var seed=JSON.parse(SEED_DATA);
 LISTINGS=seed.listings;PEOPLE=seed.people;state=seed.state;
 try{localStorage.removeItem(STORAGE_KEY)}catch(err){}
 closeModal();closeFilterDrawer(true,true);
 try{history.replaceState(null,"","#/home")}catch(err){}
 render();window.scrollTo(0,0);
 toast("Data reset — listings and accounts restored.")}
function renamePerson(role,oldName,newName){
 if(!oldName||!newName||oldName===newName)return;
 state.applications.forEach(function(a){if(a.student===oldName)a.student=newName});
 state.convs.forEach(function(c){
  if(c.userName===oldName)c.userName=newName;
  if(c.ownerName===oldName)c.ownerName=newName;
  c.msgs.forEach(function(m){if(m.who===oldName)m.who=newName})});
 LISTINGS.forEach(function(l){if(l.landlord===oldName)l.landlord=newName});
 state.payments.forEach(function(x){if(x.tenant===oldName)x.tenant=newName;if(x.landlord===oldName)x.landlord=newName});
 state.maint.forEach(function(m){if(m.tenant===oldName)m.tenant=newName});
 state.ratings.forEach(function(r){if(r.user===oldName)r.user=newName});
 state.posts.forEach(function(x){if(x.mine&&x.author===oldName){x.author=newName;x.initials=initials(newName)}});
 state.wanted.forEach(function(x){if(x.mine&&x.author===oldName){x.author=newName;x.initials=initials(newName)}});
 state.feedback.forEach(function(f){if(f.from===oldName)f.from=newName});
 state.offers.forEach(function(o){if(o.from===oldName)o.from=newName});
 (state.rentalPosts||[]).forEach(function(r){if(r.student===oldName)r.student=newName});
 state.notifs.forEach(function(n){if(n.user===oldName)n.user=newName});
 LISTINGS.forEach(function(l){if(l.postedBy===oldName)l.postedBy=newName});
}
loadState();
if(backendConfigured()){LISTINGS=[];state.role="guest";state.currentEmail="";state.view="home";clearUserState();state.posts=[];state.roommates=[];state.wanted=[];state.ratings=[];state.accounts={};state.sbLoading=true;state.sbError=""}
ensureListingCoords();
window.addEventListener("beforeunload",saveState);
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function taka(n){return "৳ "+Number(n||0).toLocaleString("en-US")}
function idEq(a,b){return a!=null&&b!=null&&String(a)===String(b)}
function findId(arr,id){return (arr||[]).find(function(x){return idEq(x.id,id)||idEq(x.backendId,id)})}
function hasId(arr,id){return (arr||[]).some(function(x){return idEq(x,id)})}
function toggleId(arr,id){return hasId(arr,id)?arr.filter(function(x){return !idEq(x,id)}):arr.concat([id])}
function listing(id){return LISTINGS.find(function(l){return idEq(l.id,id)||idEq(l.backendId,id)})}
function dedupeListings(){var seen={},out=[];LISTINGS.forEach(function(l){var k=String(l.backendId||l.id);if(seen[k])return;seen[k]=true;out.push(l)});LISTINGS=out;return LISTINGS}
function listingFallback(x){x=x||{};var l=listing(x.listingId||x.property_id||x.id);if(l)return l;
 return{id:x.listingId||x.id||0,backendId:x.propertyBackendId||"",name:x.propertyTitle||x.property||x.title||"Rental (no longer listed)",
 cat:x.cat||"Rental",area:x.area||"Near UIU",address:x.address||"",price:Number(x.agreedRent||x.price||x.rent)||0,
 deposit:Number(x.deposit)||0,extra:"",img:IMGS.single,gallery:[IMGS.single],alt:"Rental photo",opens:"Now",
 landlord:x.landlord||x.ownerName||"Landlord",verified:false,status:"Unavailable",featured:false,fac:[],about:"",rules:[],
 beds:1,baths:1,dist:Number(x.dist)||0,ownerId:x.ownerId||"",ownerEmail:x.ownerEmail||"",contact:"",availability:"Unavailable"}}
function agreedRentOf(a){var l=a&&listing(a.listingId);return Number((a&&a.agreedRent)||(l?l.price:0)||(a&&a.price)||0)}
function payStatusLabel(x){var st=String((x&&x.status)||"Pending");return st==="Refunded"?"Refunded (simulated)":st==="Failed"?"Failed (simulated)":st==="Paid"?"Paid (simulated)":"Pending (simulated)"}
function sbSameUser(id){return !!(typeof sbUser!=="undefined"&&sbUser&&idEq(sbUser.id,id))}
function sbGuard(id){return function(){return sbSameUser(id)}}
function checkRows(res,msg){if(res&&res.error)throw res.error;if(!res||!res.data||!res.data.length)throw new Error(msg||"Nothing was updated — it may already have been decided. Please refresh.");return res}
function dhakaDayKey(d){try{return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Dhaka",year:"numeric",month:"2-digit",day:"2-digit"}).format(d)}catch(e){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}}
function published(){return LISTINGS.filter(function(l){return l.status==="Published"})}
function listingTitle(x){if(!x)return "Rental";var l=listing(x.listingId||x.property_id||x.id);return l?l.name:(x.propertyTitle||x.property||x.title||"Rental (no longer listed)")}
function listingArea(x){var l=x&&listing(x.listingId);return l?l.area:(x&&x.area)||""}
function listingPrice(x){var l=x&&listing(x.listingId);return l?l.price:(x&&x.price)||0}
function listingLandlord(x){var l=x&&listing(x.listingId);return l?l.landlord:(x&&x.landlord)||"Landlord"}
function meId(){if(typeof sbUser!=="undefined"&&sbUser)return sbUser.id;return state.currentEmail||("demo-"+state.role)}
function safeImg(u){u=String(u||"");return (/^https:\/\//.test(u)||/^assets\//.test(u)||/^data:image\/(jpeg|png|webp);/.test(u))?u:""}
function bedsOf(l){return l.beds||({"Single room":1,"Shared":2,"Mess":4,"Sublet":1,"Apartment":3}[l.cat]||1)}
function bedsLabel(l){var n=bedsOf(l);if(l.cat==="Mess")return n+" seat"+(n>1?"s":"");return n+" bed"+(n>1?"s":"")}
function bathsOf(l){return l.baths||(l.cat==="Apartment"?2:1)}
function addressOf(l){return l.address||(l.area+", Dhaka")}
function isFutureListing(l){return l.opens&&l.opens!=="Now"&&new Date(l.opens)>new Date(new Date().toDateString())}
function availabilityOf(l){if(l.status!=="Published")return l.status==="Paused"?"Unavailable":l.status;return isFutureListing(l)?"From "+l.opens:"Available now"}
function contactOf(l){return l.contact||"Log in as a verified student to see contact"}
function maskPhone(x){x=String(x||"");if(!x||x.indexOf("X")>-1)return x;var d=x.replace(/\D/g,"");return d.length>=8?"+880 "+d.slice(-10,-8)+"XX-XXXXXX":x}
function maskId(x){x=String(x||"—");if(x.indexOf("X")>-1||x==="—")return x;return x.slice(0,7)+"XXX"}
function titleCase(n){return String(n||"").trim().split(/\s+/).map(function(w){if(!w)return w;if(/^[A-Z]{2,}$/.test(w.replace(/[^A-Za-z]/g,"")))return w;return w.charAt(0).toUpperCase()+w.slice(1).toLowerCase()}).join(" ")}
function skeletonHtml(label){return '<div class="card empty" role="status" aria-live="polite"><p class="loading-note" style="justify-content:center"><span class="spinner" aria-hidden="true"></span> Loading '+esc(label||"your data")+'…</p><div style="display:grid;gap:14px;margin-top:22px"><div style="height:18px;border-radius:999px;background:var(--sage)"></div><div style="height:18px;border-radius:999px;background:var(--sage);width:72%;margin:0 auto"></div><div style="height:110px;border-radius:16px;background:var(--sage)"></div></div></div>'}
function dataLoading(k){return backendConfigured()&&state.dataLoading&&state.dataLoading[k]}
function setDataLoading(k,v){state.dataLoading=state.dataLoading||{};state.dataLoading[k]=!!v}
function disableSubmit(f){if(!f)return;f.querySelectorAll("button[type=submit]").forEach(function(b){b.disabled=true;b.dataset.origText=b.textContent;b.textContent="Sending…"})}
function enableSubmit(f){if(!f)return;f.querySelectorAll("button[type=submit]").forEach(function(b){b.disabled=false;if(b.dataset.origText)b.textContent=b.dataset.origText})}
function initials(name){return name.split(" ").map(function(w){return w[0]}).join("").slice(0,2).toUpperCase()}
function me(){return PEOPLE[state.role]||PEOPLE.guest}
function isUser(){return state.role==="student"}
function isOwner(){return state.role==="landlord"}
function loggedIn(){return state.role==="student"||state.role==="landlord"||state.role==="admin"}
function avatarHtml(name,url,cls){return '<span class="avatar '+(cls||"")+'">'+(url?'<img src="'+esc(url)+'" alt="">':esc(initials(name||"?")))+'</span>'}
function roommateStatus(r){var st=String((r&&r.status)||"Approved").toLowerCase();return st==="pending"?"Pending":st==="rejected"?"Rejected":"Approved"}
function pendingRoommates(){return state.roommates.filter(function(r){return roommateStatus(r)==="Pending"})}
function roommatePhoto(r){return safeImg(r&&r.photo)||""}
function roommateMoveIso(r){if(!r)return "";var raw=r.moveInRaw||r.moveIn||"";if(/^\d{4}-\d{2}-\d{2}/.test(raw))return raw.slice(0,10);var d=new Date(raw);return isNaN(d)?"":d.toISOString().slice(0,10)}
function validateRoommateForm(v){
 var errs=[];
 if(!v.photo)errs.push(["rm-photo","Add a picture of yourself — the owner checks it before approving, and other students see who they would live with. You can use your profile picture."]);
 if(!v.budget||!/\d/.test(v.budget))errs.push(["rm-budget","Enter your budget, e.g. ৳ 5,000–6,500."]);
 if(!v.area)errs.push(["rm-area","Choose your preferred area."]);
 if(!v.type)errs.push(["rm-type","Choose a room type."]);
 if(!v.moveIn)errs.push(["rm-move","Choose your move-in date."]);
 else if(new Date(v.moveIn)<new Date(new Date().toDateString()))errs.push(["rm-move","Move-in date cannot be in the past."]);
 if(v.budget&&!/\d{3,}/.test(String(v.budget).replace(/,/g,"")))errs.push(["rm-budget","Enter a numeric budget, e.g. ৳ 5,000–6,500."]);
 if(!(v.need>=1&&v.need<=5))errs.push(["rm-need","Roommates needed must be between 1 and 5."]);
 if(!v.study)errs.push(["rm-study","Add your study routine, e.g. Late-night study."]);
 if(!v.clean)errs.push(["rm-clean","Choose your cleanliness habit."]);
 if(!v.smoke)errs.push(["rm-smoke","Choose your smoking habit."]);
 if(!v.about||v.about.length<10)errs.push(["rm-about","Write a little about yourself (at least 10 characters)."]);
 return errs}
function showFieldErrors(errs){
 clearFieldErrors();
 errs.forEach(function(e,i){fieldError(e[0],e[1],i>0)});
 var first=errs.length&&document.getElementById(errs[0][0]);if(first)first.focus();
 return errs.length===0}
function roommateCard(r,opts){
 opts=opts||{};var st=roommateStatus(r),photo=roommatePhoto(r);
 var reqState=state.roomReq[meId()+":"+r.id]||state.roomReq[me().name+":"+r.id];
 return '<article class="person">'+
 (photo?'<img class="person-photo" src="'+esc(photo)+'" alt="Photo of '+esc(r.name)+'" loading="lazy">'
       :'<div class="person-photo person-photo-empty" aria-hidden="true">'+esc(r.initials||initials(r.name||"?"))+'</div>')+
 '<div style="display:flex;gap:13px;align-items:center;margin-bottom:14px">'+avatarHtml(r.name,photo)+
 '<span><h3>'+esc(r.name)+'</h3><span class="muted small">Student · '+(r.verified?"✓ Verified student":"Verification pending")+'</span></span>'+
 ((opts.own||opts.admin)?'<span style="margin-left:auto">'+statusPill(st==="Pending"?"Pending owner approval":st)+'</span>':"")+'</div>'+
 (st==="Rejected"&&r.reason?'<p class="field-error" role="alert">Owner rejection reason: '+esc(r.reason)+'</p>':"")+
 '<p class="muted small" style="margin-bottom:12px">'+esc(r.about)+'</p>'+
 '<div class="pref"><span class="muted">Budget</span><strong>'+esc(r.budget)+'</strong></div>'+
 '<div class="pref"><span class="muted">Preferred area</span><strong>'+esc(r.area)+'</strong></div>'+
 '<div class="pref"><span class="muted">Room type</span><strong>'+esc(r.type)+'</strong></div>'+
 '<div class="pref"><span class="muted">Move-in</span><strong>'+esc(r.moveIn)+'</strong></div>'+
 '<div class="pref"><span class="muted">Roommates needed</span><strong>'+r.need+'</strong></div>'+
 '<div class="pref"><span class="muted">Study routine</span><strong>'+esc(r.study)+'</strong></div>'+
 '<div class="pref"><span class="muted">Cleanliness</span><strong>'+esc(r.clean)+'</strong></div>'+
 '<div class="pref"><span class="muted">Smoking</span><strong>'+esc(r.smoke)+'</strong></div>'+
 (opts.admin&&st==="Pending"?'<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn btn-dark btn-sm" data-roommate-approve="'+r.id+'" style="flex:1">✓ Approve roommate post</button><button class="btn btn-danger btn-sm" data-roommate-reject="'+r.id+'" style="flex:1">✕ Reject with reason</button></div>'
 :opts.own?'<p class="muted small" style="margin-top:14px">'+(st==="Pending"?"Waiting for owner approval — other students cannot see this yet.":st==="Approved"?"Approved by the owner — other students can see this post.":"Rejected by the owner — edit it below and send it again.")+'</p>'
 :'<div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap">'+
  (r.mine?'<button class="btn btn-outline btn-sm" disabled style="flex:1">Your post</button>'
   :reqState==="sent"?'<button class="btn btn-outline btn-sm" disabled style="flex:1">Request sent ✓</button>'
   :'<button class="btn btn-dark btn-sm" data-room-request="'+r.id+'" style="flex:1">'+(isUser()?"Send roommate request":"Log in as Student to connect")+'</button>')+
  '<button class="btn btn-outline btn-sm" data-action="report" data-target="roommate profile of '+esc(r.name)+'">Report</button></div>')+
 '</article>'}
function rejectRoommateModal(id){
 var r=state.roommates.find(function(x){return idEq(x.id,id)});if(!r)return;
 openModal(modalHead("Reject this roommate post?",esc(r.name)+" (Student) — the reason is shown to the student.")+
 '<form data-form="roommate-reject" data-id="'+id+'" style="margin-top:16px" novalidate>'+
 '<div class="field"><label class="flabel" for="rm-reject-reason">Rejection reason *</label><textarea id="rm-reject-reason" placeholder="e.g. Please add a clear photo and more detail about your budget."></textarea></div>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-danger" type="submit">Reject roommate post</button>'+
 '<button class="btn btn-outline" type="button" data-action="close-modal">Cancel</button></div></form>')}
/* ---- accounts: registered users get a clean, private account.
   Seeded activity belongs to the demo student / demo owner only. ---- */
function blankProfile(phone){return {phone:phone||"",area:"Bashundhara R/A",bio:"",showPhone:false,showEmail:false}}
function demoStudentAccount(){
 if(!state.accounts["demo-student"])state.accounts["demo-student"]={name:"Tania Noor",role:"student",demo:true,verification:"Verified",sid:"011 242 0XX",phone:"+880 17XX-XXXXXX",saved:[1,2],alerts:[1],profile:{phone:"+880 17XX-XXXXXX",area:"Bashundhara R/A",bio:"CSE student at UIU. Quiet, tidy, tea enthusiast.",showPhone:false,showEmail:false}};
 return state.accounts["demo-student"]}
function demoOwnerAccount(){
 if(!state.accounts["demo-owner"])state.accounts["demo-owner"]={name:"Farhana Ahmed",role:"landlord",demo:true,verification:"Verified",phone:"",saved:[],alerts:[],profile:{phone:"",area:"Bashundhara R/A",bio:"Property owner near UIU.",showPhone:false,showEmail:false}};
 return state.accounts["demo-owner"]}
function syncSession(){
 if(state.role==="admin"&&!state.currentEmail){state.adminProfile=JSON.parse(JSON.stringify(state.profile||blankProfile()));return}
 var acc=state.currentEmail?state.accounts[state.currentEmail]:null;
 if(!acc)return;
 acc.saved=state.saved.slice();acc.alerts=state.alerts.slice();
 acc.profile=JSON.parse(JSON.stringify(state.profile||blankProfile()));
 if(state.role==="student"||state.role==="landlord")acc.name=PEOPLE[state.role].name}
function startSession(role,key,acc){
 state.role=role;state.currentEmail=key;state.entered[role]=true;
 var badge=role==="student"?(acc.verification==="Verified"?"Verified student":"Verification pending")
  :(acc.verification==="Verified"?"Verified landlord":"Verification pending");
 PEOPLE[role]={name:acc.name,initials:initials(acc.name),role:role==="student"?"Student":"Landlord",badge:badge};
 state.saved=(acc.saved||[]).slice();state.alerts=(acc.alerts||[]).slice();
 state.profile=JSON.parse(JSON.stringify(acc.profile||blankProfile(acc.phone)));
 state.recent=[];state.compare=[];state.convSel=0}
function clearUserState(){
 state.accountMenuOpen=false;state.menuOpen=false;
 state.saved=[];state.alerts=[];state.alertPrices={};state.recent=[];state.compare=[];state.convSel=0;state.loginEmail="";state.forgotEmail="";state.chatDraft="";
 state.applications=[];state.convs=[];state.notifs=[];state.payments=[];state.maint=[];state.reports=[];
 state.feedback=[];state.offers=[];state.roomReq={};state.incomingRoom=[];state.paidApps={};
 state.rentalPosts=[];state.pendingLandlords=[];state.pendingTenants=[];state.contactMessages=[];
 state.activity=[];state.regDraft=null;state.adminProfile=null;state.blocks=[];state.categoriesLoaded=false;
 state.propImg="";state.propGallery=[];state.maintImg="";state.maintImgName="";state.roommateImg="";state.editListing=0;state.commentOpen=0;
 state.detailId=0;state.mapSel=0;state.slot="";state.stars={property:0,owner:0,feedback:0};
 state.revealedContact={};state.contactRevealed={};
 if(typeof draftPhotos!=="undefined"){draftPhotos=[];draftVerify=""}
 if(typeof sbProfiles!=="undefined")sbProfiles={};
 if(typeof sbAdminCounts!=="undefined")sbAdminCounts=null;
 (state.posts||[]).forEach(function(x){x.mine=false;x.liked=false;(x.comments||[]).forEach(function(c){c.mine=false})});
 (state.wanted||[]).forEach(function(x){x.mine=false});
 (state.roommates||[]).forEach(function(x){x.mine=false});
 state.offers=[];state.dataLoading={};
 /* Non-published listings + revealed contacts never survive logout/switch. */
 LISTINGS=(LISTINGS||[]).filter(function(l){return l.status==="Published"}).map(function(l){var c=Object.assign({},l);c.contact="";return c});
 dedupeListings();
 state.profile=blankProfile()}
function endSession(){
 syncSession();
 state.role="guest";state.currentEmail="";state.loginChoice="student";
 clearUserState();
 PEOPLE.student={name:"Tania Noor",initials:"TN",role:"Student",badge:"Verified student"};
 PEOPLE.landlord={name:"Farhana Ahmed",initials:"FA",role:"Landlord",badge:"Verified landlord"}}
function hashPassword(password){
 if(!window.crypto||!crypto.subtle||!window.TextEncoder)return Promise.reject(new Error("secure-context-required"));
 return crypto.subtle.digest("SHA-256",new TextEncoder().encode(password)).then(function(buf){
  return Array.prototype.map.call(new Uint8Array(buf),function(b){return ("0"+b.toString(16)).slice(-2)}).join("")})}
function myMaint(){
 if(state.role==="admin")return state.maint;
 if(isUser())return state.maint.filter(function(m){return m.tenantId?idEq(m.tenantId,meId()):m.tenant===PEOPLE.student.name});
 if(isOwner()){var ids=myListings().map(function(l){return String(l.backendId||l.id)}),names=myListings().map(function(l){return l.name});
  return state.maint.filter(function(m){return m.ownerId?idEq(m.ownerId,meId()):(m.propertyId?ids.indexOf(String(m.propertyId))>-1:names.indexOf(m.property)>-1)})}
 return []}
function myPayments(){return state.payments.filter(function(x){return x.tenantId?idEq(x.tenantId,meId()):x.tenant===PEOPLE.student.name})}
function countedPay(x){return x.status==="Paid"||(!x.status&&!x.backendId)}
function myEarnings(){return myPayments().filter(countedPay).reduce(function(s,x){return s+x.amount},0)}
function landlordPayments(){return state.payments.filter(function(x){return x.ownerEmail?(x.ownerEmail===state.currentEmail||(typeof sbUser!=="undefined"&&sbUser&&x.ownerEmail===sbUser.id)):(isDemoOwner()&&x.landlord===PEOPLE.landlord.name)})}
function landlordEarnings(){return landlordPayments().filter(countedPay).reduce(function(s,x){return s+x.amount},0)}
function minePost(x){return !!x.mine}
function house(cls){return '<span class="logo-mark '+(cls||"")+'"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/><path d="M8.5 14.5c1.2.8 2.3 1.2 3.5 1.2s2.3-.4 3.5-1.2"/></svg></span>'}
function logo(cls){return '<button class="logo" data-go="home" aria-label="UIU Rent home">'+house(cls)+'UIU Rent</button>'}
function icon(name,size){var p={
 search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 pin:'<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.6"/>',
 bed:'<path d="M2 4v16"/><path d="M2 8h18a2 2 0 0 1 2 2v10"/><path d="M2 17h20"/><path d="M6 8v9"/>',
 bath:'<path d="M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2z"/><path d="M6 12V6a3 3 0 0 1 6 0"/><path d="M8 19v2M16 19v2"/>',
 heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
 star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21 7 14.2 2 9.3l6.9-1z"/>',
 chat:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
 bell:'<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 check:'<path d="M20 6 9 17l-5-5"/>',
 calendar:'<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
 shield:'<path d="M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z"/><path d="m9 11.5 2 2 4-4"/>',
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9.5 21v-6h5v6"/>',
 grad:'<path d="M22 9 12 4 2 9l10 5 10-5z"/><path d="M6 11.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-4.5"/><path d="M22 9v5"/>',
 wallet:'<path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
 eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
 user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>',
 users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.2 3.4-5 6.5-5s5.7 1.8 6.5 5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8"/><path d="M17.5 15.3c2 .6 3.5 2.2 4 4.7"/>',
 doc:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h6"/>',
 wrench:'<path d="M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z"/>',
 flag:'<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
 chart:'<path d="M3 3v18h18"/><path d="M8 17v-6M13 17V7M18 17v-3"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 layout:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.7 4H7.3a2 2 0 0 0-1.8 1.1z"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5z"/>',
 logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 chevL:'<path d="m15 6-6 6 6 6"/>',
 chevR:'<path d="m9 6 6 6-6 6"/>',
 arrow:'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
 sliders:'<path d="M4 6h9M19 6h1M4 12h3M13 12h7M4 18h11M21 18h-1"/><circle cx="16" cy="6" r="2.2"/><circle cx="10" cy="12" r="2.2"/><circle cx="18" cy="18" r="2.2"/>',
 x:'<path d="M18 6 6 18M6 6l12 12"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
 phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.37 1.9.72 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.35 1.85.59 2.81.72A2 2 0 0 1 22 16.92z"/>'
 }[name]||"";
 var sz=size||18;
 return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
function notifIcon(e){var m={"📩":"inbox","💬":"chat","🏠":"home","🔧":"wrench","📅":"calendar","📣":"bell","🚩":"flag","💸":"wallet","🛡":"shield","★":"star","🧑‍🤝‍🧑":"users","🔔":"bell"};return icon(m[e]||"bell",19)}
function pill(text,kind){return '<span class="pill '+(kind||"")+'">'+esc(text)+'</span>'}
function statusPill(s){var k="";
 if(/pending|awaiting|progress|review|due|paused|draft|submitted/i.test(s))k="pill-peach";
 else if(/rejected|cancelled|overdue|expired|closed|rented|suspended/i.test(s))k="pill-red";
 else if(/available|published|accepted|approved/i.test(s))k="pill-lime";
 return pill(s,k)}
function table(heads,rows){return '<table><thead><tr>'+heads.map(function(h){return "<th>"+esc(h)+"</th>"}).join("")+"</tr></thead><tbody>"+
 rows.map(function(r){return "<tr>"+r.map(function(c,i){return '<td data-label="'+esc(heads[i])+'">'+c+"</td>"}).join("")+"</tr>"}).join("")+"</tbody></table>"}
var toastTimer;
function hideToast(){var t=document.getElementById("toast");if(t)t.classList.remove("show");clearTimeout(toastTimer)}
function toast(msg){syncSession();saveState();var t=document.getElementById("toast");if(!t)return;t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(function(){t.classList.remove("show")},3500)}
function notify(to,icon,kind,text,go,user){
 if(!user)user=to==="admin"?"UIU Admin":to==="landlord"?"Farhana Ahmed":(state.role==="student"?PEOPLE.student.name:"*");
 var uid=/@|^[0-9a-f]{8}-[0-9a-f-]{27,}$/i.test(String(user))?user:"";
 state.notifs.unshift({id:++state.seq,to:to,user:user,userId:uid,senderName:me().name,isSystem:state.role==="admin",icon:icon,kind:kind,text:text,time:"Just now",read:false,go:go||"notifications"})}
function myNotifs(){return state.notifs.filter(function(n){
 if(n.to!==state.role)return false;
 if(n.userId)return idEq(n.userId,meId())||idEq(n.userId,state.currentEmail);
 var owner=n.user||(n.to==="student"?"Tania Noor":n.to==="landlord"?"Farhana Ahmed":"UIU Admin");
 return owner==="*"||owner===me().name||owner===state.currentEmail})}
function unreadNotifs(){return myNotifs().filter(function(n){return !n.read}).length}
function myConvs(){
 if(state.role==="admin")return state.convs.filter(function(c){return (c.studentId&&idEq(c.studentId,meId()))||(c.ownerId&&idEq(c.ownerId,meId()))||c.userName===PEOPLE.admin.name||c.ownerName===PEOPLE.admin.name});
 if(isUser())return state.convs.filter(function(c){return c.studentId?idEq(c.studentId,meId()):c.userName===PEOPLE.student.name});
 if(isOwner())return state.convs.filter(function(c){return c.ownerId?idEq(c.ownerId,meId()):c.ownerName===PEOPLE.landlord.name});
 return []}
function unreadMsgs(){return myConvs().reduce(function(s,c){return s+(c.unread[state.role]||0)},0)}
function earnings(){return state.payments.filter(countedPay).reduce(function(s,x){return s+x.amount},0)}
function activeCats(){return state.categories.filter(function(c){return c.active!==false})}
function catColor(name){return CAT_COLORS[name]||"#2A5C49"}
function walkMins(km){return Math.max(2,Math.round(km*12))}
function monthOptions(){var out=[],d=new Date();for(var i=-2;i<6;i++){var m=new Date(d.getFullYear(),d.getMonth()+i,1);
 out.push(m.toLocaleDateString("en-GB",{month:"long",year:"numeric"}))}return out}
function thisMonth(){return new Date().toLocaleDateString("en-GB",{month:"long",year:"numeric"})}
function monthKey(label){var d=new Date(label);return isNaN(d)?label:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")}
function monthLabel(key){var m=/^(\d{4})-(\d{2})$/.exec(key||"");return m?new Date(+m[1],+m[2]-1,1).toLocaleDateString("en-GB",{month:"long",year:"numeric"}):key}
function paidFor(appId,month){return state.payments.find(function(x){return idEq(x.appId,appId)&&x.month===month&&["Failed","Rejected","Refunded"].indexOf(x.status)<0})}
function pendingApprovals(){return state.pendingLandlords.filter(function(x){return x.status==="Pending"}).length+
 state.pendingTenants.filter(function(x){return x.status==="Pending"}).length+
 LISTINGS.filter(function(l){return l.status==="Pending approval"}).length+
 pendingRoommates().length+pendingRentalPosts()+state.payments.filter(function(x){return x.status==="Pending"}).length}
function ratingSummary(listingId){
 var rs=state.ratings.filter(function(r){return idEq(r.listingId,listingId)});
 if(!rs.length)return null;
 return {count:rs.length,avg:(rs.reduce(function(s,r){return s+r.property},0)/rs.length),
  ownerAvg:(rs.reduce(function(s,r){return s+r.owner},0)/rs.length)}}
function ratingText(l){var r=ratingSummary(l.id);return r?"★ "+r.avg.toFixed(1)+" ("+r.count+" rating"+(r.count>1?"s":"")+")":"No ratings yet"}
function downloadPdf(title,lines){
 var body=lines.map(function(l){return l.replace(/[^\x20-\x7E]/g,"BDT ").replace(/\\/g,"\\\\").replace(/\(/g,"\\(").replace(/\)/g,"\\)")})
  .map(function(l,i){return (i?"T* ":"")+"("+l+") Tj"}).join("\n");
 var stream="BT /F1 16 Tf 56 780 Td ("+title.replace(/[^\x20-\x7E]/g,"")+") Tj /F1 11 Tf 0 -28 Td 16 TL "+body+" ET";
 var objs=["<< /Type /Catalog /Pages 2 0 R >>","<< /Type /Pages /Kids [3 0 R] /Count 1 >>","<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>","<< /Length "+stream.length+" >>\nstream\n"+stream+"\nendstream","<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"];
 var pdf="%PDF-1.4\n",off=[];
 objs.forEach(function(o,i){off.push(pdf.length);pdf+=(i+1)+" 0 obj\n"+o+"\nendobj\n"});
 var xref=pdf.length;pdf+="xref\n0 "+(objs.length+1)+"\n0000000000 65535 f \n"+off.map(function(o){return String(o).padStart(10,"0")+" 00000 n \n"}).join("")+"trailer << /Size "+(objs.length+1)+" /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF";
 var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([pdf],{type:"application/pdf"}));a.download=title.toLowerCase().replace(/[^a-z0-9]+/g,"-")+".pdf";a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);
 toast(title+" downloaded as PDF.");
}
/* ---- navigation + role gates ---- */
function requiredRole(view){
 if(view.indexOf("student")===0)return "student";
 if(view.indexOf("landlord")===0)return "landlord";
 if(view.indexOf("admin")===0)return "admin";
 if(view==="messages"||view==="notifications")return "inbox";
 if(view==="profile")return "account";
 return null}
/* ---- hash routing: Back/Forward, shareable listing links, refresh ---- */
var ROUTE_VIEWS=["home","explore","map","about","contact","community","roommates","wanted","messages","notifications","profile","support","privacy","terms","login","register","forgot","reset","student","student-apps","student-rental","student-saved","student-post","landlord","landlord-props","landlord-add","landlord-requests","landlord-verify","landlord-tenants","landlord-area","admin","admin-verify","admin-moderate","admin-feedback","admin-reports"];
function hashFor(view){return view==="detail"?"#/property/"+state.detailId:"#/"+view}
function parseHash(){
 var h=String(location.hash||"").replace(/^#\/?/,"");
 if(h.indexOf("property/")===0){var id=h.slice(9);
  if(listing(id))return {view:"detail",id:id};return null}
 if(ROUTE_VIEWS.indexOf(h)>-1)return {view:h};
 return null}
function clearBanners(){
 state.authMsg="";state.authMsgKind="";state.contactMsg="";
 if(typeof rentalMsg!=="undefined"){rentalMsg="";rentalErr=""}
 hideToast()}
function switchAccountModal(){
 openModal(modalHead("Already signed in","You are signed in as "+esc(me().name)+" ("+esc(me().role)+").")+
 '<p class="muted" style="margin:16px 0">Log out first to switch account.</p>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-dark" data-action="sign-out">Log out</button>'+
 '<button class="btn btn-outline" data-action="close-modal">Stay signed in</button></div>')}
function applyView(view,opts){
 opts=opts||{};
 if(!state.role)state.role="guest";
 if((view==="login"||view==="owner-login"||view==="register"||view==="forgot")&&loggedIn()){switchAccountModal();return false}
 var need=requiredRole(view);
 if(need==="inbox"&&!loggedIn()){gate("open your inbox","a Student or Landlord");return false}
 if(need==="account"&&state.role==="guest"){gate("view your profile","a Student or Landlord");return false}
 if(need&&need!=="inbox"&&need!=="account"&&state.role!==need){
  gate("open that dashboard",need==="student"?"a Student":need==="landlord"?"a Landlord":"Admin");return false}
 scrollMemory[state.view+(state.view==="detail"?":"+state.detailId:"")]=window.scrollY||0;
 state.menuOpen=false;state.accountMenuOpen=false;state.view=view;state.visits++;
 if(!opts.keepBanners)clearBanners();
 state.loadingView="";render();
 window.scrollTo(0,opts.restoreScroll?(scrollMemory[view+(view==="detail"?":"+state.detailId:"")]||0):0);return true}
var suppressHash=false,scrollMemory={};
function go(view){
 userNavigated=true;
 var ok=applyView(view);
 if(ok&&typeof sbReady==="function"&&sbReady()){
  if(view==="community")sbFetchProfiles().then(sbFetchCommunity);
  else if(view==="roommates"){sbFetchProfiles().then(function(){sbFetchRoommates();sbFetchRoommateRequests()})}
  else if(view==="wanted"){sbFetchProfiles().then(function(){sbFetchWanted();sbFetchOffers()})}
  else if(view==="messages")sbFetchProfiles().then(function(){sbFetchBlocks().then(sbFetchConversations)});
  else if(view==="detail"||view==="explore"||view==="home"){sbFetchProfiles().then(function(){sbFetchProperties()});sbFetchRatings()}
  else if(view==="wanted")sbFetchProfiles().then(function(){sbFetchWanted();sbFetchOffers()});
  else if(view.indexOf("admin")===0){sbFetchProfiles().then(function(){sbFetchReports();sbFetchFeedback();sbFetchPayments();sbFetchMaintenance();sbFetchApplications();sbFetchRentalPosts();sbFetchOwnProperties();sbFetchRoommates();if(typeof sbFetchContactMessages==="function")sbFetchContactMessages()})}
  else if(view==="landlord-tenants"||view==="student-rental"){sbFetchMaintenance();sbFetchPayments()}
  else if(view.indexOf("landlord")===0){sbFetchOwnProperties();sbFetchApplications();sbFetchPayments();sbFetchMaintenance()}
  else if(view.indexOf("student")===0){sbFetchApplications();sbFetchRentalPosts();sbFetchSaved();sbFetchPayments();sbFetchMaintenance()}
 }
 if(ok){var target=hashFor(view);
  if(location.hash!==target){suppressHash=true;location.hash=target}}
 return ok}
window.addEventListener("hashchange",function(){
 if(location.hash==="#main"){try{history.replaceState(null,"",hashFor(state.view))}catch(err){}
  var m=document.getElementById("main");if(m)m.focus();return}
 if(suppressHash){suppressHash=false;return}
 state.accountMenuOpen=false;closeModal();closeFilterDrawer(true,true);
 var r=parseHash();
 if(!r){try{history.replaceState(null,"",hashFor(state.view))}catch(err){}return}
 if(r.view==="detail"){state.detailId=r.id;state.detailImg=0;state.slot=""}
 if(!applyView(r.view,{restoreScroll:true})){
  try{history.replaceState(null,"",hashFor(state.view))}catch(err){}}
 else if(typeof sbReady==="function"&&sbReady()){
  if(r.view==="messages")sbFetchConversations();
  else if(r.view==="community")sbFetchProfiles().then(sbFetchCommunity);
  else if(r.view==="notifications")sbFetchNotifications();
  else if(r.view==="roommates"){sbFetchProfiles().then(function(){sbFetchRoommates();sbFetchRoommateRequests()})}
  else if(r.view.indexOf("admin")===0){sbFetchProfiles().then(function(){sbFetchRoommates();sbFetchReports();sbFetchFeedback()})}
 }});
var pendingGateRole="student";
function gate(action,who){
 pendingGateRole=who==="a Landlord"?"landlord":who==="Admin"?"owner":"student";
 var account=who==="a Student"?"a student account":who==="a Landlord"?"a landlord account":
  who==="Admin"?"the site owner account":"a student or landlord account";
 openModal(modalHead("Log in to continue","Guests can browse everything.")+
 '<p class="muted" style="margin:16px 0">You need '+account+' to '+esc(action)+'.</p>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-dark" data-action="go-login">Go to login page \u2192</button>'+
 '<button class="btn btn-outline" data-action="close-modal">Keep browsing</button></div>')}
function requireRoles(roles,action,who){
 if(roles.indexOf(state.role)>-1)return true;
 gate(action,who);return false}
function enterAs(role,dest){
 state.role=role;state.entered[role]=true;
 if(role==="admin"){state.currentEmail="";state.saved=[];state.alerts=[];state.profile=JSON.parse(JSON.stringify(state.adminProfile||blankProfile()))}
 go(dest||{guest:"home",student:"student",landlord:"landlord",admin:"admin"}[role]);
 toast(role==="guest"?"Browsing as guest. Log in as a student to apply.":
  "Welcome, "+PEOPLE[role].name+" ("+PEOPLE[role].role+").")}
function logout(){
 endSession();state.menuOpen=false;state.accountMenuOpen=false;
 go("home");
 if(backendConfigured()&&typeof sbFetchCommunity==="function"){sbFetchProfiles().then(function(){sbFetchCommunity();sbFetchWanted();sbFetchRoommates()})}
 toast("Logged out.")}
function accountBadge(view){
 if(view==="notifications")return unreadNotifs();
 if(view==="messages")return unreadMsgs();
 if(view==="landlord-requests")return landlordApps().filter(function(a){return a.status==="Pending"}).length;
 if(view==="admin-verify")return pendingApprovals();
 if(view==="admin-moderate")return state.reports.filter(function(r){return r.status==="Open"}).length;
 if(view==="admin-feedback")return state.feedback.length+state.ratings.length;
 return 0}
function accountDrawer(active){
 if(!loggedIn()||!state.accountMenuOpen)return "";
 var p=me(),role=state.role;
 var items=(SIDE[role]||[]).map(function(it){
  var b=accountBadge(it[0]);
  var isActive=it[0]===active&&!it[3];
  return '<button class="acct-item'+(isActive?" active":"")+'" data-go="'+it[0]+'"'+(it[3]?' data-scroll="'+it[3]+'"':"")+(isActive?' aria-current="page"':"")+'>'+
   icon(it[2]||"grid",19)+'<span>'+it[1]+'</span>'+(b?'<span class="badge acct-badge">'+b+'</span>':"")+'</button>'}).join("");
 return '<div class="acct-overlay" data-action="close-account-menu"><aside class="acct-drawer" id="account-menu" role="dialog" aria-modal="true" aria-label="'+esc(p.role)+' account menu">'+
  '<div class="acct-head"><span class="avatar">'+(state.profile.avatar?'<img src="'+esc(state.profile.avatar)+'" alt="">':esc(p.initials))+'</span>'+
  '<span class="acct-who"><strong>'+esc(p.name)+'</strong><span>'+esc(p.role)+(p.badge?' · '+esc(p.badge):"")+'</span></span>'+
  '<button class="acct-close" data-action="close-account-menu" aria-label="Close menu">'+icon("x",20)+'</button></div>'+
  '<nav class="acct-nav" aria-label="'+esc(p.role)+' account options">'+items+
  (role!=="admin"?'<button class="acct-item" data-action="feedback">'+icon("star",19)+'<span>Give feedback</span></button>':"")+
  '<button class="acct-item acct-logout" data-action="sign-out">'+icon("logout",19)+'<span>Logout</span></button></nav></aside></div>'}
function header(active){
 var dash={student:"student",landlord:"landlord",admin:"admin"}[state.role];
 function item(v,label){return '<button data-go="'+v+'" class="'+(active===v?"active":"")+'"'+(active===v?' aria-current="page"':"")+'>'+label+'</button>'}
 var right="";
 if(!loggedIn()&&state.authPending){
  right='<span class="auth-pending" role="status" aria-label="Checking your session"><span class="spinner" aria-hidden="true"></span></span>';
 }else if(!loggedIn()){
  right='<button class="btn btn-outline btn-sm" data-go="login" data-auth-role="student">Login</button>'+
   '<button class="btn btn-dark btn-sm" data-go="register">Register</button>';
 }else{
  var menuBadge=unreadMsgs()+unreadNotifs()+(state.role==="admin"?pendingApprovals():state.role==="landlord"?landlordApps().filter(function(a){return a.status==="Pending"}).length:0);
  right='<button class="identity-chip" data-go="profile" aria-label="My profile — '+esc(me().name)+', '+esc(me().role)+'">'+
   '<span class="avatar sm">'+(state.profile.avatar?'<img src="'+esc(state.profile.avatar)+'" alt="">':esc(me().initials))+'</span>'+
   '<span class="identity-text"><strong>'+esc(me().name)+'</strong><span>'+esc(me().role)+'</span></span></button>'+
   '<button class="iconbtn" data-go="messages" aria-label="Inbox — private messages">'+icon("chat",19)+(unreadMsgs()?'<span class="badge">'+unreadMsgs()+'</span>':"")+'</button>'+
   '<button class="iconbtn" data-go="notifications" aria-label="Notifications">'+icon("bell",19)+(unreadNotifs()?'<span class="badge">'+unreadNotifs()+'</span>':"")+'</button>'+
   '<button class="btn btn-dark btn-sm acct-menu-btn" data-action="toggle-account-menu" aria-expanded="'+!!state.accountMenuOpen+'" aria-controls="account-menu" aria-haspopup="dialog" aria-label="Open account menu">'+icon("menu",17)+' Menu'+(menuBadge?'<span class="badge acct-menu-badge">'+menuBadge+'</span>':"")+'</button>';
 }
 return '<header class="topnav"><div class="topnav-in">'+logo()+
 '<button class="btn btn-outline btn-sm menu-btn" data-action="toggle-menu" aria-expanded="'+state.menuOpen+'" aria-controls="main-nav" aria-label="Toggle navigation menu">'+icon("menu",17)+' '+(loggedIn()?"Browse":"Menu")+'</button>'+
 '<nav id="main-nav" aria-label="Main" class="'+(state.menuOpen?"open":"")+'">'+item("home","Home")+item("explore","Explore Rentals")+item("map","Map")+item("community","Community")+item("roommates","Roommates")+item("wanted","Wanted")+item("about","About")+item("contact","Contact")+'</nav>'+
 '<div class="nav-right">'+right+'</div></div></header>'+accountDrawer(active)}
function footer(){
 var dash={student:"student",landlord:"landlord",admin:"admin"}[state.role];
 var account=loggedIn()
  ?'<button data-go="'+dash+'">Dashboard</button><button data-go="profile">Profile</button>'+
   (isUser()?'<button data-go="student-saved">Saved</button><button data-go="student-post">My Rental Posts</button>':"")+
   '<button data-action="sign-out">Logout</button>'
  :state.authPending?'<span class="muted small">Checking session…</span>'
  :'<button data-go="login" data-auth-role="student">Student Login</button><button data-go="login" data-auth-role="landlord">Landlord Login</button><button data-go="owner-login">Owner Login</button><button data-go="register">Register</button>';
 return '<footer class="footer"><div class="footer-in"><div><button class="logo" data-go="home" style="color:#fff">'+house("lime")+'UIU Rent</button>'+
 '<p style="margin-top:14px;font-size:14px;max-width:30ch">Student rentals near United International University, Dhaka.</p></div>'+
 '<div><h3>Explore</h3><button data-go="home">Home</button><button data-go="explore">Explore Rentals</button><button data-go="map">Map</button><button data-go="community">Community</button><button data-go="roommates">Roommates</button><button data-go="wanted">Wanted</button></div>'+
 '<div><h3>Account</h3>'+account+'</div>'+
 '<div><h3>Contact</h3><p style="font-size:14px;line-height:1.8">United International University<br>Madani Avenue, Badda<br>Dhaka 1212</p>'+
 '<button data-go="contact">Contact us</button><button data-go="about">About UIU Rent</button></div>'+
 '</div><div style="border-top:1px solid rgba(255,255,255,.14)"><div style="max-width:1180px;margin:0 auto;padding:18px 28px;display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;font-size:13px"><span>\u00a9 2026 UIU Rent</span>'+
 '<span style="display:flex;gap:18px;flex-wrap:wrap"><button data-go="privacy" style="display:inline;padding:0;font-size:13px">Privacy</button>'+
 '<button data-go="terms" style="display:inline;padding:0;font-size:13px">Terms</button>'+
 (backendConfigured()?"":'<button data-action="reset-demo" style="display:inline;padding:0;font-size:13px;text-decoration:underline">Reset data</button>')+'</span></div></div></footer>'}
function shell(active,inner){return header(active)+'<main class="wrap" id="main" tabindex="-1">'+inner+'</main>'+footer()}
function ownerLine(l){
 return '<span class="owner-line">'+avatarHtml(l.landlord,l.ownerAvatar,"sm dark")+
 '<span style="flex:1;min-width:0;font-size:13.5px"><strong>'+esc(l.landlord)+'</strong>'+
 '<span class="muted"> · Owner'+(l.verified?' · ✓ Verified':"")+'</span></span></span>'}
function listingCard(l){
 var saved=hasId(state.saved,l.id),comp=hasId(state.compare,l.id),rs=ratingSummary(l.id);
 return '<article class="listing"><button class="heart'+(saved?" on":"")+'" data-save="'+l.id+'" aria-label="'+(saved?"Remove from saved":"Save")+' '+esc(l.name)+'" title="'+(saved?"Saved":"Save property")+'">'+icon("heart",19)+'</button>'+
 '<button data-detail="'+l.id+'" style="all:unset;display:block;width:100%;cursor:pointer" aria-label="View details for '+esc(l.name)+'"><span class="listing-media"><img src="'+esc(l.img)+'" alt="'+esc(l.alt)+'" loading="lazy" decoding="async">'+
 (l.featured?'<span class="feat-tag pill pill-lime">'+icon("star",13)+' Featured</span>':"")+
 '<span class="dist-tag">'+icon("pin",14)+' '+l.dist.toFixed(1)+' km from UIU</span></span><span class="listing-body">'+
 '<span style="display:flex;justify-content:space-between;gap:10px;align-items:center">'+pill(l.cat||"Rental")+
 '<span class="small" style="font-weight:700">'+(rs?"★ "+rs.avg.toFixed(1):"No ratings yet")+'</span>'+'</span><h3>'+esc(l.name)+'</h3>'+
 '<span class="muted small loc-line" style="margin-top:2px">'+icon("pin",14)+' '+esc(l.area||"Near UIU")+'</span>'+
 '<span class="meta-row"><span>'+icon("bed",16)+' '+bedsLabel(l)+'</span><span>'+icon("bath",16)+' '+bathsOf(l)+' bath'+(bathsOf(l)>1?"s":"")+'</span><span>'+icon("calendar",15)+' '+(l.opens==="Now"?"Available now":"From "+esc(l.opens))+'</span></span>'+
 '<span class="listing-foot"><span class="price">'+taka(l.price)+' <span>/ month</span></span></span>'+
 ownerLine(l)+'</span></button>'+
 '<div style="display:flex;gap:8px;padding:14px 20px 20px"><button class="btn btn-dark btn-sm" data-detail="'+l.id+'" style="flex:1">View Details</button>'+
 '<button class="btn btn-outline btn-sm" data-compare="'+l.id+'" aria-label="Compare '+esc(l.name)+'" title="Compare">'+icon(comp?"check":"plus",16)+' '+(comp?"Comparing":"Compare")+'</button></div></article>'}
function compareBar(){
 if(!state.compare.length)return "";
 return '<div class="compare-bar"><strong>Compare ('+state.compare.length+'/3)</strong><span class="small">'+
 state.compare.map(function(id){var l=listing(id);return l?esc(l.name):""}).filter(Boolean).join(" · ")+'</span>'+
 '<span style="margin-left:auto;display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-lime btn-sm" data-action="open-compare" '+(state.compare.length<2?"disabled":"")+'>Compare side by side</button>'+
 '<button class="btn btn-outline btn-sm" data-action="clear-compare">Clear</button></span></div>'}
function emptyState(emoji,title,text,btn){
 var em={"🔍":"search","💬":"chat","🔔":"bell","♡":"heart","🏠":"home","📩":"inbox","🗺":"map","🧑‍🤝‍🧑":"users"};
 return '<div class="card empty"><p class="empty-ic" aria-hidden="true">'+icon(em[emoji]||"search",32)+'</p><h2>'+title+'</h2><p class="muted">'+text+'</p>'+(btn||"")+'</div>'}



/* ================= PUBLIC PAGES ================= */
function areaStats(a){
 var inArea=published().filter(function(l){return l.area===a.name});
 var avg=inArea.length?Math.round(inArea.reduce(function(s,l){return s+l.price},0)/inArea.length/100)*100:0;
 return {count:inArea.length,avg:avg}}
function homeView(){
 var feat=published().filter(function(l){return l.featured}).slice(0,3);
 var featIds={};feat.forEach(function(l){featIds[l.id]=true});var newest=published().filter(function(l){return !featIds[l.id]}).slice().sort(function(a,b){return String(b.createdAt||"").localeCompare(String(a.createdAt||""))||String(b.id).localeCompare(String(a.id))}).slice(0,3);
 var minRent=published().length?Math.min.apply(null,published().map(function(l){return l.price})):0;
 var filterCount=activeFilterCount(state.filters,state.sort),matchCount=filteredListings().length;
 return shell("home",
 '<section class="hero-premium"><img class="hero-bg" src="'+esc(IMGS.login)+'" alt="Modern apartment building near campus at dusk" fetchpriority="high" loading="eager" decoding="async"><div class="hero-shade"></div><div class="hero-in">'+
 '<div class="hero-copy">'+pill("UIU STUDENT HOUSING","pill-glass")+
 '<h1>Find Your Home <em>Near UIU</em></h1>'+
 '<p>Rooms, shared flats, mess seats and apartments near United International University — clear rent, real distance, direct owner contact.</p>'+
 '<div class="hero-cta"><button class="btn btn-lime btn-lg" data-go="explore">Explore Rentals '+icon("arrow",18)+'</button><button class="btn btn-glass btn-lg" data-go="map">'+icon("map",18)+' View Map</button></div></div>'+
 '<div class="hero-filterbar"><span class="hero-filter-ic" aria-hidden="true">'+icon("sliders",23)+'</span>'+
 '<div class="hero-filter-copy"><strong>Find a rental that fits you</strong><span role="status">'+(filterCount?filterCount+" filter"+(filterCount===1?"":"s")+" active · "+matchCount+" rental"+(matchCount===1?"":"s")+" match":"Location, rent, property type, distance &amp; more")+'</span></div>'+
 (filterCount?'<button class="btn btn-outline hero-filter-clear" data-action="clear-filters">Clear Filters</button>':"")+
 '<button class="btn btn-filter btn-filter-home'+(filterCount?" has-filters":"")+'" data-action="open-filters" aria-haspopup="dialog" aria-expanded="false" aria-label="Filter Rentals'+(filterCount?", "+filterCount+" active":"")+'">'+icon("sliders",19)+' Filter Rentals'+(filterCount?'<span class="filter-count" aria-hidden="true">'+filterCount+'</span>':"")+'</button></div>'+
 '<div class="hero-under"><div class="hero-cats"><span>Popular:</span>'+activeCats().map(function(c){return '<button class="chip glass" data-cat-chip="'+esc(c.name)+'">'+esc(c.name)+'</button>'}).join("")+'</div>'+
  '<div class="hero-stats"><div><b>'+(state.sbLoading&&backendConfigured()?"…":published().length)+'</b><span>rentals listed</span></div><div><b>'+(state.sbLoading&&backendConfigured()?"…":new Set(published().map(function(l){return l.area})).size)+'</b><span>areas near UIU</span></div><div><b>'+(minRent?taka(minRent)+'+':"—")+'</b><span>rent from / month</span></div></div></div>'+
 '</div></section>'+
 '<section class="sec"><div class="sec-head"><div><h2>Featured rentals</h2></div><button class="btn btn-outline" data-go="explore">See all ↗</button></div>'+
 '<div class="listings">'+feat.map(listingCard).join("")+'</div>'+compareBar()+'</section>'+
 '<section class="sec"><div class="sec-head"><div><h2>Recently added</h2></div></div>'+
 '<div class="listings">'+newest.map(listingCard).join("")+'</div></section>'+
 '<section class="sec"><div class="sec-head"><div><h2>Popular areas</h2></div><button class="btn btn-outline" data-go="map">View Map ↗</button></div>'+
 '<div class="location-grid">'+AREAS.map(function(a){var st=areaStats(a);
  return '<button class="location-card" data-action="explore-area" data-name="'+esc(a.name)+'"><span style="display:flex;justify-content:space-between;align-items:center"><strong style="font-size:18px">'+esc(a.name)+'</strong><span class="dot" style="background:'+a.color+'"></span></span>'+
  (state.sbLoading&&backendConfigured()
   ?'<span class="muted small loc-line" style="margin-top:8px" role="status">Loading listings…</span><span style="display:block;margin-top:14px" aria-hidden="true"><span style="display:block;height:16px;border-radius:999px;background:var(--sage);width:60%"></span></span></button>'
   :'<span class="muted small loc-line" style="margin-top:8px">'+icon("pin",14)+' '+a.dist+' · '+st.count+' listing'+(st.count===1?"":"s")+'</span>'+
    '<span style="display:block;margin-top:14px"><strong>'+taka(st.avg)+'</strong> <span class="muted small">avg rent / month</span></span></button>')}).join("")+'</div></section>'+
 '<section class="sec"><div class="sec-head"><div><h2>How it works</h2></div></div>'+
 '<div class="steps">'+
 [["1","Search","Filter by area, rent and type."],
  ["2","Compare","Check rent, distance and facilities. Save favourites."],
  ["3","Apply","Message the owner and send your application."],
  ["4","Move in","Track your application from your dashboard."]]
 .map(function(x){return '<div class="step"><span class="n">'+x[0]+'</span><h3 style="margin-bottom:8px">'+x[1]+'</h3><p class="muted small">'+x[2]+'</p></div>'}).join("")+'</div></section>'+
 '<section class="sec"><div class="sec-head"><div><h2>Why UIU Rent?</h2></div></div>'+
 '<div class="why-grid">'+
 [["pin","Close to campus","Distance from UIU on every listing."],
  ["wallet","Clear rent","Rent, deposit and extra charges upfront."],
  ["shield","Verified landlords","Owner badge shown only after checking."],
  ["chat","Direct chat","Message owners privately."]]
 .map(function(x){return '<div class="why-card"><span class="ic" aria-hidden="true">'+icon(x[0],22)+'</span><h3 style="margin-bottom:8px">'+x[1]+'</h3><p class="muted small">'+x[2]+'</p></div>'}).join("")+'</div></section>'+
 '<section class="sec"><div class="banner-dark"><div>'+pill("FOR PROPERTY OWNERS","pill-lime")+'<h2>Have a room near UIU?</h2>'+
 '<p class="muted small">List your rental and reach UIU students.</p></div>'+
 '<button class="btn btn-lime" data-go="'+(isOwner()?"landlord-add":"register")+'" data-auth-role="landlord">'+(isOwner()?"Add New Property":"Register as Landlord")+' ↗</button></div></section>'
 )}
function filteredListings(){
 var f=state.filters;
 var list=published().filter(function(l){
  if(f.q&&!(l.name+" "+l.area+" "+addressOf(l)+" "+l.cat+" "+l.landlord+" "+l.fac.join(" ")).toLowerCase().includes(f.q.toLowerCase()))return false;
  if(f.area&&l.area!==f.area)return false;
  if(f.cat&&l.cat!==f.cat)return false;
  if(f.minRent&&l.price<parseInt(f.minRent,10))return false;
  if(f.maxRent&&l.price>parseInt(f.maxRent,10))return false;
  if(f.maxDist&&l.dist>parseFloat(f.maxDist))return false;
  if(f.fac&&!l.fac.some(function(x){return String(x).toLowerCase()===String(f.fac).toLowerCase()}))return false;
  if(f.availability==="Available now"&&isFutureListing(l))return false;if(f.availability==="future"&&!isFutureListing(l))return false;
  if(f.avail&&l.opens!=="Now"&&new Date(l.opens)>new Date(f.avail))return false;
  return true});
 var s=state.sort;
 if(s==="rent-low"||s==="rent")list.sort(function(a,b){return a.price-b.price});
 else if(s==="rent-high")list.sort(function(a,b){return b.price-a.price});
 else if(s==="dist")list.sort(function(a,b){return a.dist-b.dist});
 else if(s==="rating")list.sort(function(a,b){var ra=ratingSummary(a.id),rb=ratingSummary(b.id);return (rb?rb.avg:0)-(ra?ra.avg:0)});
 else list.sort(function(a,b){return String(b.createdAt||"").localeCompare(String(a.createdAt||""))||String(b.id).localeCompare(String(a.id))});
 return list}
function activeFilterCount(f,sort){
 var n=0;
 [f.q,f.minRent,f.maxRent,f.cat,f.availability,f.area,f.maxDist,f.fac].forEach(function(v){if(v!==null&&v!==undefined&&String(v).trim()!=="")n++});
 return n}
function filterChips(){
 var f=state.filters,chips=[];
 function chip(key,label){chips.push('<button type="button" class="filter-chip" data-clear-filter="'+key+'" aria-label="Remove filter '+esc(label)+'">'+esc(label)+' <span aria-hidden="true">\u00d7</span></button>')}
 if(f.q)chip("q",'Search: "'+f.q+'"');
 if(f.area)chip("area",f.area);
 if(f.cat)chip("cat",f.cat);
 if(f.minRent)chip("minRent","Min "+taka(f.minRent));
 if(f.maxRent)chip("maxRent","Max "+taka(f.maxRent));
 if(f.maxDist)chip("maxDist","Within "+f.maxDist+" km");
 if(f.fac)chip("fac",f.fac);
 if(f.availability)chip("availability",f.availability);
 if(!chips.length)return "";
 return '<div class="filter-chips" aria-label="Active filters"><span class="small muted" style="font-weight:700">Active filters:</span>'+chips.join("")+
  '<button type="button" class="linkbtn" data-action="clear-filters">Clear all</button></div>'}
function exploreView(){
 var f=state.filters,list=filteredListings(),count=activeFilterCount(f,state.sort);
 var shown={};list.forEach(function(l){shown[l.id]=true});
 var recent=count?[]:state.recent.filter(function(id,i,a){var l=listing(id);return a.findIndex(function(x){return idEq(x,id)})===i&&!shown[id]&&l&&l.status==="Published"}).slice(0,3);
 return shell("explore",
 '<div class="sec-head"><div><h1>Explore Rentals</h1><p role="status">'+list.length+' rental'+(list.length===1?"":"s")+' near UIU'+(count?' \u00b7 '+count+' filter'+(count===1?"":"s")+' active':"")+'</p></div>'+
 '<div class="explore-actions"><button class="btn btn-outline" data-go="map">Map \u2197</button><button class="btn btn-dark" data-go="wanted">Post Wanted</button></div></div>'+
 '<form class="explore-toolbar" data-form="explore-search" role="search">'+
 '<div class="searchwrap">'+icon("search")+'<input id="eq" type="search" placeholder="Search by title, area or facility\u2026" value="'+esc(f.q)+'" aria-label="Search rentals"></div>'+
 '<label class="explore-sort"><span class="small muted" style="font-weight:700">Sort</span><select id="esort" aria-label="Sort rentals">'+
 [["newest","Newest"],["rent-low","Lowest rent"],["rent-high","Highest rent"],["dist","Closest to UIU"],["rating",state.ratings.length?"Top rated":"Top rated (no ratings yet)"]].map(function(o){return '<option value="'+o[0]+'"'+(state.sort===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></label>'+
 '<button class="btn btn-lime btn-filter'+(count?" has-filters":"")+'" type="button" data-action="open-filters" aria-haspopup="dialog" aria-expanded="false" aria-label="Open filters'+(count?", "+count+" active":"")+'">'+icon("sliders",19)+' Filters'+(count?'<span class="filter-count" aria-hidden="true">'+count+'</span>':"")+'</button></form>'+
 filterChips()+
 (list.length?'<div class="listings">'+list.map(listingCard).join("")+'</div>'
  :emptyState("\U0001F50D","No rentals found","Try a higher budget, another area, or clear the filters.",
   '<div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap"><button class="btn btn-dark" data-action="clear-filters">Clear Filters</button><button class="btn btn-outline" data-go="wanted">Post Wanted</button></div>'))+
 compareBar()+
 (recent.length?'<section class="sec"><div class="sec-head"><div><h2>Recently viewed</h2></div></div><div class="listings">'+
   recent.map(function(id){return listingCard(listing(id))}).join("")+'</div></section>':"")
 )}
function filterDrawerHTML(){
 var f=state.filters,count=activeFilterCount(f,state.sort);
 function sel(id,label,opts,val){return '<div class="filter-field"><label for="'+id+'">'+label+'</label><select id="'+id+'"><option value="">All</option>'+opts.map(function(o){return '<option value="'+esc(o[0])+'"'+(String(val)===String(o[0])?" selected":"")+'>'+esc(o[1])+'</option>'}).join("")+'</select></div>'}
 var facSet={};published().forEach(function(l){(l.fac||[]).forEach(function(x){facSet[x]=true})});
 var facs=Object.keys(facSet).length?Object.keys(facSet).sort():["Wi-Fi","Furnished","Attached bath","Meals available","Balcony","Lift","Security"];
 var areaSet={};AREAS.forEach(function(a){areaSet[a.name]=true});published().forEach(function(l){if(l.area)areaSet[l.area]=true});
 var areaOpts=Object.keys(areaSet).sort().map(function(n){return[n,n]});
 return '<div class="filter-overlay" data-action="close-filters"><aside class="filter-drawer" role="dialog" aria-modal="true" aria-labelledby="filter-title">'+
 '<form class="filter-form" data-form="filters" id="filter-form">'+
 '<div class="filter-head"><div><h2 id="filter-title"><span class="filter-head-ic">'+icon("sliders",20)+'</span>Filter Rentals</h2>'+
 '<p id="filter-draft-count" role="status">'+(count?count+" filter"+(count===1?"":"s")+" selected":"No filters selected")+'</p></div>'+
 '<button class="filter-close" type="button" data-action="close-filters" aria-label="Close filters">'+icon("x",19)+'</button></div>'+
 '<div class="filter-body">'+
 '<div class="filter-field"><label for="fq">Search</label><div class="searchwrap">'+icon("search")+'<input id="fq" type="text" placeholder="Vatara, studio, mess…" value="'+esc(f.q)+'"></div></div>'+
 sel("farea","Location",areaOpts,f.area)+
 '<div class="filter-budget">'+
 '<div class="filter-field"><label for="fmin">Minimum Rent (৳)</label><input id="fmin" type="number" min="0" placeholder="e.g. 4000" value="'+esc(f.minRent)+'"></div>'+
 '<div class="filter-field"><label for="fmax">Maximum Rent (৳)</label><input id="fmax" type="number" min="0" placeholder="e.g. 10000" value="'+esc(f.maxRent)+'"></div></div>'+
 sel("fcat","Property Type",activeCats().map(function(c){return[c.name,c.name]}),f.cat)+
 sel("favailability","Availability",[["Available now","Available now"],["future","Available from a future date"]],f.availability)+
 sel("fdist","Distance from UIU",[["1","Within 1 km"],["1.5","Within 1.5 km"],["2","Within 2 km"],["5","Within 5 km"]],f.maxDist)+
 sel("ffac","Facility",facs.map(function(x){return[x,x]}),f.fac)+
 '<div class="filter-field"><label for="fsort">Sort by</label><select id="fsort">'+[["newest","Newest"],["rent-low","Lowest Rent"],["rent-high","Highest Rent"],["dist","Closest to UIU"],["rating",state.ratings.length?"Top rated":"Top rated (no ratings yet)"]].map(function(o){return '<option value="'+o[0]+'"'+(state.sort===o[0]?" selected":"")+'>'+o[1]+'</option>'}).join("")+'</select></div>'+
 '</div>'+
 '<div class="filter-foot"><button class="btn btn-outline" type="button" data-action="clear-filters">Clear All</button>'+
 '<button class="btn btn-dark btn-apply" type="submit">Apply Filters</button></div>'+
 '</form></aside></div>'}
var filterReturnFocus=null,filterCloseTimer=null;
function openFilterDrawer(){
 var root=document.getElementById("filter-root");if(!root||root.firstChild)return;
 filterReturnFocus=document.activeElement;
 root.innerHTML=filterDrawerHTML();
 document.body.style.overflow="hidden";
 var btn=document.querySelector('[data-action="open-filters"]');if(btn)btn.setAttribute("aria-expanded","true");
 requestAnimationFrame(function(){requestAnimationFrame(function(){
  var ov=root.querySelector(".filter-overlay");if(ov)ov.classList.add("open");
  var close=root.querySelector(".filter-close");if(close)close.focus({preventScroll:true})})})}
function closeFilterDrawer(instant,skipFocus){
 var root=document.getElementById("filter-root");if(!root||!root.firstChild)return;
 var ov=root.querySelector(".filter-overlay");
 document.body.style.overflow="";
 var btn=document.querySelector('[data-action="open-filters"]');if(btn)btn.setAttribute("aria-expanded","false");
 function done(){root.innerHTML="";
  if(!skipFocus){var target=(filterReturnFocus&&document.contains(filterReturnFocus))?filterReturnFocus:document.querySelector('[data-action="open-filters"]');
   if(target)target.focus({preventScroll:true})}
  filterReturnFocus=null}
 if(instant||!ov){done();return}
 ov.classList.remove("open");
 clearTimeout(filterCloseTimer);filterCloseTimer=setTimeout(done,340)}
function draftFilterCount(){
 function v(id){var el=document.getElementById(id);return el?el.value:""}
 return activeFilterCount({q:v("fq"),minRent:v("fmin"),maxRent:v("fmax"),cat:v("fcat"),availability:v("favailability"),area:v("farea"),maxDist:v("fdist"),fac:v("ffac")},v("fsort"))}
function updateDraftCount(){
 var el=document.getElementById("filter-draft-count");if(!el)return;
 var n=draftFilterCount();
 el.textContent=n?n+" filter"+(n===1?"":"s")+" selected":"No filters selected"}
function starRow(key,label){
 return '<div class="rate-row"><span style="font-weight:650;font-size:14px">'+label+'</span><span class="stars" role="radiogroup" aria-label="'+label+' rating">'+
 [1,2,3,4,5].map(function(n){return '<button type="button" data-star="'+key+":"+n+'" class="'+(state.stars[key]>=n?"on":"")+'" aria-label="'+n+' star'+(n>1?"s":"")+'">★</button>'}).join("")+'</span></div>'}
function viewingSlots(){var out=[],times=["10:00 AM","4:00 PM"],d=new Date();d.setDate(d.getDate()+1);
 while(out.length<6){var day=d.getDay();if(day===6||day===0||day===1){var label=d.toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});
  times.forEach(function(t){if(out.length<6)out.push(label+" "+t)})}d.setDate(d.getDate()+1)}return out}
function detailView(){
 var l=listing(state.detailId);
 if(l&&l.status!=="Published"&&state.role!=="admin"&&!(l.ownerId&&typeof sbUser!=="undefined"&&sbUser&&idEq(l.ownerId,sbUser.id))&&l.ownerEmail!==state.currentEmail)l=null;
 if(!l)return shell("explore",emptyState("🏠","Listing not found","This listing link is invalid or the listing was removed.",'<button class="btn btn-dark" data-go="explore" style="margin-top:16px">Explore Rentals</button>'));
 var notOpen=l.status!=="Published";
 var photos=(l.gallery&&l.gallery.length)?l.gallery.slice(0,6):[l.img,IMGS.single,IMGS.shared,IMGS.mess].filter(function(v,i,a){return a.indexOf(v)===i}).slice(0,3);
 var main=photos[Math.min(state.detailImg,photos.length-1)];
 var photoIdx=photos.indexOf(main);
 var saved=hasId(state.saved,l.id),comp=hasId(state.compare,l.id);
 var slots=viewingSlots();
 var rs=ratingSummary(l.id);
 var myRatings=state.ratings.filter(function(r){return idEq(r.listingId,l.id)});
 var applyBtn=isUser()
  ?(notOpen?'<button class="btn btn-lime btn-block btn-lg" disabled style="margin-top:18px">'+esc(l.status)+' — not accepting applications</button>':'<button class="btn btn-lime btn-block btn-lg" data-action="apply" style="margin-top:18px">Apply for Rental '+icon("arrow",18)+'</button><p class="muted tiny" style="margin-top:12px;text-align:center">The landlord can accept or reject your request.</p>')
  :'<button class="btn btn-lime btn-block btn-lg" data-action="apply" style="margin-top:18px">'+icon("lock",17)+' Log in as Student to apply</button><p class="muted tiny" style="margin-top:12px;text-align:center">'+(state.role==="guest"?"Only logged-in students can apply.":"Only logged-in students can apply.")+'</p>';
 var canRate=isUser()&&state.applications.some(function(a){return idEq(a.listingId,l.id)&&a.status==="Approved"});
 var rateBox=isUser()&&!canRate
  ?'<div class="locked-card"><p style="font-weight:700;margin:8px 0 4px">Ratings open after approval</p><p class="muted small">You can rate this property after your application is approved.</p></div>'
  :isUser()
  ?starRow("property","Property")+starRow("owner","Landlord ("+esc(l.landlord)+")")+
   '<form data-form="review" style="margin-top:12px"><div class="field"><label class="flabel" for="review">Your comment</label><input id="review" type="text" placeholder="What was your experience like?"></div>'+
   '<button class="btn btn-dark" type="submit">Post rating ★</button></form>'
  :'<div class="locked-card"><p class="empty-ic" aria-hidden="true">'+icon("lock",26)+'</p><p style="font-weight:700;margin:8px 0 4px">Log in as a Student to rate</p>'+
   '<button class="btn btn-dark btn-sm" data-action="go-login" style="margin-top:14px">Go to login page</button></div>';
 return shell("explore",
 '<div class="back-row"><button class="btn btn-outline btn-sm" data-go="explore">← Back to Listings</button></div>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap">'+pill(l.cat)+pill(l.dist.toFixed(1)+" km from UIU · "+walkMins(l.dist)+" min walk")+(l.featured?pill("★ Featured","pill-lime"):"")+pill(availabilityOf(l),availabilityOf(l)==="Available now"?"pill-lime":"pill-peach")+'</div>'+
 '<div class="sec-head" style="margin-top:14px"><div><h1>'+esc(l.name)+'</h1><p class="loc-line">'+icon("pin",16)+' '+esc(addressOf(l))+' · '+ratingText(l)+'</p><div class="meta-row"><span>'+icon("bed",16)+' '+bedsLabel(l)+'</span><span>'+icon("bath",16)+' '+bathsOf(l)+' bathroom'+(bathsOf(l)>1?'s':'')+'</span><span>'+icon("home",16)+' '+esc(l.cat)+'</span><span>'+icon("calendar",15)+' '+(l.opens==="Now"?"Available now":"Available from "+esc(l.opens))+'</span></div></div>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-outline" data-save="'+l.id+'">'+icon("heart",16)+' '+(saved?"Saved":"Save")+'</button>'+
 '<button class="btn btn-outline" data-compare="'+l.id+'">'+icon(comp?"check":"plus",16)+' '+(comp?"Comparing":"Compare")+'</button>'+
 '<button class="btn btn-outline" data-action="detail-map">Map ↗</button></div></div>'+
 '<div class="detail-grid"><div><div class="gallery"><img class="main" src="'+esc(main)+'" alt="'+esc(l.alt)+'" fetchpriority="high" decoding="async">'+
 '<button class="gal-arrow prev" data-photo="'+((photoIdx-1+photos.length)%photos.length)+'" aria-label="Previous photo">'+icon("chevL",20)+'</button>'+
 '<button class="gal-arrow next" data-photo="'+((photoIdx+1)%photos.length)+'" aria-label="Next photo">'+icon("chevR",20)+'</button>'+
 '<span class="gal-count">'+(photoIdx+1)+' / '+photos.length+'</span></div>'+
 '<div class="thumbs">'+photos.map(function(p,i){return '<button data-photo="'+i+'" class="'+(main===p?"on":"")+'" aria-label="Photo '+(i+1)+'"><img src="'+esc(p)+'" alt="" loading="lazy" decoding="async"></button>'}).join("")+'</div>'+
 '<div class="card"><h2>About</h2><p class="muted" style="margin-top:10px">'+esc(l.about)+'</p>'+
 '<h3 style="margin-top:20px">Facilities</h3><div class="chips">'+l.fac.map(function(c){return '<span class="chip fac-chip">'+icon("check",14)+' '+esc(c)+'</span>'}).join("")+'</div>'+
 '<h3 style="margin-top:20px">Rules</h3><ul style="margin:10px 0 0;padding-left:20px;color:var(--muted)">'+l.rules.map(function(r){return "<li>"+esc(r)+"</li>"}).join("")+'</ul></div>'+
 '<div class="card" style="margin-top:20px"><div class="card-head"><div><h2>Location</h2><p class="muted small">'+esc(addressOf(l))+' · '+l.dist.toFixed(1)+' km · '+walkMins(l.dist)+' min walk</p></div><button class="btn btn-outline btn-sm" data-go="map">Map ↗</button></div><div id="detail-map" class="real-map detail-real-map" role="region" aria-label="Real map showing this property and UIU campus"></div><p class="muted tiny" style="margin-top:8px">Real map © OpenStreetMap contributors · <a href="https://www.openstreetmap.org/?mlat='+coordsOf(l).lat+'&mlon='+coordsOf(l).lng+'#map=15/'+coordsOf(l).lat+'/'+coordsOf(l).lng+'" target="_blank" rel="noopener">Open in OpenStreetMap ↗</a></p></div>'+
 '<div class="card" style="margin-top:20px"><div class="card-head"><div><h2>Ratings</h2></div><strong>'+(rs?"★ "+rs.avg.toFixed(1)+" · "+rs.count+" rating"+(rs.count>1?"s":""):"No ratings yet")+'</strong></div>'+
 (rs?'<div class="kv"><span class="muted">Property rating</span><strong>★ '+rs.avg.toFixed(1)+'</strong></div><div class="kv"><span class="muted">Landlord rating ('+esc(l.landlord)+')</span><strong>★ '+rs.ownerAvg.toFixed(1)+'</strong></div>'+
   myRatings.map(function(r){return '<div class="comment"><strong>'+esc(r.user)+'</strong> · Property ★ '+r.property+' · Landlord ★ '+r.owner+(r.comment?' — “'+esc(r.comment)+'”':"")+'<span class="muted tiny" style="display:block">'+esc(r.time)+'</span></div>'}).join("")
  :'<p class="muted">No ratings yet.</p>')+
 '<hr class="divider">'+rateBox+'</div></div>'+
 '<div class="stack"><div class="card rent-card"><p class="eyebrow">Monthly rent</p><p class="bigstat" style="margin:8px 0">'+taka(l.price)+'</p>'+
 '<div class="kv"><span class="muted">Deposit</span><strong>'+taka(l.deposit)+'</strong></div>'+
 '<div class="kv"><span class="muted">Extra charges</span><strong>'+esc(l.extra)+'</strong></div>'+
 '<div class="kv"><span class="muted">Availability</span><strong>'+(l.opens==="Now"?"Available now":"From "+esc(l.opens))+'</strong></div>'+
 '<div class="kv"><span class="muted">Distance to UIU</span><strong>'+l.dist.toFixed(1)+' km · '+walkMins(l.dist)+' min walk</strong></div>'+
 applyBtn+'</div>'+
 '<div class="card"><p class="eyebrow" style="margin-bottom:12px">Landlord</p>'+
 '<div style="display:flex;gap:13px;align-items:center">'+avatarHtml(l.landlord,l.ownerAvatar,"dark")+'<div><h3>'+esc(l.landlord)+'</h3><p class="muted small">Landlord · '+esc(l.area)+'</p></div></div>'+
 '<div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">'+pill("Landlord")+(l.verified?pill("✓ Verified landlord"):pill("Verification pending","pill-peach"))+'</div>'+
 (l.postedBy?'<div class="kv" style="margin-top:14px"><span class="muted">Posted by</span><strong>'+esc(l.postedBy)+' (Student)</strong></div><div class="kv"><span class="muted">Verified by</span><strong>'+esc(l.landlord)+' (Owner)</strong></div>':"")+
 '<div class="kv" style="margin-top:14px"><span class="muted">Contact</span><strong>'+esc(l.contact?l.contact:(backendConfigured()?"Hidden for privacy":"Log in to see contact"))+'</strong>'+(backendConfigured()&&l.backendId&&!l.contact?' <button class="dl" data-action="reveal-contact" data-id="'+l.id+'">Show contact</button>':"")+'</div>'+
 '<button class="btn btn-dark btn-block btn-lg" data-action="message-owner" style="margin-top:16px">'+icon(isUser()?"chat":"lock",17)+' Message landlord</button>'+
 '<p class="muted tiny" style="margin-top:10px;text-align:center">Only you and the landlord see this chat.</p>'+
 '<button class="btn btn-block" data-action="report" data-target="'+esc(l.name)+' listing" style="color:var(--red);margin-top:6px">Report this listing</button></div>'+
 '<div class="card"><h2 style="margin-bottom:14px">Book a viewing</h2>'+
 '<div class="slot-grid">'+slots.map(function(s){return '<button class="slot'+(state.slot===s?" on":"")+'" data-slot="'+s+'">'+s+'</button>'}).join("")+'</div>'+
 '<button class="btn btn-outline btn-block" data-action="book-viewing" style="margin-top:14px">Request viewing</button></div>'+
 '</div></div>'+
 '<div class="back-row" style="margin-top:28px"><button class="btn btn-outline" data-go="explore">← Back to Listings</button><button class="btn btn-dark" data-go="map">View Map ↗</button></div>'+
 '<section class="sec"><div class="sec-head"><div><h2>Similar rentals</h2></div><button class="btn btn-outline" data-go="explore">See all ↗</button></div>'+
 '<div class="listings">'+published().filter(function(x){return !idEq(x.id,l.id)}).sort(function(a,b){return (b.cat===l.cat)-(a.cat===l.cat)||Math.abs(a.price-l.price)-Math.abs(b.price-l.price)}).slice(0,3).map(listingCard).join("")+'</div></section>'+compareBar()
 )}
function mapPreviewHtml(sel){
 return '<strong>'+esc(sel.name)+'</strong> '+pill(sel.cat)+
 '<p class="muted small" style="margin:8px 0 12px">'+esc(sel.area)+' · '+sel.dist.toFixed(1)+' km from UIU ('+walkMins(sel.dist)+' min walk) · '+taka(sel.price)+'/month · '+esc(availabilityOf(sel))+' · Landlord: '+esc(sel.landlord)+'</p>'+
 '<button class="btn btn-dark btn-block" data-detail="'+sel.id+'">View Details \u2192</button>'}
function mapView(){
 ensureListingCoords();
 var inBand=published().filter(function(l){
  if(l.dist>state.mapBand)return false;
  if(state.mapQ&&!(l.name+" "+l.area+" "+addressOf(l)+" "+l.cat).toLowerCase().includes(state.mapQ.toLowerCase()))return false;
  if(state.mapMin&&l.price<parseInt(state.mapMin,10))return false;
  if(state.mapMax&&l.price>parseInt(state.mapMax,10))return false;
  return true});
 var sel=inBand.find(function(l){return idEq(l.id,state.mapSel)})||inBand[0]||null;
 if(sel)state.mapSel=sel.id;
 return shell("map",
 '<div class="sec-head"><div><h1>Rentals near UIU</h1><p>Map around United International University. Tap a pin to preview a rental.</p></div>'+
 '<button class="btn btn-outline" data-go="explore">List view ↗</button></div>'+
 '<form class="map-tools" data-form="map-filter"><div class="searchwrap">'+icon("search")+'<input id="mapq" type="text" placeholder="Search area or property…" value="'+esc(state.mapQ)+'" aria-label="Location search"></div>'+
 '<input id="mapmin" type="number" min="0" placeholder="Min rent" value="'+esc(state.mapMin)+'" aria-label="Minimum rent">'+
 '<input id="mapmax" type="number" min="0" placeholder="Max rent" value="'+esc(state.mapMax)+'" aria-label="Maximum rent">'+
 '<span style="display:flex;gap:8px"><button class="btn btn-dark" type="submit">Search</button><button class="btn btn-outline" type="button" data-action="clear-map-filters">Clear</button></span></form>'+
 '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:16px"><div class="chips" style="margin:0">'+[1,2,3,5].map(function(b){return '<button class="chip'+(Number(state.mapBand)===b?" on":"")+'" data-band="'+b+'">Within '+b+' km</button>'}).join("")+'</div>'+
 '<div style="display:flex;gap:12px;flex-wrap:wrap" aria-label="Category legend">'+activeCats().map(function(c){return '<span class="small" style="display:inline-flex;gap:6px;align-items:center"><span class="dot" style="background:'+catColor(c.name)+'"></span>'+esc(c.name)+'</span>'}).join("")+'</div></div>'+
 '<div class="map-grid"><section class="card"><h2>Rentals</h2><p class="muted small" style="margin-top:4px">'+inBand.length+' listings · Within '+state.mapBand+' km of UIU</p>'+
 (inBand.length?inBand.map(function(l){return '<button class="mini'+(idEq(l.id,state.mapSel)?" sel":"")+'" data-pin="'+l.id+'"><span class="mini-top"><span style="display:inline-flex;gap:6px;align-items:center">'+pill(l.dist.toFixed(1)+" km · "+walkMins(l.dist)+" min walk")+'<span class="dot" style="background:'+catColor(l.cat)+'"></span></span><strong>'+taka(l.price)+'</strong></span><strong style="display:block">'+esc(l.name)+'</strong><span class="muted small">'+esc(l.area)+' · '+esc(l.cat)+' · '+ratingText(l)+'</span><span class="muted small" style="display:block">Landlord: '+esc(l.landlord)+'</span><span class="meta-row"><span>'+icon("bed",15)+' '+bedsLabel(l)+'</span><span>'+icon("bath",15)+' '+bathsOf(l)+'</span></span></button>'}).join(""):emptyState("🗺","No properties on this map","Try another location or a wider rent range.",'<button class="btn btn-dark" data-action="clear-map-filters" style="margin-top:16px">Clear Map Filters</button>'))+
 (sel?'<div class="subcard" id="map-preview" style="margin-top:18px">'+mapPreviewHtml(sel)+'</div>':"")+
 '</section>'+
 '<section class="mapbox real-mapbox" aria-label="Map of rentals around UIU"><div id="real-map" class="real-map" role="region" aria-label="OpenStreetMap showing rentals around the UIU campus"></div>'+
 '<span class="map-tag">© OpenStreetMap contributors · UIU campus marked</span></section></div>'
 )}

/* ================= COMMUNITY / PEOPLE ================= */
var POST_TYPES=["All","Accommodation wanted","Roommate wanted","Rental advice","General discussion","Announcement"];
function lockedBox(title,text){
 return '<div class="locked-card"><p class="empty-ic" aria-hidden="true">'+icon("lock",26)+'</p><p style="font-weight:700;margin:8px 0 4px">'+title+'</p><p class="muted small">'+text+'</p>'+
 '<button class="btn btn-dark btn-sm" data-action="go-login" style="margin-top:14px">Go to login page</button></div>'}
function communityView(){
 var posts=state.posts.filter(function(p){return state.postFilter==="All"||p.type===state.postFilter});
 var canPost=isUser()||isOwner()||state.role==="admin";
 return shell("community",
 '<div class="sec-head"><div><h1>Community</h1><p>Roommate requests, advice and announcements.</p></div>'+
 '<button class="btn btn-outline" data-go="roommates">Roommates ↗</button></div>'+
 '<div class="cols-uneven"><div>'+
 (canPost?'<section class="card" style="margin-bottom:20px"><h2 style="margin-bottom:14px">Create a post</h2>'+
  '<form data-form="new-post"><div class="grid2"><div class="field"><label class="flabel" for="nptype">Post type</label><select id="nptype">'+POST_TYPES.slice(1).filter(function(t){return t!=="Announcement"||state.role==="admin"}).map(function(t){return "<option>"+t+"</option>"}).join("")+'</select></div>'+
  '<div class="field"><label class="flabel" for="nparea">Area (optional)</label><select id="nparea"><option value="">Any area</option>'+AREAS.map(function(a){return "<option>"+a.name+"</option>"}).join("")+'</select></div></div>'+
  '<div class="field"><label class="flabel" for="nptext">Your post</label><textarea id="nptext" placeholder="e.g. Looking for a shared room near UIU. Budget ৳ 4,000–6,000. Move-in from January." required></textarea></div>'+
  '<button class="btn btn-dark" type="submit">Post to community →</button>'+
  '<span class="muted tiny" style="margin-left:12px">Posting as '+esc(me().name)+' ('+me().role+')</span></form></section>'
  :'<div style="margin-bottom:20px">'+lockedBox("Log in to post","Guests can read posts. Log in to post or comment.")+'</div>')+
 '<div class="chips" style="margin-bottom:18px">'+POST_TYPES.map(function(t){return '<button class="chip'+(state.postFilter===t?" on":"")+'" data-postfilter="'+t+'">'+t+'</button>'}).join("")+'</div>'+
 '<div class="feed">'+(posts.length?posts.map(function(p){
  return '<article class="post"><div class="post-head">'+avatarHtml(p.author,minePost(p)?state.profile.avatar:p.avatar)+'<span style="flex:1;min-width:160px"><strong>'+esc(p.author)+'</strong> '+pill(p.authorRole)+(p.verified?' '+pill("✓ Verified"):"")+
  '<span class="muted small" style="display:block">Posted by '+esc(p.author)+' · '+esc(p.time)+'</span></span>'+pill(p.type)+'</div>'+
  '<p>'+esc(p.text)+'</p>'+
  p.comments.map(function(c){return '<div class="comment">'+avatarHtml(c.who,c.mine?state.profile.avatar:c.avatar,"sm")+' <strong>'+esc(c.who)+'</strong> ('+esc(c.role||"Student")+') · '+esc(c.text)+'</div>'}).join("")+
  (idEq(state.commentOpen,p.id)?'<form data-form="comment" data-postid="'+p.id+'" style="margin-top:14px"><div class="chat-form"><input id="comment-'+p.id+'" type="text" placeholder="Write a comment…" aria-label="Comment"><button class="btn btn-dark btn-sm" type="submit">Comment</button></div></form>':"")+
  '<div class="post-actions"><button class="actbtn'+(p.liked?" on":"")+'" data-like="'+p.id+'">'+(p.liked?"♥":"♡")+' '+p.likes+'</button>'+
  '<button class="actbtn" data-comment-toggle="'+p.id+'">'+icon("chat",15)+' '+p.comments.length+' comments</button>'+
  
  (minePost(p)?'<button class="actbtn" data-edit-post="'+p.id+'">Edit</button><button class="actbtn" data-delete-post="'+p.id+'">Delete post</button>'
         :'<button class="actbtn" data-action="report" data-target="community post by '+esc(p.author)+'">Report</button>')+
  '</div></article>'}).join("")
  :emptyState("💬",state.postFilter==="All"?"No posts yet":"No posts of this type yet","No posts yet — be the first to post.",loggedIn()?"":'<button class="btn btn-dark" data-go="login" data-auth-role="student" style="margin-top:16px">Log in to post</button>'))+'</div></div>'+
 '<aside class="stack"><section class="card"><h2>Stay safe</h2><ul style="margin:12px 0 0;padding-left:20px;color:var(--muted);font-size:14px">'+
 '<li>Never pay an advance to an unverified account.</li><li>Meet and view the room before paying a deposit.</li><li>Report scams — admins moderate the feed.</li><li>Be kind; this is your campus community.</li></ul>'+
 '<button class="btn btn-outline btn-block" data-go="support" style="margin-top:16px">Safety center</button></section>'+
 '<section class="card"><h2>Looking for a room?</h2><p class="muted small" style="margin:8px 0 14px">Post what you need. Owners can send offers.</p>'+
 '<button class="btn btn-dark btn-block" data-go="wanted">Post Wanted</button></section>'+
 '<section class="card"><h2>Feedback</h2><p class="muted small" style="margin:8px 0 14px">Help us improve UIU Rent.</p>'+
 '<button class="btn btn-outline btn-block" data-action="feedback">★ Give feedback</button></section></aside></div>'
 )}
function roommatesView(){
 var rf=state.roomFilter;
 var approved=state.roommates.filter(function(r){return roommateStatus(r)==="Approved"&&!r.mine});
 var roommates=approved.filter(function(r){
  if(rf.area&&r.area!==rf.area)return false;
  if(rf.type&&r.type.indexOf(rf.type)===-1)return false;
  if(rf.budget){var nums=String(r.budget).replace(/,/g,"").match(/\d+/g)||[];if(nums.length&&parseInt(nums[0],10)>parseInt(rf.budget,10))return false}
  return true});
 var own=isUser()?state.roommates.find(function(r){return r.mine}):null;
 var photoPreview=state.roommateImg||(own?own.photo:"")||state.profile.avatar||"";
 var postSection;
 if(isUser()){
  postSection='<section class="card" style="margin-top:22px"><h2 style="margin-bottom:6px">'+(own?"Your roommate post":"Post your roommate need")+'</h2>'+
  '<p class="muted small" style="margin-bottom:14px">Add your picture and all information. The owner checks every post first — it shows to other students only after owner approval.</p>'+
  (own?'<div class="people" style="grid-template-columns:minmax(0,420px);margin-bottom:18px">'+roommateCard(own,{own:true})+'</div>':"")+
  '<form data-form="roommate-profile" novalidate>'+
  '<div class="field"><span class="flabel">Your picture *</span>'+
  (photoPreview?'<img class="preview-img" src="'+esc(photoPreview)+'" alt="Your roommate post picture preview" style="height:180px">':"")+
  '<button type="button" class="upload" id="rm-photo" data-upload="roommate">'+(photoPreview?"✓ Picture added — tap to change":"+ Add your picture")+'</button>'+
  '<input type="file" accept="image/*" id="upload-roommate" hidden>'+
  '<p class="muted tiny" style="margin-top:6px">'+(state.roommateImg||(own&&own.photo)?"This picture shows on your roommate card after approval.":state.profile.avatar?"Your profile picture will be used — tap to use a different picture.":"A clear picture of yourself is required — the owner checks it before approving your post. Add a profile picture first if you want to reuse it here.")+'</p></div>'+
  '<div class="grid3">'+
  '<div class="field"><label class="flabel" for="rm-budget">Budget *</label><input id="rm-budget" type="text" placeholder="e.g. ৳ 5,000–6,500" value="'+esc(own?own.budget:"")+'"></div>'+
  '<div class="field"><label class="flabel" for="rm-area">Preferred area *</label><select id="rm-area"><option value="">Select area</option>'+AREAS.map(function(a){return '<option'+(own&&own.area===a.name?' selected':'')+'>'+a.name+'</option>'}).join("")+'</select></div>'+
  '<div class="field"><label class="flabel" for="rm-type">Room type *</label><select id="rm-type"><option value="">Select room type</option>'+['Shared','Mess','Apartment share','Shared / Mess'].map(function(t){return '<option'+(own&&own.type===t?' selected':'')+'>'+t+'</option>'}).join("")+'</select></div></div>'+
  '<div class="grid3"><div class="field"><label class="flabel" for="rm-move">Move-in date *</label><input id="rm-move" type="date" value="'+esc(roommateMoveIso(own))+'"></div>'+
  '<div class="field"><label class="flabel" for="rm-need">Roommates needed *</label><input id="rm-need" type="number" min="1" max="5" value="'+(own?own.need:1)+'"></div>'+
  '<div class="field"><label class="flabel" for="rm-study">Study routine *</label><input id="rm-study" type="text" placeholder="e.g. Late-night study" value="'+esc(own?own.study:"")+'"></div></div>'+
  '<div class="grid2"><div class="field"><label class="flabel" for="rm-clean">Cleanliness *</label><select id="rm-clean"><option value="">Select</option>'+['Very tidy','Tidy','Relaxed'].map(function(t){return '<option'+(own&&own.clean===t?' selected':'')+'>'+t+'</option>'}).join("")+'</select></div>'+
  '<div class="field"><label class="flabel" for="rm-smoke">Smoking *</label><select id="rm-smoke"><option value="">Select</option>'+['Non-smoker','Smoker','Outside only'].map(function(t){return '<option'+(own&&own.smoke===t?' selected':'')+'>'+t+'</option>'}).join("")+'</select></div></div>'+
  '<div class="field"><label class="flabel" for="rm-about">About you *</label><textarea id="rm-about" placeholder="Department, habits, what you are looking for.">'+esc(own?own.about:"")+'</textarea></div>'+
  '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-dark" type="submit">'+(own?"Save and send for owner approval again":"Send for owner approval")+'</button>'+
  (own?'<button class="btn btn-danger" type="button" data-roommate-delete="'+own.id+'">Delete my post</button>':"")+'</div>'+
  '<p class="muted tiny" style="margin-top:10px">Editing your post sends it back to Pending owner approval.</p></form></section>';
 }else if(state.role==="admin"){
  postSection='<section class="card" style="margin-top:22px"><h2 style="margin-bottom:6px">Roommate post approvals</h2>'+
  '<p class="muted small" style="margin-bottom:14px">'+pendingRoommates().length+' roommate post(s) waiting for your approval. Students post here; only you (the owner) can approve them.</p>'+
  '<button class="btn btn-dark" data-go="admin-verify">Review roommate posts →</button></section>';
 }else if(isOwner()){
  postSection='<section class="card" style="margin-top:22px"><h2 style="margin-bottom:6px">Post your roommate need</h2>'+
  '<p class="muted small">Roommate posts are for students. As a landlord you can browse approved student posts above and message students from Wanted posts.</p></section>';
 }else{
  postSection='<div style="margin-top:22px">'+lockedBox("Log in as a Student to post","Students can post their roommate need with a picture. The owner approves it before other students see it.")+'</div>';
 }
 return shell("roommates",
 '<div class="sec-head"><div><h1>Find a roommate</h1><p>Owner-approved student posts. Match on budget, area and move-in date.</p></div></div>'+
 '<form class="filterbar" data-form="room-filter"><div class="filter-grid" style="grid-template-columns:1fr 1fr 1fr auto">'+
  '<select id="rmarea" aria-label="Preferred area"><option value="">Any area</option>'+AREAS.map(function(a){return '<option'+(rf.area===a.name?' selected':'')+'>'+a.name+'</option>'}).join("")+'</select>'+
  '<select id="rmbudget" aria-label="Budget"><option value="">Any budget</option>'+[4000,6000,8000,10000,15000].map(function(b){return '<option value="'+b+'"'+(rf.budget===String(b)?' selected':'')+'>Up to '+taka(b)+'</option>'}).join("")+'</select>'+
  '<select id="rmtype" aria-label="Room type"><option value="">Any room type</option>'+['Shared','Mess','Apartment share'].map(function(t){return '<option'+(rf.type===t?' selected':'')+'>'+t+'</option>'}).join("")+'</select>'+
 '<span style="display:flex;gap:8px"><button class="btn btn-dark" type="submit">Filter</button><button class="btn btn-outline" type="button" data-action="clear-room-filters">Clear Filters</button></span></div></form>'+
  (roommates.length?'<div class="people">'+roommates.map(function(r){return roommateCard(r)}).join("")+'</div>'
  :emptyState("🧑‍🤝‍🧑",approved.length?"No roommates match those filters":"No approved roommate posts yet",
    approved.length?"Try another area, budget or room type.":"No roommate posts yet — be the first to post your roommate need below.",
    approved.length?'<button class="btn btn-dark" data-action="clear-room-filters" style="margin-top:16px">Clear Filters</button>'
     :(isUser()?"":'<button class="btn btn-dark" data-go="login" data-auth-role="student" style="margin-top:16px">Log in as Student to post</button>')))+
 incomingRoomHtml()+postSection+
 '<div class="banner-pale"><strong>Stay safe.</strong><span class="muted">Meet on campus first. Report anything that feels off.</span></div>'
 )}
function incomingRoomHtml(){
 if(!isUser()||!state.incomingRoom||!state.incomingRoom.length)return "";
 return '<section class="card" style="margin-top:22px"><h2 style="margin-bottom:6px">Roommate requests for you</h2>'+
 '<p class="muted small" style="margin-bottom:14px">Students who want to connect about your roommate post.</p>'+
 state.incomingRoom.map(function(r){
  return '<div class="kv"><span>'+avatarHtml(r.fromName,r.fromAvatar,"sm")+' <strong>'+esc(r.fromName)+'</strong> wants to connect</span>'+
  (r.status==="accepted"?pill("Accepted","pill-lime")+' <button class="dl" data-go="messages">Open chat</button>'
   :r.status==="declined"?pill("Declined","pill-red")
   :'<span style="display:flex;gap:10px"><button class="dl" data-room-accept="'+r.id+'">Accept</button><button class="dl" data-room-decline="'+r.id+'" style="color:var(--red)">Decline</button></span>')+'</div>'}).join("")+'</section>'}
function roommateApprovalsHtml(){
 var pend=pendingRoommates();
 var done=state.roommates.filter(function(r){return roommateStatus(r)!=="Pending"});
 return '<section class="card" id="approvals-roommate" style="margin-bottom:20px;scroll-margin-top:90px"><div class="card-head"><div><h2>Roommate post approvals</h2>'+
 '<p class="muted small">Students post their roommate need with a picture. Approve it to show it to other students, or reject with a reason.</p></div>'+
 pill(pend.length+" pending",pend.length?"pill-peach":"")+'</div>'+
 (pend.length?'<div class="people">'+pend.map(function(r){return roommateCard(r,{admin:true})}).join("")+'</div>'
  :'<p class="muted small">No roommate posts waiting. New student posts will appear here for your approval.</p>')+
 (done.length?'<h3 style="margin:20px 0 10px">Decided roommate posts ('+done.length+')</h3>'+
  done.map(function(r){var st=roommateStatus(r);
   return '<div class="kv"><span>'+avatarHtml(r.name,roommatePhoto(r),"sm")+' <strong>'+esc(r.name)+'</strong> · '+esc(r.area)+' · '+esc(r.budget)+
   (st==="Rejected"&&r.reason?'<span class="muted small" style="display:block">Reason: '+esc(r.reason)+'</span>':"")+
   '</span>'+statusPill(st)+'</div>'}).join(""):"")+
 '</section>'}
function validateWantedForm(v){var errs=[];if(!v.title||v.title.length<3)errs.push(["wtitle","Add a title, e.g. Shared room near UIU."]);if(!v.budget||!/\d/.test(v.budget))errs.push(["wbudget","Enter your budget range, e.g. 4,000–6,000."]);if(!v.moveIn)errs.push(["wmove","Choose your move-in date (day/month/year)."]);else if(new Date(v.moveIn)<new Date(new Date().toDateString()))errs.push(["wmove","Move-in date cannot be in the past."]);if(!(v.need>=1&&v.need<=5))errs.push(["wneed","Roommates needed must be at least 1."]);return errs}
function wantedView(){
 var myOffers=state.offers.filter(function(o){var w=state.wanted.find(function(x){return idEq(x.id,o.wantedId)});return w&&minePost(w)});
 var postBox=isUser()
  ?'<section class="card"><h2 style="margin-bottom:16px">Post what you need</h2>'+
   '<form data-form="new-wanted" novalidate><div class="field"><label class="flabel" for="wtitle">Title</label><input id="wtitle" type="text" placeholder="e.g. Shared room near UIU" required></div>'+
   '<div class="grid2"><div class="field"><label class="flabel" for="wbudget">Budget range (BDT)</label><input id="wbudget" type="text" placeholder="4,000–6,000" required></div>'+
   '<div class="field"><label class="flabel" for="warea">Preferred area</label><select id="warea">'+AREAS.map(function(a){return "<option>"+a.name+"</option>"}).join("")+'</select></div></div>'+
   '<div class="grid2"><div class="field"><label class="flabel" for="wtype">Room type</label><select id="wtype">'+activeCats().map(function(c){return "<option>"+esc(c.name)+"</option>"}).join("")+'</select></div>'+
   '<div class="field"><label class="flabel" for="wmove">Move-in date (day/month/year) *</label><input id="wmove" type="date" required></div></div>'+
   '<div class="field"><label class="flabel" for="wneed">Roommates needed *</label><input id="wneed" type="number" min="1" max="5" value="1" required></div>'+
   '<div class="field"><label class="flabel" for="wprefs">Preferences</label><textarea id="wprefs" placeholder="e.g. Furnished room with Wi-Fi, quiet building."></textarea></div>'+
   '<button class="btn btn-dark btn-block" type="submit">Publish wanted post →</button>'+
   '<p class="muted tiny" style="margin-top:10px;text-align:center">Posting as '+esc(me().name)+' (Student) — landlords will see your name.</p></form></section>'
  :isOwner()
   ?'<section class="card"><h2 style="margin-bottom:8px">You are the Landlord</h2><p class="muted small">These are students looking for a place. Send an offer on any post — it arrives in that user\'s private inbox, and only you two can see the conversation.</p>'+
    '<button class="btn btn-dark btn-block" data-go="messages" style="margin-top:16px">'+icon("chat",16)+' Open my inbox</button></section>'
   :lockedBox("Log in as a Student to post","Guests can read wanted posts, but only a logged-in Student can post what they need. Landlords log in to send offers.");
 return shell("wanted",
 '<div class="sec-head"><div><h1>Students looking for a place</h1><p>Students post what they need. Landlords send offers.</p></div></div>'+
 '<div class="cols-uneven"><div class="stack">'+
 state.wanted.filter(function(w){return w.status==="Open"||minePost(w)||state.role==="admin"}).map(function(w){
  return '<article class="post"><div class="post-head">'+avatarHtml(w.author,minePost(w)?state.profile.avatar:w.avatar)+'<span style="flex:1;min-width:160px"><strong>'+esc(w.author)+'</strong> '+pill("Student")+(w.verified?' '+pill("✓ Verified student"):pill("Verification pending","pill-peach"))+
  '<span class="muted small" style="display:block">Posted by '+esc(w.author)+' · '+esc(w.area)+' · Move-in '+esc(w.moveIn)+'</span></span>'+statusPill(w.status)+'</div>'+
  '<h3>'+esc(w.title)+'</h3><p class="muted" style="margin-top:6px">'+esc(w.prefs)+'</p>'+
  '<div class="chips"><span class="chip">Budget '+esc(w.budget)+'</span><span class="chip">'+esc(w.type)+'</span>'+(w.need?'<span class="chip">Needs '+w.need+' roommate'+(w.need>1?"s":"")+'</span>':"")+'</div>'+
  '<div class="post-actions">'+
  (minePost(w)?'<button class="actbtn" data-wanted-toggle="'+w.id+'">'+(w.status==="Open"?"Pause post":"Reopen post")+'</button><button class="actbtn" data-wanted-close="'+w.id+'">Close post</button><button class="actbtn" data-wanted-delete="'+w.id+'">Delete post</button>'
         :'<button class="actbtn" data-send-offer="'+w.id+'">'+(isOwner()?"Send an offer (Landlord)":"Send an offer (Landlord)")+'</button><button class="actbtn" data-action="report" data-target="wanted post by '+esc(w.author)+'">Report</button>')+
  '</div></article>'}).join("")+
 (myOffers.length?'<section class="card"><div class="card-head"><h2>Offers for your post</h2>'+pill(myOffers.filter(function(o){return o.status==="Pending"}).length+" pending","pill-peach")+'</div>'+
  myOffers.map(function(o){return '<div class="subcard" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>'+esc(o.listing)+'</strong>'+statusPill(o.status)+'</div>'+
  '<p class="muted small" style="margin:8px 0">From '+esc(o.from)+' (Landlord) · '+taka(o.rent)+'/month · '+esc(o.note)+'</p>'+
  (o.status==="Pending"?'<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-dark btn-sm" data-offer-accept="'+o.id+'">Accept offer</button><button class="btn btn-outline btn-sm" data-offer-reject="'+o.id+'">Reject</button><button class="btn btn-outline btn-sm" data-go="messages">Message landlord</button></div>':"")+'</div>'}).join("")+'</section>':"")+
 (state.wanted.length?"":emptyState("🏠","No wanted posts yet","No posts yet — be the first to post what you need.",isUser()?"":'<button class="btn btn-dark" data-go="login" data-auth-role="student" style="margin-top:16px">Log in as Student to post</button>'))+
 '</div>'+postBox+'</div>'
 )}
function convOther(c){return isUser()?{name:c.ownerName,role:"Landlord",avatar:c.ownerAvatar||""}:{name:c.userName,role:"Student",avatar:c.studentAvatar||""}}
function messagesView(){
 var blockedHtml=(state.blocks&&state.blocks.length)?'<section class="card" style="margin-bottom:16px"><h2 style="margin-bottom:10px">Blocked users</h2>'+state.blocks.map(function(b){return '<div class="kv"><span>'+esc((sbProfiles[b.blockedId]||{}).name||"Blocked user")+'</span><button class="actbtn" data-unblock="'+esc(b.blockedId)+'">Unblock</button></div>'}).join("")+'</section>':"";
 var convs=myConvs();
 var conv=convs.find(function(c){return idEq(c.id,state.convSel)})||convs[0];
 var head='<div class="sec-head"><div><h1>Inbox</h1><p>Private chats between students and landlords.</p></div></div>'+blockedHtml;
 if(!convs.length){
  return shell("messages",head+emptyState("💬","Your inbox is empty",
   isUser()?"Apply for rent or message a landlord from a property page, and the conversation will appear here.":"When a student applies for your property or messages you, the conversation will appear here.",
   '<button class="btn btn-dark" data-go="'+(isUser()?"explore":"landlord-requests")+'" style="margin-top:18px">'+(isUser()?"Explore rentals":"See rental requests")+'</button>'))}
 var other=convOther(conv);
 return shell("messages",head+
 '<div class="chat-layout"><div>'+convs.map(function(c){
   var o=convOther(c),last=c.msgs[c.msgs.length-1],un=c.unread[state.role]||0;
   return '<button class="conv'+(idEq(c.id,conv.id)?" sel":"")+'" data-conv="'+c.id+'">'+avatarHtml(o.name,o.avatar)+'<span style="flex:1;min-width:0"><strong style="display:block">'+esc(o.name)+' · '+o.role+'</strong><span class="muted small" style="display:block">'+esc(c.context)+'</span><span class="muted small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">'+esc(last?last.text:"")+'</span></span>'+
   (un?'<span class="badge" style="position:static">'+un+'</span>':"")+'</button>'}).join("")+'</div>'+
 '<section class="card"><div class="card-head"><div style="display:flex;gap:13px;align-items:center">'+avatarHtml(other.name,other.avatar,"dark")+'<span><h2>'+esc(other.name)+' '+pill(other.role)+'</h2><p class="muted small">'+esc(conv.context)+'</p></span></div>'+
 '<div style="display:flex;gap:8px"><button class="btn btn-outline btn-sm" data-action="block" data-name="'+esc(other.name)+'">Block</button><button class="btn btn-outline btn-sm" data-action="report" data-target="conversation with '+esc(other.name)+'">Report</button></div></div>'+
 '<p class="lock-note">'+icon("lock",16)+' Only you and '+esc(other.name)+' can see this conversation.</p>'+
 '<div class="chat">'+conv.msgs.map(function(m){var mine=m.role===state.role;
   return '<div class="msg'+(mine?" me":"")+'"><p class="who">'+esc(mine?"You":m.who)+' ('+(m.role==="student"?"Student":"Landlord")+') · '+esc(m.time)+'</p><p class="bubble">'+esc(m.text)+'</p></div>'}).join("")+'</div>'+
 '<form data-form="chat"><label class="flabel" for="chat-input">Message '+esc(other.name)+'</label><div class="chat-form"><input id="chat-input" type="text" placeholder="Write a message…" autocomplete="off" value="'+esc(state.chatDraft||"")+'"><button class="btn btn-dark" type="submit">Send →</button></div></form></section></div>'
 )}
function notificationsView(){
 var list=myNotifs(),unread=list.filter(function(n){return !n.read}).length;
 return shell("notifications",
 '<div class="sec-head"><div><h1>Notifications</h1></div>'+
 (unread?'<button class="btn btn-outline" data-action="read-all">Mark all read ('+unread+')</button>':pill("All caught up"))+'</div>'+
 (list.length?'<div style="max-width:820px">'+(list.length>50?'<p class="muted small" style="margin-bottom:10px">Showing latest 50 notifications.</p>':'')+list.slice(0,50).map(function(n){
  return '<button class="notif'+(n.read?"":" unread")+'" data-notif="'+n.id+'"><span class="ic">'+notifIcon(n.icon)+'</span><span style="flex:1"><strong>'+esc(n.kind)+'</strong>'+(n.read?"":' '+pill("New","pill-lime"))+
  '<span style="display:block;margin-top:3px">'+esc(n.text)+'</span><span class="muted tiny">'+(n.senderName?"From "+esc(n.senderName)+(n.isSystem?" · system":"")+" · ":"")+esc(n.time)+'</span></span><span aria-hidden="true">→</span></button>'}).join("")+'</div>'
 :emptyState("🔔","No notifications yet ","When something happens — a request, a message, an offer — it will show up here.")))}
function profileView(){
 var p=me(),pr=state.profile;
 var myPosts=state.posts.filter(minePost).length+state.wanted.filter(minePost).length;
 var myAppCount=isUser()?myAppsCount():isOwner()?landlordApps().length:state.applications.length;
 var accepted=isOwner()?landlordApps().filter(function(a){return a.status==="Approved"}):myApps().filter(function(a){return a.status==="Approved"});
 return shell("profile",
 '<div class="sec-head"><div><h1>'+esc(p.name)+'</h1><p>'+esc(p.role)+' · '+esc(p.badge)+'</p></div>'+
 '<button class="btn btn-outline" data-action="sign-out">Logout</button></div>'+
 '<div class="cols"><section class="card"><div style="display:flex;gap:16px;align-items:center;margin-bottom:20px"><span class="avatar" style="width:64px;height:64px;font-size:20px">'+(pr.avatar?'<img src="'+esc(pr.avatar)+'" alt="Profile photo">':esc(p.initials))+'</span>'+
 '<div><h2>'+esc(p.name)+'</h2><p class="muted small">'+esc(pr.area)+' · '+esc(p.badge)+'</p><button class="dl" data-upload="avatar">'+(pr.avatar?"Change photo":"Add profile picture")+'</button>'+(pr.avatar?'<button class="dl" data-action="remove-avatar">Remove photo</button>':"")+'<input type="file" accept="image/*" id="upload-avatar" hidden><p class="muted tiny" style="margin-top:6px">Your picture saves straight away and shows on your posts, roommate card and inbox.</p></div></div>'+
 '<form data-form="profile"><div class="field"><label class="flabel" for="prname">Display name</label><input id="prname" type="text" value="'+esc(p.name)+'"></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="prphone">Phone</label><input id="prphone" type="tel" placeholder="e.g. +880 17XX-XXXXXX" value="'+esc(pr.phone)+'"></div>'+
 '<div class="field"><label class="flabel" for="prarea">Area</label><select id="prarea">'+AREAS.map(function(a){return '<option'+(pr.area===a.name?" selected":"")+'>'+a.name+'</option>'}).join("")+'</select></div></div>'+
 '<div class="field"><label class="flabel" for="prbio">Bio</label><textarea id="prbio">'+esc(pr.bio)+'</textarea></div>'+
 '<button class="btn btn-dark" type="submit">Save profile</button></form>'+
 '<hr class="divider"><h3 style="margin-bottom:6px">Privacy</h3>'+
 '<div class="kv"><span>Show phone number to verified students</span><button class="toggle'+(pr.showPhone?" on":"")+'" data-privacy="showPhone" aria-label="Toggle phone visibility"></button></div>'+
 '<div class="kv"><span>Show email on my posts</span><button class="toggle'+(pr.showEmail?" on":"")+'" data-privacy="showEmail" aria-label="Toggle email visibility"></button></div></section>'+
 '<div class="stack"><section class="card"><h2 style="margin-bottom:14px">My Activity</h2>'+
 '<div class="kv"><span class="muted">My posts</span><strong>'+myPosts+'</strong></div>'+
 '<div class="kv"><span class="muted">'+(isOwner()?"Rental requests received":"Applications")+'</span><strong>'+myAppCount+'</strong></div>'+
 '<div class="kv"><span class="muted">Saved properties</span><strong>'+state.saved.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Inbox conversations</span><strong>'+myConvs().length+'</strong></div>'+
 '<div class="kv"><span class="muted">Feedback given</span><strong>'+state.feedback.filter(function(f){return f.from===p.name}).length+'</strong></div>'+
 '<div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap">'+(isUser()||isOwner()?'<button class="btn btn-outline btn-sm" data-go="messages">Open inbox</button>':"")+
 '<button class="btn btn-outline btn-sm" data-action="feedback">★ Give feedback</button></div></section>'+
 '<section class="card"><h2 style="margin-bottom:10px">Rental history</h2>'+
 (accepted.length?accepted.map(function(a){return '<p>'+esc(listingTitle(a))+' · Landlord: '+esc(listingLandlord(a))+' · '+statusPill("Approved")+'</p>'}).join("")
  :'<p class="muted small">No rentals yet.</p>')+
 '</section></div></div>'
 )}
function aboutView(){
 return shell("about",
 '<section class="hero" style="grid-template-columns:1.05fr .95fr"><div>'+pill("ABOUT UIU RENT","pill-glass")+
 '<h1>Student housing, closer to campus.</h1><p>Rentals near United International University — search, compare and apply in one place.</p>'+
 '<div style="display:flex;gap:12px;margin-top:26px;flex-wrap:wrap"><button class="btn btn-lime" data-go="explore">Explore Rentals ↗</button><button class="btn btn-outline" data-go="contact" style="background:transparent;color:#fff;border-color:rgba(255,255,255,.4)">Contact</button></div></div>'+
 '<img src="assets/about-student-room.jpg" alt="Students in a shared student residence room" loading="lazy" decoding="async"></section>'+
 '<div class="about-grid" style="margin-top:28px">'+
 '<section class="card"><h2 style="font-size:24px;margin-bottom:10px">One place to find a place</h2><p class="muted">Students browse rooms near campus. Owners publish rentals and manage applications.</p></section>'+
 '<section class="card"><h2 style="font-size:24px;margin-bottom:10px">The problem</h2><p class="muted">Housing posts are scattered. Rent, distance and owner details are hard to compare.</p></section>'+
 '<section class="card"><h2 style="font-size:24px;margin-bottom:10px">Search, compare, apply</h2><p class="muted">Filter by area, budget and type. Save, message and apply from one dashboard.</p></section>'+
 '<section class="card"><h2 style="font-size:24px;margin-bottom:10px">Our goals</h2><ul class="check-list"><li>Housing near UIU, easy to find.</li><li>Clear rent and facilities.</li><li>Students and owners, connected directly.</li><li>Safer applications.</li></ul></section></div>'+
 '<section class="sec"><div class="sec-head"><div><h2>Who it is for</h2></div></div>'+
 '<div class="why-grid">'+
 [["grad","Students","Search, save and apply."],
  ["home","Owners","List rentals, review applications."],
  ["eye","Guests","Browse rentals and prices."],
  ["shield","Admins","Review accounts and reports."]]
 .map(function(x){return '<div class="why-card"><span class="ic" aria-hidden="true">'+icon(x[0],22)+'</span><h3 style="margin-bottom:8px">'+x[1]+'</h3><p class="muted small">'+x[2]+'</p></div>'}).join("")+'</div></section>'+
 '<section class="sec"><div class="banner-dark"><div><h2 style="margin:0 0 4px">Ready to find your place?</h2><p class="muted small">See rentals near UIU with clear rent and distance.</p></div><button class="btn btn-lime" data-go="explore">Explore Rentals ↗</button></div></section>'
 )}
function contactView(){
 var faqs=[
  ["How do I apply for a rental?","Log in as a student, open a property and tap Apply. Track it in your dashboard."],
  ["Can guests browse properties?","Yes. Saving, messaging and applying need a student login."],
  ["How can an owner add a rental?","Log in as an owner and choose Add Property in your dashboard."],
  ["How do I compare rent?","Use the rent filters on Explore or Map. Cards show rent and distance."],
  ["What should I check before paying a deposit?","Visit the room, verify the owner, and agree rent and move-in date in writing."]];
 return shell("contact",
 '<div class="sec-head"><div><h1>Contact</h1><p>Questions? Send us a message.</p></div></div>'+
 (state.contactMsg?'<div class="form-msg success" role="status">✓ '+esc(state.contactMsg)+'</div>':"")+
 '<div class="contact-grid"><section class="card"><h2 style="margin-bottom:18px">Send a message</h2>'+
 '<form data-form="contact" novalidate><div class="grid2"><div class="field"><label class="flabel" for="cname">Name</label><input id="cname" type="text" placeholder="Your full name" required></div>'+
 '<div class="field"><label class="flabel" for="cemail">Email</label><input id="cemail" type="email" placeholder="you@example.com" required></div></div>'+
 '<div class="field"><label class="flabel" for="csubject">Subject</label><input id="csubject" type="text" placeholder="How can we help?" required></div>'+
 '<div class="field"><label class="flabel" for="cmsg">Message</label><textarea id="cmsg" placeholder="Write your message…" required></textarea></div>'+
 '<button class="btn btn-dark" type="submit">Submit Message →</button></form></section>'+
 '<aside class="stack"><section class="card"><h2>Contact info</h2>'+
 '<div class="kv" style="margin-top:12px"><span class="muted">University</span><strong>United International University</strong></div>'+
 '<div class="kv"><span class="muted">Address</span><strong>Madani Avenue, Badda, Dhaka 1212</strong></div>'+
 '<div class="kv"><span class="muted">Replies</span><strong>Through your UIU Rent inbox</strong></div>'+
 '<div class="kv"><span class="muted">Office hours</span><strong>Sat–Thu, 9 AM–5 PM</strong></div>'+
 '<button class="btn btn-outline btn-block" data-go="map" style="margin-top:16px">View Map ↗</button></section>'+
 '<section class="card"><h2>Safety</h2><p class="muted small" style="margin-top:10px">Visit the property and verify the owner before paying a deposit.</p></section></aside></div>'+
 '<section class="sec"><div class="sec-head"><div><h2>FAQ</h2></div></div>'+
 faqs.map(function(f){return '<details class="faq"><summary>'+f[0]+'</summary><p>'+f[1]+'</p></details>'}).join("")+'</section>'
 )}
function supportView(){return contactView()}
/* ================= LOGIN FIRST ================= */
function privacyView(){
 return shell("privacy",
 '<div class="sec-head"><div><h1>Privacy</h1><p>How UIU Rent handles your information.</p></div></div>'+
 '<section class="card" style="max-width:820px"><h2 style="margin-bottom:12px">Your account</h2>'+
 '<p class="muted">Your saved rentals, applications, messages and profile belong to your account. Other students cannot see them. Owners see only the applications and messages you send them.</p>'+
 '<h2 style="margin:22px 0 12px">Verification pictures</h2>'+
 '<p class="muted">A verification picture you upload with a rental post is shown only during verification. It is never published in Explore Rentals.</p>'+
 '<h2 style="margin:22px 0 12px">Your choices</h2>'+
 '<p class="muted">You can hide your phone number and email from your profile settings at any time. Never share your password with anyone.</p>'+
 '<h2 style="margin:22px 0 12px">Keeping and deleting data</h2><p class="muted">Account data is kept while your account is active. To delete your account and data, contact us from your registered email and we will remove it within 30 days, except records we must keep for safety or legal reasons.</p>'+
 '<p class="muted small" style="margin-top:16px">Last updated: 21 December 2026. Questions: use the Contact page.</p>'+
 '<div style="margin-top:22px"><button class="btn btn-dark" data-go="contact">Contact us</button></div></section>')}
function termsView(){
 return shell("terms",
 '<div class="sec-head"><div><h1>Terms</h1><p>Simple rules for using UIU Rent.</p></div></div>'+
 '<section class="card" style="max-width:820px"><h2 style="margin-bottom:12px">Listings</h2>'+
 '<p class="muted">Owners must post accurate rent, location and pictures. Students must use their real name and student ID when applying.</p>'+
 '<h2 style="margin:22px 0 12px">Before you pay</h2>'+
 '<p class="muted">Visit the room and verify the owner before paying any deposit. Agree the rent, deposit and move-in date in writing.</p>'+
 '<h2 style="margin:22px 0 12px">Community</h2>'+
 '<p class="muted">Be respectful. Scams, fake listings and harassment are removed, and accounts may be suspended.</p>'+
 '<h2 style="margin:22px 0 12px">Deposit, refunds and disputes</h2><p class="muted">UIU Rent does not hold deposits. Agree deposit, refund conditions and notice period with the owner in writing before paying. If a dispute happens, report it through the site and keep your receipts and messages as proof.</p>'+
 '<p class="muted small" style="margin-top:16px">Last updated: 21 December 2026.</p>'+
 '<div style="margin-top:22px"><button class="btn btn-dark" data-go="explore">Explore rentals</button></div></section>')}
function authShell(inner,headline,sub){
 return '<div class="login"><section class="login-photo"><div class="login-photo-in">'+
 '<div><button class="logo" data-go="home" style="color:#fff">'+house("lime")+'UIU Rent</button></div>'+
 '<div>'+pill("UIU RENT","pill-lime")+'<h1>'+headline+'</h1><p>'+sub+'</p></div></div></section>'+
 '<section class="login-side"><div><button class="linkbtn" data-go="home">← Back to Home</button></div>'+
 '<div class="login-card">'+inner+'</div>'+
 '</section></div>'}
function authMessage(){
 return state.authMsg?'<div id="auth-msg" class="form-msg '+(state.authMsgKind||"success")+'" role="'+(state.authMsgKind==="error"?"alert":"status")+'">'+(state.authMsgKind==="error"?"⚠ ":"✓ ")+esc(state.authMsg)+'</div>':""}
function passwordField(id,label,placeholder,autocomplete){
 return '<div class="field"><label class="flabel" for="'+id+'">'+label+'</label><div class="password-wrap"><input id="'+id+'" type="password" placeholder="'+placeholder+'" autocomplete="'+autocomplete+'" required>'+
 '<button type="button" class="password-toggle" data-password-toggle="'+id+'" aria-pressed="false" aria-label="Show password">Show</button></div></div>'}
function loginView(){
 var c=state.loginChoice==="landlord"?"landlord":"student";
 var who=c==="student"?"Student":"Landlord";
 return authShell(
 '<p class="eyebrow">Welcome back</p><h1>'+who+' Login</h1>'+
 '<p class="muted">'+(c==="student"?"Save, apply and track rentals.":"List properties and manage applications.")+'</p>'+
 authMessage()+
 '<div class="auth-tabs" role="tablist" aria-label="Login type">'+
 '<button class="auth-tab'+(c==="student"?" on":"")+'" data-login-choice="student" aria-pressed="'+(c==="student")+'">'+icon("grad",18)+' Student</button>'+
 '<button class="auth-tab'+(c==="landlord"?" on":"")+'" data-login-choice="landlord" aria-pressed="'+(c==="landlord")+'">'+icon("home",18)+' Landlord</button></div>'+
 '<form data-form="login" novalidate>'+
 '<div class="field"><label class="flabel" for="lemail">Email address</label><div class="icon-input">'+icon("mail")+'<input id="lemail" type="email" placeholder="you@example.com" autocomplete="email" value="" required></div></div>'+
 passwordField("lpass","Password","Your password","current-password")+
 '<div style="display:flex;justify-content:flex-end;margin:-4px 0 18px"><button type="button" class="linkbtn" data-go="forgot">Forgot password?</button></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Login as '+who+' \u2192</button></form>'+
 (!backendConfigured()&&c==="student"?'<button class="btn btn-outline btn-block" type="button" data-action="demo-student" style="margin-top:12px">Use demo student account</button>':"")+
 '<p class="muted small" style="text-align:center;margin-top:18px">New to UIU Rent? <button class="linkbtn" data-go="register">Create an account</button></p>'+
 '<p class="muted small" style="text-align:center;margin-top:8px">Just browsing? <button class="linkbtn" data-go="home">Continue as Guest</button></p>'+
 '<div style="border-top:1px solid var(--line);margin-top:22px;padding-top:18px;text-align:center">'+
 '<button class="btn btn-outline btn-block" type="button" data-go="owner-login">'+icon("shield",17)+' Owner login</button>'+
 '<p class="muted tiny" style="margin-top:8px">Site owner only.</p></div>',
 "Find your place near campus.","Rentals near UIU with clear rent and distance.")}
function ownerLoginView(){
 return authShell(
 '<p class="eyebrow">Site administration</p><h1>Owner Login</h1>'+
 '<p class="muted">Site owner only. Manage the whole platform.</p>'+
 authMessage()+
 '<form data-form="login" novalidate style="margin-top:20px">'+
 '<div class="field"><label class="flabel" for="lemail">Email address</label><div class="icon-input">'+icon("mail")+'<input id="lemail" type="email" placeholder="you@example.com" autocomplete="email" value="" required></div></div>'+
 passwordField("lpass","Password","Your password","current-password")+
 '<div style="display:flex;justify-content:flex-end;margin:-4px 0 18px"><button type="button" class="linkbtn" data-go="forgot">Forgot password?</button></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Login as Owner \u2192</button></form>'+
 (!backendConfigured()?'<button class="btn btn-outline btn-block" type="button" data-login-choice="admin" style="margin-top:12px">Use demo owner account (demo)</button>':"")+
 '<p class="muted tiny" style="text-align:center;margin-top:14px">Owner login is only for the site owner. Landlords use the Landlord login.</p>'+
 '<p class="muted small" style="text-align:center;margin-top:16px"><button class="linkbtn" data-go="login" data-auth-role="student">\u2190 Student / Landlord login</button></p>',
 "Find your place near campus.","Rentals near UIU with clear rent and distance.")}
function registerView(){
 var r=state.regRole==="landlord"?"landlord":"student";
 var who=r==="student"?"Student":"Landlord";
 return authShell(
 '<p class="eyebrow">Create account</p><h1>'+who+' Registration</h1><p class="muted">'+(r==="student"?"Save, apply and track rentals.":"Publish rentals for UIU students.")+'</p>'+
 authMessage()+
 '<div class="auth-tabs" role="tablist" aria-label="Registration type">'+
 '<button class="auth-tab'+(r==="student"?" on":"")+'" data-reg-role="student" aria-pressed="'+(r==="student")+'">'+icon("grad",18)+' Student</button>'+
 '<button class="auth-tab'+(r==="landlord"?" on":"")+'" data-reg-role="landlord" aria-pressed="'+(r==="landlord")+'">'+icon("home",18)+' Landlord</button></div>'+
 '<form data-form="register" novalidate><div class="field"><label class="flabel" for="rname">Full name</label><input id="rname" type="text" placeholder="Your full name" autocomplete="name" value="'+esc((state.regDraft||{}).rname||"")+'" required></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="remail">Email</label><input id="remail" type="email" placeholder="you@example.com" autocomplete="email" value="'+esc((state.regDraft||{}).remail||"")+'" required></div>'+
 '<div class="field"><label class="flabel" for="rphone">Phone</label><input id="rphone" type="tel" placeholder="e.g. +880 17XX-XXXXXX" autocomplete="tel" value="'+esc((state.regDraft||{}).rphone||"")+'" required></div></div>'+
 (r==="student"?'<div class="field"><label class="flabel" for="rsid">UIU student ID</label><input id="rsid" type="text" placeholder="e.g. 011 242 0545" value="'+esc((state.regDraft||{}).rsid||"")+'" required></div>'
  :'<div class="field"><label class="flabel" for="rown">Property area / ownership information</label><input id="rown" type="text" placeholder="Area + documents you can show" value="'+esc((state.regDraft||{}).rown||"")+'" required></div>')+
 passwordField("rpass","Password","Create password","new-password")+
 '<p class="muted tiny" style="margin:-8px 0 16px">At least 8 characters with a letter and a number.</p>'+
 passwordField("rpass2","Confirm password","Repeat password","new-password")+
 '<button class="btn btn-dark btn-block" type="submit">Create '+who+' Account →</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">'+(r==="landlord"?"Tell us the area and which ownership proof you can show (rent agreement, utility bill or deed). The owner checks it before your verified badge — usually within 1–2 days. It is not shown publicly. ":"Student ID is checked before your verified badge — usually within 1–2 days. ")+'Accounts are verified before a badge is shown.</p></form>'+
 '<p class="muted small" style="text-align:center;margin-top:16px">Already have an account? <button class="linkbtn" data-go="login">Back to Login</button></p>',
 "Join UIU Rent.","Students find homes. Landlords reach UIU students.")}
function resetView(){
 return authShell(
 '<p class="eyebrow">Account help</p><h1>Set New Password</h1><p class="muted">Choose a new password for your account.</p>'+
 authMessage()+
 '<form data-form="reset-password" novalidate style="margin-top:20px">'+
 passwordField("npass","New password","New password","new-password")+
 '<p class="muted tiny" style="margin:-8px 0 16px">At least 8 characters with a letter and a number.</p>'+
 passwordField("npass2","Confirm new password","Repeat password","new-password")+
 '<button class="btn btn-dark btn-block" type="submit">Save New Password →</button></form>',
 "Recover your account.","Then log in with your new password.")}
function forgotView(){
 return authShell(
 '<p class="eyebrow">Account help</p><h1>Forgot Password</h1><p class="muted">Enter your account email for a reset link.</p>'+
 authMessage()+
 '<form data-form="forgot" novalidate style="margin-top:20px"><div class="field"><label class="flabel" for="femail">Email address</label><div class="icon-input">'+icon("mail")+'<input id="femail" type="email" placeholder="you@example.com" autocomplete="email" value="'+esc(state.forgotEmail||"")+'" required></div></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Send Reset Link →</button></form>'+
 '<p class="muted small" style="text-align:center;margin-top:18px">Remembered your password? <button class="linkbtn" data-go="login">Back to Login</button></p>',
 "Recover your account.","Use the email you registered with.")}



/* ================= WORKSPACES ================= */
var SIDE={
 student:[["student","Dashboard","layout"],["profile","Profile","user"],["student-saved","Saved","heart"],["student-apps","My Applications","doc"],["student-post","Post Your Rental","plus"],["student-post","My Rental Posts","doc","my-rental-posts"],["student-rental","My Rental","home"],["roommates","Roommates","users"],["community","Community","users"],["notifications","Notifications","bell"],["messages","Inbox","chat"],["explore","Explore Rentals","compass"]],
 landlord:[["landlord","Dashboard","layout"],["profile","Profile","user"],["landlord-add","Add Property","plus"],["landlord-props","My Properties","home"],["landlord-requests","Applications","inbox"],["landlord-tenants","Tenants & Rent","wallet"],["landlord-verify","Owner approval status","shield"],["wanted","Wanted offers","search"],["landlord-area","Area Insights","chart"],["community","Community","users"],["notifications","Notifications","bell"],["messages","Inbox","chat"],["explore","Explore Rentals","compass"]],
 admin:[["admin","Dashboard","layout"],["profile","Profile","user"],["admin-verify","Approvals","shield"],["admin-verify","Users / Verification","users","approvals-users"],["admin-verify","Properties","home","approvals-properties"],["admin-verify","Rental posts","doc","approvals-rental"],["admin-verify","Roommate posts","users","approvals-roommate"],["admin-verify","Payments","wallet","approvals-payments"],["admin-moderate","Reports","flag"],["admin-feedback","Feedback","star"],["admin-verify","Categories","grid","approvals-categories"],["admin-reports","Revenue Reports","chart"],["community","Community","users"],["notifications","Notifications","bell"],["messages","Inbox","chat"],["explore","Explore Rentals","compass"]]
};
function workspace(role,active,inner){
 return header(active)+'<main class="wrap" id="main" tabindex="-1"><div class="ws-full">'+
 '<div class="ws-back"><button class="btn btn-outline btn-sm" data-go="home">\u2190 Home</button>'+
 '<button class="btn btn-outline btn-sm" data-go="explore">Explore Rentals</button>'+
 '<button class="btn btn-outline btn-sm" data-go="map">Map</button></div>'+inner+'</div></main>'+footer()}
function pageHead(title,sub,right){return '<div class="page-head"><div><h1>'+title+'</h1><p>'+sub+'</p></div>'+(right||"")+'</div>'}
function statCard(label,value,note){
 var t=String(label).toLowerCase(),ic="chart";
 if(/application|request/.test(t))ic="doc";else if(/saved/.test(t))ic="heart";
 else if(/rent|earning|revenue|paid|received/.test(t))ic="wallet";
 else if(/maintenance/.test(t))ic="wrench";else if(/propert|listing|rental/.test(t))ic="home";
 else if(/tenant/.test(t))ic="users";else if(/visit/.test(t))ic="eye";
 else if(/feedback|rating/.test(t))ic="star";else if(/report/.test(t))ic="flag";
 else if(/student/.test(t))ic="grad";else if(/owner/.test(t))ic="home";
 else if(/occupancy/.test(t))ic="chart";else if(/pending|approval/.test(t))ic="clock";
 else if(/available/.test(t))ic="check";
 return '<section class="stat"><span class="stat-ic" aria-hidden="true">'+icon(ic,20)+'</span><p class="muted small" style="font-weight:650">'+label+'</p><p class="bigstat" style="margin:8px 0 4px">'+value+'</p><p class="muted small">'+note+'</p></section>'}
function myApps(){return state.applications.filter(appIsMine)}
function myAppsCount(){return myApps().length}
function acceptedApps(){return state.applications.filter(function(a){return a.status==="Approved"})}
/* ---- Student ---- */
function studentDash(){
 var apps=myApps(),pending=apps.filter(function(a){return a.status==="Pending"}).length;
 var accepted=apps.filter(function(a){return a.status==="Approved"});
 var myPosts=state.posts.filter(minePost).length+state.wanted.filter(minePost).length;
 return workspace("student","student",
 pageHead("Welcome, "+esc(PEOPLE.student.name),"Your saved rentals, applications and updates.",pill(PEOPLE.student.badge,PEOPLE.student.badge==="Verified student"?"pill-lime":"pill-peach"))+
 (accepted.length?'<div class="banner-dark" style="margin-bottom:20px"><div>'+pill("APPROVED — AGREEMENT STEP","pill-lime")+'<h2>'+esc(listingTitle(accepted[0]))+'</h2><p class="muted small">Landlord: '+esc(listingLandlord(accepted[0]))+' · Move-in '+esc(accepted[0].moveIn)+'</p></div>'+
  '<button class="btn btn-lime" data-go="student-rental">View agreement &amp; rent →</button></div>'
 :'<div class="banner-pale" style="margin-top:0;margin-bottom:20px"><strong>No rental yet.</strong><span class="muted">Browse listings and apply — your request goes to the landlord, who can accept or reject it.</span><button class="btn btn-dark btn-sm" data-go="explore" style="margin-left:auto">Explore rentals</button></div>')+
 (dataLoading("applications")&&!apps.length?skeletonHtml("your dashboard"):"")+
 '<div class="stats">'+statCard("Applications",dataLoading("applications")?"…":String(apps.length),pending+" pending")+
 statCard("Saved",String(state.saved.length),state.alerts.length+" price alerts")+
 statCard("Rent paid (simulated)",taka(myEarnings()),myPayments().length+" payments")+
 statCard("Maintenance",String(myMaint().length),"requests")+'</div>'+
 '<div class="cols"><section class="card"><div class="card-head"><h2>Quick actions</h2></div>'+
 '<div style="display:grid;gap:10px"><button class="btn btn-dark" data-go="explore">Explore Rentals ↗</button>'+
 '<button class="btn btn-lime" data-go="student-post">'+icon("plus",16)+' Post Your Rental</button>'+
 '<button class="btn btn-outline" data-go="wanted">Post Wanted</button>'+
 '<button class="btn btn-outline" data-go="roommates">Find a roommate</button>'+
 '<button class="btn btn-outline" data-go="messages">Open Inbox</button></div></section>'+
 '<section class="card"><div class="card-head"><h2>Notifications</h2><button class="dl" data-go="notifications">View all</button></div>'+
 (myNotifs().length?myNotifs().slice(0,4).map(function(n){return '<div class="kv"><span>'+esc(n.text)+'</span><span class="muted tiny">'+esc(n.time)+'</span></div>'}).join("")
  :'<p class="muted small">No notifications yet. Apply for a place or message a landlord to get started.</p>')+'</section></div>'+
 rentalPostSummaryCard()
 )}
function studentApps(){
 var apps=myApps();
 return workspace("student","student-apps",
 pageHead("Applications","Pending, approved and rejected requests.")+
 (dataLoading("applications")&&!apps.length?skeletonHtml("your applications"):
 (apps.length?'<section class="card">'+table(["Property / Landlord","Submitted","Move-in","Status","Action"],
  apps.map(function(a){return ['<strong>'+esc(listingTitle(a))+'</strong><span class="muted small" style="display:block">'+esc(listingArea(a))+' · '+taka(listingPrice(a))+'/mo · Landlord: '+esc(listingLandlord(a))+'</span>'+(a.reason?'<span class="muted small" style="display:block">Landlord\'s reason: '+esc(a.reason)+'</span>':""),
   a.submitted,a.moveIn,statusPill(a.status),
   '<span style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button class="dl" data-app-details="'+a.id+'">Application Details</button>'+
   (a.status==="Pending"?'<button class="dl" data-go="messages">Message Owner</button><button class="dl" data-cancel-app="'+a.id+'">Cancel</button>'
   :a.status==="Approved"?'<button class="dl" data-go="student-rental">Agreement Step →</button>':"")+'</span>']}))+'</section>'
 :emptyState("📩","No applications yet ","Find a place you like and tap “Apply for rent”. Your request goes straight to the landlord.",
   '<button class="btn btn-dark" data-go="explore" style="margin-top:18px">Explore rentals</button>'))+
 '<div class="banner-pale"><strong>Or post what you need.</strong><span class="muted">Owners can send you offers.</span><button class="btn btn-dark btn-sm" data-go="wanted" style="margin-left:auto">Post Wanted</button></div>'))
}
function studentRental(){
 var accepted=myApps().filter(function(a){return a.status==="Approved"});
 if(!accepted.length){
  return workspace("student","student-rental",
  pageHead("My Rental","Agreement, rent and receipts.")+
  '<div class="stats stats3">'+statCard("Active rental","0","none yet")+statCard("Rent paid (simulated)",taka(myEarnings()),myPayments().length+" payments")+statCard("Maintenance",String(myMaint().length),"service requests")+'</div>'+
  emptyState("🏠","No rental yet","Apply for a property first. When the landlord accepts, your agreement, rent schedule, receipts and maintenance options will appear here.",
   '<button class="btn btn-dark" data-go="explore" style="margin-top:18px">Explore rentals</button>'))}
 var a=accepted[0],l=listingFallback(a),month=thisMonth(),paidThis=paidFor(a.id,month);
 var myPays=state.payments.filter(function(x){return idEq(x.appId,a.id)});
 return workspace("student","student-rental",
 pageHead("My Rental","Agreement, rent, receipts and maintenance.",
 '<button class="btn btn-outline" data-action="agreement-pdf" data-id="'+a.id+'">Agreement PDF ↓</button>')+
 '<div class="banner-dark" style="margin-bottom:20px"><div>'+pill(a.confirmed?"ACTIVE TENANCY":"APPROVED — AGREEMENT STEP","pill-lime")+'<h2>'+esc(l.name)+'</h2><p class="muted small">Landlord: '+esc(l.landlord)+(l.verified?" (verified)":"")+' · Move-in '+esc(a.moveIn)+' · Deposit '+taka(l.deposit)+' · '+l.dist.toFixed(1)+' km from UIU</p></div>'+
 '<button class="btn btn-lime" data-detail="'+l.id+'">View property ↗</button></div>'+
 '<div class="cols"><section class="card"><div class="card-head"><div><h2>Pay rent — '+esc(month)+'</h2><p class="muted small">Choose a payment method in the next step. Simulated payment — no real money is transferred.</p></div>'+statusPill(paidThis?(paidThis.status||"Paid"):"Due")+'</div>'+
 '<p class="bigstat">'+taka(agreedRentOf(a))+'<span class="muted" style="font-size:14px;font-weight:550"> / month (agreed rent)</span></p>'+
 (paidThis?'<p class="muted small" style="margin-top:14px">'+(paidThis.status==="Pending"?"Payment recorded for ":"Paid for ")+esc(month)+' via '+esc(paidThis.method)+' · Ref '+esc(paidThis.ref)+(paidThis.status==="Pending"?'. Status: Pending confirmation — simulated payment, no real money was transferred.':'. The landlord’s payment tracking and admin revenue now show this amount.')+'</p>'+
  '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn btn-outline" data-action="receipt" data-id="'+paidThis.id+'">Download receipt PDF ↓</button>'+
  '<button class="btn btn-dark" data-action="pay" data-id="'+a.id+'">Pay another month</button></div>'
  :'<button class="btn btn-dark" data-action="pay" data-id="'+a.id+'" style="margin-top:18px">Pay rent →</button>')+
 '<hr class="divider"><h3 style="margin-bottom:10px">My payments &amp; receipts</h3>'+
 (myPays.length?table(["Month","Amount","Method","Status","Receipt"],myPays.map(function(x){
   return [esc(x.month),taka(x.amount),esc(x.method),statusPill(x.status||"Paid"),'<button class="dl" data-action="receipt" data-id="'+x.id+'">Receipt PDF ↓</button>']}))
  :'<p class="muted small">No payments yet. Your receipts will appear here after you pay rent.</p>')+'</section>'+
 '<section class="card"><div class="card-head"><div><h2>Agreement</h2><p class="muted small">Created when the landlord accepted your request.</p></div>'+pill(a.confirmed?"Active":"Awaiting property-owner confirmation","pill-peach")+'</div>'+
 '<div class="kv"><span class="muted">Student (tenant)</span><strong>'+esc(a.student)+'</strong></div>'+
 '<div class="kv"><span class="muted">Student ID</span><strong>'+esc(maskId(a.sid))+'</strong></div>'+
 '<div class="kv"><span class="muted">Landlord</span><strong>'+esc(l.landlord)+'</strong></div>'+
 '<div class="kv"><span class="muted">Rent / deposit</span><strong>'+taka(l.price)+' / '+taka(l.deposit)+'</strong></div>'+
 '<div class="kv"><span class="muted">Move-in</span><strong>'+esc(a.moveIn)+'</strong></div>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px"><button class="btn btn-outline" data-go="messages">'+icon("chat",16)+' Message the landlord</button>'+
 '<button class="btn btn-outline" data-detail="'+l.id+'">★ Rate property &amp; landlord</button></div></section></div>'+
 '<section class="card" style="margin-top:20px"><div class="card-head"><div><h2>Maintenance</h2><p class="muted small">'+esc(l.name)+' · Landlord: '+esc(l.landlord)+'</p></div>'+
 (myMaint().length?'<button class="btn btn-outline btn-sm" data-action="maint-history-pdf">Service history PDF ↓</button>':"")+'</div>'+
 (myMaint().length?myMaint().map(function(m){return '<div class="subcard" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>'+esc(m.issue)+'</strong>'+statusPill(m.status)+'</div>'+
  '<p class="muted small" style="margin-top:6px">'+esc(m.cat)+' · Priority '+esc(m.priority||"Normal")+' · Updated '+esc(m.updated)+(m.photo?' · <a href="'+esc(m.photo)+'" target="_blank" rel="noopener">View photo</a>':"")+'</p>'+
  m.notes.map(function(n){return '<p class="muted small">• '+esc(n)+'</p>'}).join("")+'</div>'}).join("")
  :'<p class="muted small" style="margin-bottom:14px">No maintenance requests yet.</p>')+
 '<form data-form="maint"><h3 style="margin-bottom:12px">New maintenance request</h3>'+
 '<div class="grid3"><div class="field"><label class="flabel" for="mtitle">Issue title</label><input id="mtitle" type="text" placeholder="e.g. Kitchen tap is leaking" required></div>'+
 '<div class="field"><label class="flabel" for="mcat">Category</label><select id="mcat"><option>Plumbing</option><option>Electrical</option><option>Internet</option><option>Appliance</option><option>Cleaning</option><option>General</option></select></div>'+
 '<div class="field"><label class="flabel" for="mpri">Priority</label><select id="mpri"><option>Normal</option><option>High</option><option>Urgent</option><option>Low</option></select></div></div>'+
 '<div class="field"><label class="flabel" for="mdesc">Description</label><textarea id="mdesc" placeholder="Tell the landlord what needs fixing."></textarea></div>'+
 '<div class="field"><span class="flabel">Photo (optional)</span><button type="button" class="upload" data-upload="maint">'+(state.maintImg?'✓ Photo attached':'+ Add a photo of the problem')+'</button><input type="file" accept="image/*" id="upload-maint" hidden></div>'+
 '<button class="btn btn-dark" type="submit">Submit request →</button></form></section>'
 )}
function studentSaved(){
 var saved=state.saved.map(listing).filter(Boolean);
 return workspace("student","student-saved",
 pageHead("Saved","Bookmarked rentals and price alerts.")+
 (saved.length?'<div class="listings">'+saved.map(listingCard).join("")+'</div>'+compareBar()+
 '<section class="card" style="margin-top:22px"><h2 style="margin-bottom:8px">Price alerts</h2>'+
 saved.map(function(l){var on=hasId(state.alerts,l.id);
  return '<div class="kv"><span>'+esc(l.name)+' · '+taka(l.price)+'/mo · Landlord: '+esc(l.landlord)+'</span><button class="toggle'+(on?" on":"")+'" data-alert="'+l.id+'" aria-label="Toggle price alert for '+esc(l.name)+'"></button></div>'}).join("")+'</section>'
 :emptyState("♡","Nothing saved yet ","Tap the heart on any listing to save it here.",
   '<button class="btn btn-dark" data-go="explore" style="margin-top:18px">Explore rentals</button>'))+
 (function(){var rec=state.recent.filter(function(id,i,a){return a.indexOf(id)===i&&state.saved.indexOf(id)===-1&&listing(id)}).slice(0,3);return rec.length?'<section class="sec"><div class="sec-head"><div><h2>Recently viewed</h2></div></div><div class="listings">'+rec.map(function(id){return listingCard(listing(id))}).join("")+'</div></section>':""})()
 )}
/* ---- Student Rental Posting & Owner Verification ---- */
var draftPhotos=[],draftVerify="",rentalMsg="",rentalErr="",verifyFilter="All",submittingRental=false;
function rentalPosts(){return state.rentalPosts||[]}
function myRentalPosts(){return rentalPosts().filter(function(r){if(typeof sbUser!=="undefined"&&sbUser&&r.studentId)return idEq(r.studentId,sbUser.id);return r.student===PEOPLE.student.name})}
function pendingRentalPosts(){return visibleRentalPosts().filter(function(r){return r.status==="Pending"}).length}
function rentalStatusNote(r){
 if(r.status==="Pending")return '<div class="status-note pending">'+icon("clock",17)+'<span><strong>Pending</strong> — The UIU Rent team is checking your post. It is not public yet.</span></div>';
 if(r.status==="Accepted")return '<div class="status-note accepted">'+icon("check",17)+'<span><strong>Accepted</strong> — Approved. This rental is now live in Explore Rentals.</span></div>';
 return '<div class="status-note rejected">'+icon("x",17)+'<span><strong>Rejected</strong> — This post was not approved.'+(r.reason?'<span style="display:block;margin-top:4px">Reason: '+esc(r.reason)+'</span>':"")+'</span></div>'}
function draftPhotosHTML(){
 if(!draftPhotos.length)return "";
 return '<div class="photo-grid">'+draftPhotos.map(function(src,i){
  return '<div class="photo-thumb"><img src="'+esc(src)+'" alt="Property picture '+(i+1)+' preview">'+
  (i===0?'<span class="tag">Cover photo</span>':"")+
  '<button type="button" class="rm" data-draft-remove="'+i+'" aria-label="Remove property picture '+(i+1)+'">'+icon("x",15)+'</button></div>'}).join("")+'</div>'}
function draftVerifyHTML(){
 if(!draftVerify)return "";
 return '<div class="photo-grid" style="grid-template-columns:1fr"><div class="photo-thumb"><img src="'+esc(draftVerify)+'" alt="Verification picture preview" style="height:190px">'+
 '<span class="tag">Verification picture</span>'+
 '<button type="button" class="rm" data-draft-verify-remove="1" aria-label="Remove verification picture">'+icon("x",15)+'</button></div></div>'}
function rentalPostSummaryCard(){
 var mine=myRentalPosts(),pend=mine.filter(function(r){return r.status==="Pending"}).length,
 acc=mine.filter(function(r){return r.status==="Accepted"}).length,
 rej=mine.filter(function(r){return r.status==="Rejected"}).length;
 return '<section class="card" style="margin-top:20px"><div class="card-head"><div><h2>Post Your Rental</h2>'+
 '<p class="muted small">Have a room or seat to share? Post it with pictures — the UIU Rent team checks it before publishing.</p></div>'+
 (pend?pill(pend+" pending verification","pill-peach"):pill("Team verification"))+'</div>'+
 '<div class="chips" style="margin:0 0 16px">'+pill(mine.length+" post"+(mine.length===1?"":"s"))+
 pill(pend+" Pending","pill-peach")+pill(acc+" Accepted","pill-lime")+(rej?pill(rej+" Rejected","pill-red"):"")+'</div>'+
 '<button class="btn btn-dark" data-go="student-post">'+icon("plus",16)+' Post Your Rental</button> '+
 '<button class="btn btn-outline" data-go="student-post">My Rental Posts</button></section>'}
function verifySummaryCard(){
 var pend=myListings().filter(function(l){return l.status==="Pending approval"});
 return '<section class="card" style="margin-top:20px"><div class="card-head"><div><h2>Owner approval status</h2>'+
 '<p class="muted small">New and edited listings are approved by the site owner only. You approve applications to your own listings.</p></div>'+
 (pend.length?pill(pend.length+" pending owner approval","pill-peach"):pill("All reviewed","pill-lime"))+'</div>'+
 (pend.length?pend.slice(0,3).map(function(l){return '<div class="kv"><span><strong>'+esc(l.name)+'</strong><span class="muted small" style="display:block">'+esc(l.area)+' · '+taka(l.price)+'/mo</span></span>'+statusPill(l.status)+'</div>'}).join("")
  :'<p class="muted small">No listings waiting for owner approval.</p>')+
 '<button class="btn btn-dark" data-go="landlord-props" style="margin-top:16px">'+icon("home",16)+' My Properties</button></section>'}
function studentPostRental(){
 var mine=myRentalPosts(),pend=mine.filter(function(r){return r.status==="Pending"}).length;
 return workspace("student","student-post",
 pageHead("Post Your Rental","Add your room with pictures. The site owner checks it before publishing.",
  pend?pill(pend+" pending owner approval","pill-peach"):pill("Owner approval"))+
 (rentalMsg?'<div class="form-msg success" role="status">'+esc(rentalMsg)+'</div>':"")+
 '<div id="sr-error">'+(rentalErr?'<div class="form-msg error" role="alert">'+esc(rentalErr)+'</div>':"")+'</div>'+
 '<div class="cols-uneven"><section class="card"><div class="card-head"><div><h2>Rental details</h2>'+
 '<p class="muted small">Fields marked * are required.</p></div></div>'+
 '<form data-form="student-rental-post" novalidate>'+
 '<div class="field"><label class="flabel" for="sr-title">Property title *</label><input id="sr-title" type="text" placeholder="e.g. Sunny Shared Room in Vatara" maxlength="90"></div>'+
 '<div class="field"><label class="flabel" for="sr-desc">Description *</label><textarea id="sr-desc" placeholder="Describe the room, building and who it suits."></textarea></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="sr-rent">Monthly rent (BDT) *</label><input id="sr-rent" type="number" min="1" placeholder="e.g. 5800"></div>'+
 '<div class="field"><label class="flabel" for="sr-cat">Room type *</label><select id="sr-cat">'+activeCats().map(function(c){return "<option>"+esc(c.name)+"</option>"}).join("")+'</select></div></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="sr-location">Location / address *</label><input id="sr-location" type="text" placeholder="e.g. Road 5, Vatara, Dhaka"></div>'+
 '<div class="field"><label class="flabel" for="sr-area">Area near UIU *</label><select id="sr-area">'+AREAS.map(function(a){return "<option>"+a.name+"</option>"}).join("")+'</select></div></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="sr-fac">Available facilities *</label><input id="sr-fac" type="text" placeholder="Wi-Fi, Furnished, Shared kitchen"><p class="muted tiny" style="margin-top:6px">Separate facilities with commas.</p></div>'+
 '<div class="field"><label class="flabel" for="sr-dist">Distance from UIU (km)</label><input id="sr-dist" type="number" step="0.1" min="0" placeholder="e.g. 1.2"><p class="muted tiny" style="margin-top:6px">Leave blank to use the area distance.</p></div></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="sr-lat">Latitude (map pin, optional)</label><input id="sr-lat" type="number" step="any" placeholder="23.8085"></div>'+
 '<div class="field"><label class="flabel" for="sr-lng">Longitude (map pin, optional)</label><input id="sr-lng" type="number" step="any" placeholder="90.4470"><p class="muted tiny" style="margin-top:6px">Leave blank to pin at the area centre.</p></div></div>'+
 '<div class="field"><span class="flabel">Property pictures *</span><div id="sr-photos-preview">'+draftPhotosHTML()+'</div>'+
 '<button type="button" class="upload" data-upload="sr-photos" id="sr-photos-btn">'+icon("image",18)+' '+(draftPhotos.length?"Add more property pictures ("+draftPhotos.length+" added)":"Upload property pictures")+'</button>'+
 '<input type="file" accept="image/*" id="upload-sr-photos" multiple hidden>'+
 '<p class="muted tiny" style="margin-top:6px">Add up to 6 pictures. The first picture becomes the cover photo in Explore Rentals.</p></div>'+
 '<div class="field"><span class="flabel">Verification picture *</span><div class="verify-box"><div id="sr-verify-preview">'+draftVerifyHTML()+'</div>'+
 '<button type="button" class="upload" data-upload="sr-verify" id="sr-verify-btn">'+icon("shield",18)+' '+(draftVerify?"Change verification picture":"Upload verification picture")+'</button>'+
 '<input type="file" accept="image/*" id="upload-sr-verify" hidden>'+
 '<p class="muted tiny" style="margin-top:8px">Proof of the rental — for example the room with a rent receipt or agreement. Shown only during verification, never published in Explore Rentals.</p></div></div>'+
 '<button class="btn btn-dark btn-block btn-lg" type="submit" id="sr-submit">'+icon("shield",17)+' Submit for Verification</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">Your post stays private until it is approved.</p>'+
 '</form></section>'+
 '<aside class="stack"><section class="card"><h2 style="margin-bottom:16px">How verification works</h2>'+
 '<div class="kv"><span class="muted">1 · Post</span><strong style="text-align:left">Add details, property pictures and a verification picture</strong></div>'+
 '<div class="kv"><span class="muted">2 · Team checks</span><strong style="text-align:left">The UIU Rent team views your post and verification picture</strong></div>'+
 '<div class="kv"><span class="muted">3 · Go live</span><strong style="text-align:left">Only approved posts appear in Explore Rentals</strong></div>'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">'+pill("Pending","pill-peach")+pill("Accepted","pill-lime")+pill("Rejected","pill-red")+'</div>'+
 '<p class="muted small" style="margin-top:14px">Pending and rejected posts stay private in your dashboard. If a post is rejected, the reason is shown below.</p></section>'+
 '<section class="card"><h2 style="margin-bottom:10px">Your posts</h2>'+
 '<div class="kv"><span class="muted">Total submitted</span><strong>'+mine.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Pending</span><strong>'+pend+'</strong></div>'+
 '<div class="kv"><span class="muted">Accepted</span><strong>'+mine.filter(function(r){return r.status==="Accepted"}).length+'</strong></div>'+
 '<div class="kv"><span class="muted">Rejected</span><strong>'+mine.filter(function(r){return r.status==="Rejected"}).length+'</strong></div></section></aside></div>'+
 '<section style="margin-top:28px" id="my-rental-posts"><div class="sec-head"><div><h2>My Rental Posts</h2>'+
 '<p>Application status — Pending, Accepted and Rejected posts.</p></div></div>'+
 (mine.length?'<div class="stack">'+mine.map(function(r){
   return '<article class="card rental-post"><img class="main-photo" src="'+esc((r.photos&&r.photos[0])||IMGS.single)+'" alt="Photo of '+esc(r.title)+'">'+
   '<div><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start"><div><h2>'+esc(r.title)+'</h2>'+
   '<p class="muted small loc-line" style="margin-top:4px">'+icon("pin",14)+' '+esc(r.location)+' · '+esc(r.area)+' · '+Number(r.dist).toFixed(1)+' km from UIU</p></div>'+statusPill(r.status)+'</div>'+
   '<div class="meta-row"><span>'+icon("wallet",15)+' <strong>'+taka(r.rent)+'</strong> / month</span><span>'+icon("home",15)+' '+esc(r.cat)+'</span><span>'+icon("calendar",15)+' Submitted '+esc(r.submitted)+'</span></div>'+
   '<p class="muted small" style="margin-top:12px">'+esc(r.desc)+'</p>'+
   '<div class="chips">'+(r.fac||[]).map(function(c){return '<span class="chip fac-chip">'+icon("check",13)+' '+esc(c)+'</span>'}).join("")+'</div>'+
   rentalStatusNote(r)+
   (r.status==="Accepted"&&r.listingId&&listing(r.listingId)?'<div style="margin-top:16px"><button class="btn btn-dark btn-sm" data-detail="'+r.listingId+'">View in Explore Rentals ↗</button></div>':"")+
   '</div></article>'}).join("")+'</div>'
  :emptyState("🏠","No rental posts yet","Submit the form above and your post will appear here with its verification status.",
    '<button class="btn btn-outline" data-go="explore" style="margin-top:18px">Explore Rentals</button>'))+
 '</section>'
 )}
function landlordVerify(){
 if(state.role==="landlord")return workspace("landlord","landlord-verify",
  pageHead("Rental Verification","Student rental posts are verified by the site owner only.")+
  '<section class="card">'+emptyState("🛡","Owner verification only","Landlords do not review other students\' rental posts. The site owner checks the verification picture and publishes approved posts in Explore Rentals.",'<button class="btn btn-dark" data-go="landlord" style="margin-top:18px">Back to Dashboard</button>')+'</section>');
 var all=visibleRentalPosts(),pend=pendingRentalPosts();
 var list=verifyFilter==="All"?all:all.filter(function(r){return r.status===verifyFilter});
 function chip(name){var n=name==="All"?all.length:all.filter(function(r){return r.status===name}).length;
  return '<button type="button" class="chip'+(verifyFilter===name?" on":"")+'" data-verify-filter="'+name+'" aria-pressed="'+(verifyFilter===name)+'">'+name+' ('+n+')</button>'}
 return workspace("landlord","landlord-verify",
 pageHead("Rental Verification Requests","Student rental posts waiting for verification. Only approved posts appear in Explore Rentals.",
  pend?pill(pend+" pending","pill-peach"):pill("All reviewed","pill-lime"))+
 '<div class="chips" style="margin:0 0 20px" role="group" aria-label="Filter by status">'+["All","Pending","Accepted","Rejected"].map(chip).join("")+'</div>'+
 (list.length?'<div class="stack">'+list.map(function(r){
   var photos=r.photos&&r.photos.length?r.photos:[IMGS.single];
   return '<article class="card"><div class="card-head"><div style="display:flex;gap:13px;align-items:center">'+
   '<span class="avatar">'+esc(initials(r.student))+'</span><span><h2>'+esc(r.title)+'</h2>'+
   '<p class="muted small">'+esc(r.student)+' (Student) · Submitted '+esc(r.submitted)+'</p></span></div>'+statusPill(r.status)+'</div>'+
   '<p class="muted small">'+esc(r.desc)+'</p>'+
   '<div class="grid2" style="margin-top:8px"><div>'+
   '<div class="kv"><span class="muted">Monthly rent</span><strong>'+taka(r.rent)+'</strong></div>'+
   '<div class="kv"><span class="muted">Room type</span><strong>'+esc(r.cat)+'</strong></div></div><div>'+
   '<div class="kv"><span class="muted">Location</span><strong>'+esc(r.location)+'</strong></div>'+
   '<div class="kv"><span class="muted">Area / distance</span><strong>'+esc(r.area)+' · '+Number(r.dist).toFixed(1)+' km from UIU</strong></div></div></div>'+
   '<div class="chips">'+(r.fac||[]).map(function(c){return '<span class="chip fac-chip">'+icon("check",13)+' '+esc(c)+'</span>'}).join("")+'</div>'+
   '<div class="verify-split"><div><h3>'+icon("image",15)+' Property pictures ('+photos.length+')</h3>'+
   '<button type="button" class="big-photo" data-rental-photo="'+r.id+':0" aria-label="View property picture 1 of '+esc(r.title)+'"><img src="'+esc(photos[0])+'" alt="Property picture of '+esc(r.title)+'"></button>'+
   (photos.length>1?'<div class="thumb-row">'+photos.map(function(src,i){
     return '<button type="button" data-rental-photo="'+r.id+':'+i+'" aria-label="View property picture '+(i+1)+'"><img src="'+esc(src)+'" alt=""></button>'}).join("")+'</div>':"")+
   '</div><div><h3>'+icon("shield",15)+' Verification picture</h3>'+
   (r.verifyImg?'<button type="button" class="big-photo" data-rental-verify-photo="'+r.id+'" aria-label="View verification picture for '+esc(r.title)+'"><img src="'+esc(r.verifyImg)+'" alt="Verification picture submitted by '+esc(r.student)+'"></button>'
    :'<p class="muted small">No verification picture uploaded.</p>')+
   '<p class="muted tiny" style="margin-top:8px">Private proof of the rental — visible only during verification, never published in Explore Rentals.</p></div></div>'+
   rentalStatusNote(r)+
   (r.status==="Pending"
    ?'<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-dark" data-rental-accept="'+r.id+'">'+icon("check",16)+' Accept &amp; Publish</button>'+
     '<button class="btn btn-danger" data-rental-reject="'+r.id+'">'+icon("x",16)+' Reject</button></div>'
    :r.status==="Accepted"&&r.listingId&&listing(r.listingId)
     ?'<div style="margin-top:16px"><button class="btn btn-outline btn-sm" data-detail="'+r.listingId+'">View in Explore Rentals ↗</button></div>':"")+
   '</article>'}).join("")+'</div>'
  :emptyState("🛡",verifyFilter==="All"?"No rental posts to verify":"No "+verifyFilter.toLowerCase()+" rental posts","Student rental submissions will appear here with their property and verification pictures for you to accept or reject.",
    '<button class="btn btn-dark" data-go="landlord" style="margin-top:18px">Back to Dashboard</button>'))
 )}
function rejectRentalModal(id){
 var r=rentalPosts().find(function(x){return idEq(x.id,id)});if(!r)return;
 openModal(modalHead("Reject this rental post?",esc(r.title)+" · "+esc(r.student)+" (Student) · "+taka(r.rent)+"/month")+
 '<form data-form="reject-rental-post" data-id="'+id+'" style="margin-top:16px" novalidate>'+
 '<div class="field"><label class="flabel" for="sr-reject-reason">Rejection reason *</label>'+
 '<textarea id="sr-reject-reason" placeholder="e.g. The verification picture is unclear — please upload a clearer photo of the room and rent receipt."></textarea>'+
 '<p class="muted tiny" style="margin-top:6px">Shown to the student in their dashboard.</p></div>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-danger" type="submit">Reject rental post</button>'+
 '<button class="btn btn-outline" type="button" data-action="close-modal">Cancel</button></div></form>')}
function rentalPhotoModal(id,idx,isVerify){
 var r=rentalPosts().find(function(x){return idEq(x.id,id)});if(!r)return;
 var src=isVerify?r.verifyImg:(r.photos||[])[idx];if(!src)return;
 openModal(modalHead(isVerify?"Verification picture":"Property picture "+(idx+1),esc(r.title)+" · "+esc(r.student)+" (Student)")+
 '<img src="'+esc(src)+'" alt="'+(isVerify?"Verification picture":"Property picture")+' for '+esc(r.title)+'" style="width:100%;max-height:62dvh;object-fit:contain;border-radius:16px;margin-top:16px;background:var(--sage)">'+
 (isVerify?'<p class="muted small" style="margin-top:12px">Private proof of the rental — this picture is never published in Explore Rentals.</p>':"")+
 '<div style="margin-top:16px"><button class="btn btn-dark" data-action="close-modal">Close</button></div>',true)}
function paintDraftPhotos(){
 var el=document.getElementById("sr-photos-preview");if(el)el.innerHTML=draftPhotosHTML();
 var b=document.getElementById("sr-photos-btn");
 if(b)b.innerHTML=icon("image",18)+" "+(draftPhotos.length?"Add more property pictures ("+draftPhotos.length+" added)":"Upload property pictures")}
function paintDraftVerify(){
 var el=document.getElementById("sr-verify-preview");if(el)el.innerHTML=draftVerifyHTML();
 var b=document.getElementById("sr-verify-btn");
 if(b)b.innerHTML=icon("shield",18)+" "+(draftVerify?"Change verification picture":"Upload verification picture")}
function rentalFormError(msg){
 rentalErr=msg;var el=document.getElementById("sr-error");
 if(el){el.innerHTML='<div class="form-msg error" role="alert">'+esc(msg)+'</div>';
  el.scrollIntoView({behavior:"smooth",block:"center"})}}
function acceptRentalPost(id){
 if(!requireRoles(["admin"],"verify rental posts","Admin"))return;
 var r=rentalPosts().find(function(x){return idEq(x.id,id)});
 if(!r){toast("This rental post no longer exists.");return}
 if(r.status!=="Pending"){toast("This rental post was already "+r.status.toLowerCase()+".");render();return}
 var existing=LISTINGS.find(function(l){return l.sourcePostId===r.id});
 if(!existing){
  var areaObj=AREAS.find(function(a){return a.name===r.area});
  existing={id:Date.now(),name:r.title,cat:r.cat,price:r.rent,deposit:r.rent,extra:"—",
   area:r.area,address:r.location,dist:Number(r.dist)||(areaObj?parseFloat(areaObj.dist):1),
   img:(r.photos&&r.photos[0])||IMGS.single,gallery:(r.photos||[]).slice(0,6),
   alt:"Photo of "+r.title,opens:"Now",landlord:PEOPLE.landlord.name,verified:true,
   status:"Published",featured:false,fac:(r.fac||[]).slice(),about:r.desc,
   rules:["Respect the house rules shared by the owner"],
   beds:{"Single room":1,"Shared":2,"Mess":4,"Sublet":1,"Apartment":3}[r.cat]||1,
   baths:(r.cat==="Apartment"||r.cat==="Mess")?2:1,availability:"Available",
   postedBy:r.student,sourcePostId:r.id,lat:r.lat,lng:r.lng,ownerEmail:state.currentEmail};
  LISTINGS.unshift(existing)}
 r.status="Accepted";r.reason="";r.listingId=existing.id;r.reviewedBy=PEOPLE.landlord.name;
 notify("student","🛡","Rental post accepted","Your rental post “"+r.title+"” was approved. It is now live in Explore Rentals.","student-post",r.student);
 state.activity.unshift("Owner accepted student rental post: "+r.title+" ("+r.student+")");
 render();toast("Accepted — “"+r.title+"” is now live in Explore Rentals.")}
function readRentalImage(file,cb){
 if(!file||!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){toast("Please choose a JPG, PNG or WebP image. HEIC photos are not supported — convert or screenshot it first.");cb(null);return}
 if(file.size>10*1024*1024){toast("That picture is too large — please choose one under 10 MB.");cb(null);return}
 var url=URL.createObjectURL(file),img=new Image();
 img.onerror=function(){toast("That image could not be read. Please choose another JPG or PNG.");cb(null)};
 img.onload=function(){
  try{
   var scale=Math.min(1,1100/Math.max(img.naturalWidth,img.naturalHeight));
   var canvas=document.createElement("canvas");
   canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));
   canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   canvas.getContext("2d").drawImage(img,0,0,canvas.width,canvas.height);
   URL.revokeObjectURL(url);cb(canvas.toDataURL("image/jpeg",0.74));
  }catch(err){URL.revokeObjectURL(url);cb(null)}};
 img.onerror=function(){URL.revokeObjectURL(url);
  var reader=new FileReader();reader.onload=function(){cb(reader.result)};
  reader.onerror=function(){cb(null)};reader.readAsDataURL(file)};
 img.src=url}
/* ---- Landlord ---- */
function myListings(){return LISTINGS.filter(function(l){return l.ownerEmail?(l.ownerEmail===state.currentEmail||(typeof sbUser!=="undefined"&&sbUser&&l.ownerEmail===sbUser.id)||l.ownerId===state.currentEmail):(isDemoOwner()&&l.landlord===PEOPLE.landlord.name)})}
function landlordDash(){
 var mine=myListings(),pending=landlordApps().filter(function(a){return a.status==="Pending"}),pendingListings=mine.filter(function(l){return l.status==="Pending approval"}).length;
 var tenants=landlordApps().filter(function(a){return a.status==="Approved"}).length;
 return workspace("landlord","landlord",
 pageHead("Welcome, "+esc(PEOPLE.landlord.name),"Properties, applications and tenants.",pill(PEOPLE.landlord.badge,PEOPLE.landlord.badge==="Verified landlord"?"pill-lime":"pill-peach"))+
 (dataLoading("ownProperties")&&!mine.length?skeletonHtml("your dashboard"):"")+
 '<div class="stats">'+statCard("Properties",dataLoading("ownProperties")?"…":String(mine.length),"your listings")+
 statCard("Available",dataLoading("ownProperties")?"…":String(mine.filter(function(l){return availabilityOf(l)==="Available now"}).length),"open to students")+
 statCard("Pending applications",String(pending.length),(pending.length?"waiting for you":"none pending")+" · "+pendingListings+" listing"+(pendingListings===1?"":"s")+" pending owner approval")+
 statCard("Tenants",String(tenants),tenants?"approved rentals":"none yet")+'</div>'+
'<div class="cols"><section class="card"><div class="card-head"><h2>Applications</h2><button class="dl" data-go="landlord-requests">Review all</button></div>'+
 (landlordApps().length?landlordApps().slice(0,4).map(function(a){return '<div class="kv"><span>'+esc(a.student)+' (Student) → '+esc(listingTitle(a))+'</span>'+statusPill(a.status)+'</div>'}).join("")
  :'<p class="muted small">No requests yet. When a student applies for rent, the request will appear here for you to accept or reject.</p>')+
 '<button class="btn btn-dark btn-block" data-go="landlord-add" style="margin-top:16px">＋ Add Property</button></section>'+
 '<section class="card"><div class="card-head"><h2>Your listings</h2><button class="dl" data-go="landlord-props">Manage</button></div>'+
 (mine.length?table(["Property","Rent/mo","Status"],mine.slice(0,4).map(function(l){return ["<strong>"+esc(l.name)+"</strong>",taka(l.price),statusPill(l.status)]}))
  :'<p class="muted small">No listings yet. Post your first property.</p>')+
 '<button class="btn btn-outline btn-block" data-go="wanted" style="margin-top:16px">Wanted Posts</button></section></div>'+
 verifySummaryCard()
 )}
function landlordProps(){
 var mine=myListings(),ed=state.editListing?listing(state.editListing):null;
 var active=state.view==="landlord-add"?"landlord-add":"landlord-props";
 return workspace("landlord",active,
 pageHead(active==="landlord-add"?"Add Property":"Properties","Add, edit and manage your rentals.",pill("Landlord","pill-peach"))+
 '<section class="card" style="margin-bottom:20px"><div class="card-head"><div><h2>Your Properties</h2><p class="muted small">Total properties: '+mine.length+' · Available properties: '+mine.filter(function(l){return availabilityOf(l)==="Available now"}).length+'</p></div><button class="btn btn-dark btn-sm" data-go="landlord-add">＋ Add New Property</button></div>'+
 (dataLoading("ownProperties")&&!mine.length?skeletonHtml("your properties")
 :mine.length?table(["Property","Monthly Rent","Bed / Bath","Availability","Applications","Actions"],mine.map(function(l){
  var apps=state.applications.filter(function(a){return idEq(a.listingId,l.id)}).length;
  return ['<strong>'+esc(l.name)+'</strong><span class="muted small loc-line">'+icon("pin",13)+' '+esc(addressOf(l))+' · '+l.dist.toFixed(1)+' km · '+esc(l.cat)+'</span>',
   taka(l.price),bedsOf(l)+" / "+bathsOf(l),pill(availabilityOf(l),availabilityOf(l)==="Available now"?"pill-lime":"pill-peach"),String(apps),
   '<span style="display:flex;gap:10px;flex-wrap:wrap;justify-content:flex-end"><button class="dl" data-detail="'+l.id+'">View Details</button><button class="dl" data-edit-listing="'+l.id+'">Edit Property</button>'+
   (l.status==="Published"?'<button class="dl" data-listing-status="'+l.id+':Paused">Mark Unavailable</button>'
    :l.status==="Paused"?'<button class="dl" data-listing-status="'+l.id+':Published">Mark Available</button>'
    :'<span class="muted small">Awaiting owner approval — editing resubmits it for approval.</span>')+
   '<button class="dl" data-delete-listing="'+l.id+'" style="color:var(--red)">Delete Property</button></span>']}))
 :'<p class="muted small">No properties yet. Add your first property below.</p>')+'</section>'+
 '<section class="card" id="add-property-form"><div class="card-head"><div><h2>'+(ed?"Edit Property":"Add New Property")+'</h2><p class="muted small">'+(ed?"Update "+esc(ed.name)+".":"Complete every required field, preview the listing, then submit it for approval.")+'</p></div>'+
 (ed?'<button class="btn btn-outline btn-sm" data-action="cancel-edit">Cancel Edit</button>':"")+'</div>'+
 '<form data-form="post-property" novalidate>'+
 '<div class="field"><label class="flabel" for="pname">Property Title *</label><input id="pname" type="text" placeholder="e.g. Bashundhara Garden Studio" value="'+esc(ed?ed.name:"")+'" required></div>'+
 '<div class="field"><label class="flabel" for="pdesc">Property Description *</label><textarea id="pdesc" placeholder="Describe the room, building, neighbourhood and who it suits." required>'+esc(ed?ed.about:"")+'</textarea></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="plocation">Property Location / Address *</label><input id="plocation" type="text" placeholder="e.g. Block C, Bashundhara R/A, Dhaka" value="'+esc(ed?addressOf(ed):"")+'" required></div>'+
 '<div class="field"><label class="flabel" for="parea">Area near UIU *</label><select id="parea">'+AREAS.map(function(a){return '<option'+(ed&&ed.area===a.name?" selected":"")+'>'+a.name+'</option>'}).join("")+'</select></div></div>'+
 '<div class="grid3"><div class="field"><label class="flabel" for="prent">Monthly Rent (BDT) *</label><input id="prent" type="number" min="1" placeholder="8500" value="'+(ed?ed.price:"")+'" required></div>'+
 '<div class="field"><label class="flabel" for="pcat">Property Type *</label><select id="pcat">'+activeCats().map(function(c){return '<option'+(ed&&ed.cat===c.name?" selected":"")+'>'+esc(c.name)+'</option>'}).join("")+'</select></div>'+
 '<div class="field"><label class="flabel" for="pdist">Distance from UIU (km) *</label><input id="pdist" type="number" step="0.1" min="0" placeholder="0.8" value="'+(ed?ed.dist:"")+'" required></div></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="plat">Latitude (map pin, optional)</label><input id="plat" type="number" step="any" placeholder="23.8025" value="'+(ed&&ed.lat?ed.lat:"")+'"></div>'+
 '<div class="field"><label class="flabel" for="plng">Longitude (map pin, optional)</label><input id="plng" type="number" step="any" placeholder="90.4435" value="'+(ed&&ed.lng?ed.lng:"")+'"><p class="muted tiny" style="margin-top:6px">Leave blank to pin at the area centre on the real map.</p></div></div>'+
 '<div class="grid3"><div class="field"><label class="flabel" for="pbeds">Number of Bedrooms *</label><input id="pbeds" type="number" min="1" max="10" value="'+(ed?bedsOf(ed):1)+'" required></div>'+
 '<div class="field"><label class="flabel" for="pbaths">Number of Bathrooms *</label><input id="pbaths" type="number" min="1" max="10" value="'+(ed?bathsOf(ed):1)+'" required></div>'+
 '<div class="field"><label class="flabel" for="pdep">Deposit (BDT, optional)</label><input id="pdep" type="number" min="0" placeholder="e.g. 8500 (optional)" value="'+(ed?ed.deposit:"")+'"></div></div>'+
 '<div class="field"><label class="flabel" for="pfac">Available Facilities *</label><input id="pfac" type="text" placeholder="Wi-Fi, Furnished, Attached bath, Study desk" value="'+esc(ed?ed.fac.join(", "):"")+'" required><p class="muted tiny" style="margin-top:6px">Separate facilities with commas.</p></div>'+
 '<div class="grid3"><div class="field"><label class="flabel" for="pcontact">Contact Information *</label><input id="pcontact" type="tel" placeholder="+880 1XXX-XXXXXX" value="'+esc(ed?(ed.contact||""):state.profile.phone)+'"></div>'+
 '<div class="field"><label class="flabel" for="pavailability">Availability Status *</label><select id="pavailability"><option'+(!ed||availabilityOf(ed)==="Available"?" selected":"")+'>Available</option><option'+(ed&&availabilityOf(ed)==="Unavailable"?" selected":"")+'>Unavailable</option></select></div>'+
 '<div class="field"><label class="flabel" for="pavail">Available From</label><input id="pavail" type="date"></div></div>'+
 '<div class="grid2"><div class="field"><label class="flabel" for="pextra">Extra Charges</label><input id="pextra" type="text" placeholder="e.g. Wi-Fi ৳ 500/mo" value="'+esc(ed?ed.extra:"")+'"></div>'+
 '<div class="field"><label class="flabel" for="prules">House Rules</label><input id="prules" type="text" placeholder="e.g. No smoking inside, guests until 10 PM" value="'+esc(ed?ed.rules.join(", "):"")+'"></div></div>'+
 '<div class="field"><span class="flabel">Property Images</span>'+(ed&&ed.gallery&&ed.gallery.length&&!state.propImg?ed.gallery.slice(0,6).map(function(g){return '<img class="preview-img" src="'+esc(g)+'" alt="Existing property image">'}).join("")+'<p class="muted tiny">Existing photos are kept unless you upload a new one.</p>':"")+(state.propImg?'<img class="preview-img" src="'+esc(state.propImg)+'" alt="Uploaded property image preview">':"")+'<button type="button" class="upload" data-upload="prop">'+(state.propImg?'✓ Image added — tap to change':'+ Upload Property Image')+'</button><input type="file" accept="image/*" id="upload-prop" hidden><p class="muted tiny" style="margin-top:6px">If you do not upload an image, a suitable sample room image will be used.</p></div>'+
 '<div style="display:flex;gap:12px;flex-wrap:wrap"><button class="btn btn-outline" type="button" data-action="preview-property">Preview Property</button>'+
 '<button class="btn btn-dark" type="submit">'+(ed?"Save Property Changes":"Submit Property for Approval →")+'</button></div></form></section>'
 )}
function landlordRequests(){
 var apps=landlordApps();
 return workspace("landlord","landlord-requests",
 pageHead("Applications","Approve or reject student requests.")+
 (apps.length?'<div class="stack">'+apps.map(function(a){var l=listingFallback(a);
  return '<section class="card"><div class="card-head"><div style="display:flex;gap:13px;align-items:center"><span class="avatar">'+esc(initials(a.student))+'</span>'+
  '<span><h2>'+esc(a.student)+' '+pill("Student")+'</h2><p class="muted small">✓ Verified UIU student · ID '+esc(maskId(a.sid))+(a.dept?' · '+esc(a.dept):"")+(a.phone?' · '+esc(maskPhone(a.phone)):"")+' · Applied '+esc(a.submitted)+'</p></span></div>'+statusPill(a.status)+'</div>'+
  '<div class="kv"><span class="muted">Property</span><strong>'+esc(l.name)+' · '+taka(l.price)+'/mo</strong></div>'+
  '<div class="kv"><span class="muted">Landlord</span><strong>'+esc(l.landlord)+'</strong></div>'+
  '<div class="kv"><span class="muted">Preferred move-in</span><strong>'+esc(a.moveIn)+'</strong></div>'+
  (a.msg?'<p class="subcard" style="margin-top:14px">“'+esc(a.msg)+'”</p>':"")+
  (a.reason?'<p class="muted small" style="margin-top:10px">Your reason: '+esc(a.reason)+'</p>':"")+
  (a.status==="Pending"||a.status==="Under Review"
   ?'<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-dark btn-sm" data-app-accept="'+a.id+'">✓ Approve Application</button>'+
    '<button class="btn btn-outline btn-sm" data-app-review="'+a.id+'">Mark under review</button>'+
    '<button class="btn btn-danger btn-sm" data-app-reject="'+a.id+'">✕ Reject Application</button>'+
    '<button class="btn btn-outline btn-sm" data-go="messages">'+icon("chat",15)+' Message student</button></div>'
   :a.status==="Approved"?'<p class="muted small" style="margin-top:14px">Agreement step is open for '+esc(a.student)+'. Confirm the rental to mark the property occupied.</p>'+
    (a.confirmed?'<p style="margin-top:10px">'+pill("Rental confirmed")+'</p>'
     :'<button class="btn btn-outline btn-sm" data-action="confirm-rental" data-id="'+a.id+'" style="margin-top:10px">Confirm rental &amp; agreement</button>'):"")+
  '</section>'}).join("")+'</div>'
 :emptyState("📩","No rental requests yet ","When a logged-in student applies for rent, their request will appear here with their name, move-in date and message — ready for you to accept or reject.",
   '<div style="display:flex;gap:10px;justify-content:center;margin-top:18px;flex-wrap:wrap"><button class="btn btn-dark" data-go="landlord-props">Post a property</button><button class="btn btn-outline" data-go="wanted">See students looking for a place</button></div>'))
 )}
function landlordTenants(){
 var tenants=landlordApps().filter(function(a){return a.status==="Approved"});
 var month=state.payMonthFilter||thisMonth();
 var monthPays=landlordPayments().filter(function(x){return x.month===month});
 var monthTotal=monthPays.filter(countedPay).reduce(function(t,x){return t+x.amount},0);
 return workspace("landlord","landlord-tenants",
 pageHead("Tenants & Rent","Payments and maintenance.",pill("Rent tracking"))+
 '<div class="stats stats3">'+statCard("Tenants",String(tenants.length),tenants.length?"approved rentals":"no tenants yet")+
 statCard("Rent received (simulated) — "+month,taka(monthTotal),monthPays.length+" payment"+(monthPays.length===1?"":"s")+" this month")+
 statCard("Maintenance",String(myMaint().length),myMaint().filter(function(m){return m.status==="Pending"}).length+" pending")+'</div>'+
 '<section class="card" style="margin-bottom:20px"><div class="card-head"><div><h2>Monthly rent payments</h2><p class="muted small">Who has paid, who is due — by month and tenant.</p></div>'+
 '<form data-form="pay-month" style="display:flex;gap:8px;flex-wrap:wrap"><select id="paymonth" aria-label="Payment month" style="width:auto">'+
 monthOptions().map(function(m){return '<option'+(m===month?" selected":"")+'>'+m+'</option>'}).join("")+'</select>'+
 '<button class="btn btn-outline btn-sm" type="submit">Show month</button></form></div>'+
 (tenants.length?table(["Tenant (Student)","Property","Rent/mo","Month","Status","Method / ref"],tenants.map(function(a){var l=listingFallback(a),x=paidFor(a.id,month);
   return ["<strong>"+esc(a.student)+"</strong><span class='muted small' style='display:block'>ID "+esc(maskId(a.sid))+"</span>",esc(l.name),taka(l.price),esc(month),
   statusPill(x?(x.status||"Paid"):"Due"),x?esc(x.method)+" · "+esc(x.ref):'<button class="dl" data-go="messages">Message tenant</button>']}))+
  '<p class="muted small" style="margin-top:14px">Total received (simulated) in '+esc(month)+': <strong>'+taka(monthTotal)+'</strong> · All time: <strong>'+taka(landlordEarnings())+'</strong></p>'
 :'<p class="muted small">No tenants yet and '+taka(0)+' rent received. Accept a rental request to get your first tenant — their monthly payments will be tracked here.</p>')+
 (landlordPayments().length?'<h3 style="margin:20px 0 10px">All transactions</h3>'+table(["Date","Tenant","Property","Month","Amount","Method","Ref"],
  landlordPayments().map(function(x){return [esc(x.date),esc(x.tenant),esc(x.property),esc(x.month),taka(x.amount),esc(x.method),esc(x.ref)]})):"")+'</section>'+
 '<section class="card"><div class="card-head"><div><h2>Maintenance requests</h2><p class="muted small">Reply to tenants and update each request: Pending → In Progress → Resolved.</p></div>'+
 (myMaint().length?'<button class="btn btn-outline btn-sm" data-action="maint-history-pdf">Service history PDF ↓</button>':"")+'</div>'+
 (myMaint().length?myMaint().map(function(m){return '<div class="subcard" style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>'+esc(m.issue)+'</strong>'+statusPill(m.status)+'</div>'+
  '<p class="muted small" style="margin:8px 0">'+esc(m.cat)+' · Priority '+esc(m.priority||"Normal")+' · '+esc(m.tenant)+' (Student) · '+esc(m.property)+' · Updated '+esc(m.updated)+(m.photo?' · <a href="'+esc(m.photo)+'" target="_blank" rel="noopener">View photo</a>':"")+'</p>'+
  '<p class="muted small">'+m.notes.map(esc).join(" → ")+'</p>'+
  (m.status!=="Resolved"&&m.status!=="Rejected"
   ?'<form data-form="maint-response" data-mid="'+m.id+'" style="margin-top:14px"><div class="chat-form"><input id="mresp-'+m.id+'" type="text" placeholder="Reply to the tenant…" aria-label="Maintenance reply"><button class="btn btn-dark btn-sm" type="submit">Send reply</button></div></form>'+
    '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px">'+
    ["Pending","In Progress","Resolved","Rejected"].map(function(st){return '<button class="btn '+(m.status===st?"btn-dark":"btn-outline")+' btn-sm" data-maint-status="'+m.id+":"+st+'">'+st+'</button>'}).join("")+'</div>'
   :"")+'</div>'}).join("")
 :'<p class="muted small">No maintenance requests yet.</p>')+'</section>'
 )}
function landlordArea(){
 var total=published().length||1,circ=2*Math.PI*70,off=0;
 var segs=AREAS.map(function(a){var n=areaStats(a).count,len=n/total*circ;
  var s='<circle cx="90" cy="90" r="70" fill="none" stroke="'+a.color+'" stroke-width="26" stroke-dasharray="'+Math.max(len-3,0)+' '+(circ-len+3)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 90 90)" data-area="'+esc(a.name)+'" style="cursor:pointer"><title>'+esc(a.name)+'</title></circle>';off+=len;return s}).join("");
 return workspace("landlord","landlord-area",
 pageHead("Area Insights","Listings near UIU by area.")+
 '<div class="cols"><section class="card"><div class="card-head"><div><h2>Listings by area</h2><p class="muted small">'+published().length+' published listings near UIU. Tap a segment.</p></div></div>'+
 '<div class="donut-wrap"><svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="Donut chart of published listings by area">'+segs+
 '<text x="90" y="90" text-anchor="middle" font-size="34" font-weight="800" fill="#16241C" font-family="Inter,sans-serif">'+published().length+'</text><text x="90" y="112" text-anchor="middle" font-size="12" fill="#66766A" font-family="Inter,sans-serif">published listings</text></svg>'+
 '<div style="flex:1;min-width:220px">'+AREAS.map(function(a){var st=areaStats(a);return '<button class="legend-row" data-area="'+esc(a.name)+'"><span class="dot" style="background:'+a.color+'"></span><span>'+esc(a.name)+' — '+st.count+' listings · avg. '+taka(st.avg)+'</span></button>'}).join("")+'</div></div></section>'+
 '<section class="card"><h2 style="margin-bottom:8px">Area comparison</h2>'+
 table(["Area","Listings","Avg. rent","Occupied"],AREAS.map(function(a){var st=areaStats(a);
  var occ=acceptedApps().filter(function(x){return listingArea(x)===a.name}).length;
  return [esc(a.name),String(st.count),taka(st.avg),String(occ)]}))+
 '<p class="muted tiny" style="margin-top:14px">Occupied counts appear as activity happens and update when you accept a rental request.</p></section></div>'
 )}
/* ---- Admin ---- */
function visitDays(){
 var out=[],now=new Date();
 for(var i=6;i>=0;i--){var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()-i);
  out.push({label:i===0?"Today":d.toLocaleDateString("en-GB",{weekday:"short"}),value:i===0?state.visits:0})}
 return out}
function visitsChart(){
 var days=visitDays(),max=Math.max.apply(null,days.map(function(d){return d.value}).concat([1]));
 return '<div class="visit-bars">'+days.map(function(d){
  return '<div class="bar-col"><span>'+d.value+'</span><div class="bar" style="height:'+Math.max(3,Math.round(d.value/max*130))+'px;background:'+(d.label==="Today"?"#1B4436":"#D8DECE")+'"></div><span>'+d.label+'</span></div>'}).join("")+'</div>'}
/* ---- Admin analytics dashboard (phase 9) ---- */
function admDay(s){
 if(!s)return null;s=String(s).trim();var now=new Date(),d;
 if(/^today/i.test(s))d=now;
 else if(/^yesterday/i.test(s))d=new Date(now.getTime()-864e5);
 else{var m=/(\d+)\s*(hour|day|week)s?\s*ago/i.exec(s);
  if(m){var n=+m[1];d=new Date(now.getTime()-(m[2]==="hour"?n*36e5:m[2]==="day"?n*864e5:n*6048e5))}
  else if(/last week/i.test(s))d=new Date(now.getTime()-6048e5);
  else d=new Date(s)}
 if(isNaN(d))return null;
 return d}
function admDonut(title,segs,centerLabel,emptyText){
 var total=segs.reduce(function(t,s){return t+s.value},0);
 var label=title+": "+(total?segs.filter(function(s){return s.value>0}).map(function(s){return s.label+" "+s.value}).join(", "):emptyText);
 var circ=2*Math.PI*62,off=0,ring;
 if(total){ring=segs.filter(function(s){return s.value>0}).map(function(s){
   var len=s.value/total*circ;
   var c='<circle cx="85" cy="85" r="62" fill="none" stroke="'+s.color+'" stroke-width="24" stroke-dasharray="'+Math.max(len-2.5,0.5)+" "+(circ-len+2.5)+'" stroke-dashoffset="'+(-off)+'" transform="rotate(-90 85 85)"><title>'+esc(s.label)+": "+s.value+"</title></circle>";
   off+=len;return c}).join("")}
 else ring='<circle cx="85" cy="85" r="62" fill="none" stroke="#E3E9D8" stroke-width="24"/>';
 return '<div class="adm-donut"><svg width="170" height="170" viewBox="0 0 170 170" role="img" aria-label="'+esc(label)+'">'+ring+
 '<text x="85" y="88" text-anchor="middle" font-size="36" font-weight="850" fill="#16241C" font-family="Inter,sans-serif">'+total+'</text>'+
 '<text x="85" y="110" text-anchor="middle" font-size="11.5" fill="#66766A" font-family="Inter,sans-serif">'+esc(centerLabel)+"</text></svg>"+
 '<div class="adm-legend">'+(total?segs.map(function(s){
   return '<div class="adm-leg"><span class="dot" style="background:'+s.color+'"></span><span>'+esc(s.label)+'</span><b>'+s.value+'</b><span class="muted small">'+Math.round(s.value/total*100)+"%</span></div>"}).join("")
  :'<p class="muted small">'+esc(emptyText)+"</p>")+"</div></div>"}
function admBars(rows,emptyText){
 var total=rows.reduce(function(t,r){return t+r.value},0),max=Math.max.apply(null,rows.map(function(r){return r.value}).concat([1]));
 if(!total)return '<p class="muted small adm-empty">'+esc(emptyText)+"</p>";
 return '<div class="adm-hbars">'+rows.map(function(r){
  return '<div class="adm-hrow"><span class="adm-hlabel">'+esc(r.label)+'</span>'+
  '<span class="hbar adm-hbar" role="img" aria-label="'+esc(r.label+": "+r.value+(r.note?", "+r.note:""))+'"><i style="width:'+Math.round(r.value/max*100)+"%;background:"+r.color+'"></i></span>'+
  "<b>"+r.value+"</b>"+(r.note?'<span class="muted small adm-hnote">'+esc(r.note)+"</span>":"")+"</div>"}).join("")+"</div>"}
function admKpi(ic,label,value,note,go,scroll,alert){
 var inner='<span class="stat-ic" aria-hidden="true">'+icon(ic,20)+'</span><p class="muted small" style="font-weight:650">'+label+
 (alert&&+value>0?' <span class="adm-badge">'+value+" waiting</span>":"")+'</p><p class="bigstat" style="margin:8px 0 4px">'+value+'</p><p class="muted small">'+note+"</p>";
 var cls="stat adm-kpi"+(alert&&+value>0?" adm-alert":"");
 return go?'<button type="button" class="'+cls+'" data-go="'+go+'"'+(scroll?' data-scroll="'+scroll+'"':"")+' aria-label="'+esc(label+": "+value+". "+note)+'">'+inner+"</button>"
  :'<section class="'+cls+'">'+inner+"</section>"}
function admActivity7(){
 var now=new Date(),days=[],events=[];
 for(var i=6;i>=0;i--){var d=new Date(now.getTime()-i*864e5);
  days.push({date:d,key:dhakaDayKey(d),label:i===0?"Today":d.toLocaleDateString("en-GB",{weekday:"short",timeZone:"Asia/Dhaka"}),value:0})}
 state.applications.forEach(function(a){events.push(admDay(a.submitted))});
 state.posts.forEach(function(p){events.push(admDay(p.time))});
 LISTINGS.forEach(function(l){events.push(admDay(l.createdAt))});
 rentalPosts().forEach(function(r){events.push(admDay(r.submitted))});
 events.forEach(function(d){if(!d)return;var k=dhakaDayKey(d);days.forEach(function(day){if(day.key===k)day.value++})});
 return days}
function adminDash(){
 var backendCounts=(typeof sbAdminCounts!=="undefined"&&sbAdminCounts)?sbAdminCounts:null;
 var demoAccts=Object.keys(state.accounts||{}).map(function(k){return state.accounts[k]});
 var students=backendCounts?backendCounts.students:demoAccts.filter(function(a){return a.role==="student"}).length+(state.entered.student?1:0);
 var landlords=backendCounts?backendCounts.landlords:demoAccts.filter(function(a){return a.role==="landlord"}).length+(state.entered.landlord?1:0);
 var owners=backendCounts?backendCounts.admins:1;
 var pub=published(),pendApps=state.applications.filter(function(a){return a.status==="Pending"||a.status==="Under Review"}).length;
 var openReports=state.reports.filter(function(r){return r.status==="Open"}).length;
 var userNote=backendCounts?"registered accounts":"demo accounts this session";
 /* listings by area: top 5 + Other */
 var areaCount={};pub.forEach(function(l){areaCount[l.area]=(areaCount[l.area]||0)+1});
 var areaSegs=AREAS.map(function(a){return{label:a.name,value:areaCount[a.name]||0,color:a.color}})
  .concat(Object.keys(areaCount).filter(function(n){return !AREAS.some(function(a){return a.name===n})})
   .map(function(n){return{label:n,value:areaCount[n],color:"#9AA78F"}}))
  .filter(function(s){return s.value>0}).sort(function(a,b){return b.value-a.value});
 if(areaSegs.length>5){var other=areaSegs.slice(5).reduce(function(t,s){return t+s.value},0);
  areaSegs=areaSegs.slice(0,5).concat([{label:"Other areas",value:other,color:"#C9D2B8"}])}
 var appSegs=[["Pending","#F2A03D"],["Under Review","#7A6FA0"],["Approved","#2A7F62"],["Rejected","#B3402A"],["Cancelled","#9AA78F"]]
  .map(function(x){return{label:x[0],color:x[1],value:state.applications.filter(function(a){return a.status===x[0]}).length}});
 var typeRows={};pub.forEach(function(l){if(!typeRows[l.cat])typeRows[l.cat]={label:l.cat,value:0,sum:0,color:catColor(l.cat)};typeRows[l.cat].value++;typeRows[l.cat].sum+=l.price});
 var typeList=Object.keys(typeRows).map(function(k){var r=typeRows[k];r.note="avg "+taka(Math.round(r.sum/r.value/100)*100);return r})
  .sort(function(a,b){return b.value-a.value});
 var bands=[["Under ৳5,000",0,4999],["৳5,000–8,000",5000,8000],["৳8,000–12,000",8001,12000],["৳12,000+",12001,Infinity]]
  .map(function(b,i){return{label:b[0],color:["#8FAE7C","#2A7F62","#1B4436","#F2A03D"][i],
   value:pub.filter(function(l){return l.price>=b[1]&&l.price<=b[2]}).length}});
 var days=admActivity7(),dayMax=Math.max.apply(null,days.map(function(d){return d.value}).concat([1]));
 var dayTotal=days.reduce(function(t,d){return t+d.value},0);
 var queues=[
  ["Landlord accounts",state.pendingLandlords.filter(function(x){return x.status==="Pending"}).length,"approvals-users"],
  ["Student accounts",state.pendingTenants.filter(function(x){return x.status==="Pending"}).length,"approvals-users"],
  ["Property listings",LISTINGS.filter(function(l){return l.status==="Pending approval"}).length,"approvals-properties"],
  ["Student rental posts",pendingRentalPosts(),"approvals-rental"],
  ["Roommate posts",pendingRoommates().length,"approvals-roommate"],
  ["Payment confirmations",state.payments.filter(function(x){return x.status==="Pending"}).length,"approvals-payments"]];
 var recent=[];
 state.applications.forEach(function(a){var l=listing(a.listingId);
  recent.push({date:admDay(a.submitted),text:a.student+" applied for "+(l?l.name:"a listing")+" · "+a.status})});
 state.posts.forEach(function(p){recent.push({date:admDay(p.time),text:p.author+" posted in Community · "+p.type})});
 LISTINGS.forEach(function(l){if(l.createdAt)recent.push({date:admDay(l.createdAt),text:l.name+" listed in "+l.area+" · "+taka(l.price)+"/month"})});
 rentalPosts().forEach(function(r){recent.push({date:admDay(r.submitted),text:r.student+" posted a rental for approval · "+r.title})});
 recent=recent.filter(function(r){return r.date}).sort(function(a,b){return b.date-a.date}).slice(0,5);
 return workspace("admin","admin",
 pageHead("Admin dashboard","Your platform at a glance — users, listings, approvals and revenue.",pill("Administrator"))+
 (pendingApprovals()?'<div class="banner-pale" style="margin-top:0;margin-bottom:20px"><strong>'+pendingApprovals()+' approvals waiting.</strong><span class="muted">Accounts, listings, posts and payments need your review.</span><button class="btn btn-dark btn-sm" data-go="admin-verify" style="margin-left:auto">Review approvals →</button></div>':"")+
 '<div class="adm-kpis">'+
 admKpi("users","Total users",String(students+landlords+owners),students+" students · "+landlords+" landlords · "+owners+" owner")+
 admKpi("home","Published listings",String(pub.length),"live near UIU · "+Object.keys(areaCount).length+" areas","explore")+
 admKpi("shield","Pending approvals",String(pendingApprovals()),pendingApprovals()?"tap to review now":"all caught up","admin-verify",null,true)+
 admKpi("doc","Applications",String(state.applications.length),pendApps+" pending · "+state.applications.filter(function(a){return a.status==="Approved"}).length+" approved")+
 admKpi("wallet","Revenue collected (simulated)",taka(earnings()),"confirmed payments only","admin-reports")+
 admKpi("flag","Reports open",String(openReports),openReports?"needs moderation":"no open reports","admin-moderate",null,true)+
 "</div>"+
 '<div class="adm-charts">'+
 '<section class="card"><div class="card-head"><div><h2>Listings by area</h2><p class="muted small">Published rentals near UIU.</p></div></div>'+
 admDonut("Listings by area",areaSegs,"published listings","No published listings yet.")+"</section>"+
 '<section class="card"><div class="card-head"><div><h2>Users by role</h2><p class="muted small">'+(backendCounts?"Registered accounts.":"Demo accounts this session.")+"</p></div></div>"+
 admDonut("Users by role",[{label:"Students",value:students,color:"#2A7F62"},{label:"Landlords",value:landlords,color:"#F2A03D"},{label:"Owner",value:owners,color:"#1B4436"}],"total users","No users yet.")+"</section>"+
 '<section class="card"><div class="card-head"><div><h2>Applications by status</h2><p class="muted small">Every rental application so far.</p></div></div>'+
 admDonut("Applications by status",appSegs,"applications","No applications yet — students will apply from listing pages.")+"</section>"+
 '<section class="card"><div class="card-head"><div><h2>Listings by type</h2><p class="muted small">Published count and average rent.</p></div></div>'+
 admBars(typeList,"No published listings yet.")+"</section></div>"+
 '<div class="adm-charts">'+
 '<section class="card"><div class="card-head"><div><h2>Activity — last 7 days</h2><p class="muted small">Applications, community posts, new listings and rental posts.</p></div></div>'+
 (dayTotal?'<div class="visit-bars adm-days" role="img" aria-label="Activity last 7 days: '+days.map(function(d){return d.label+" "+d.value}).join(", ")+'">'+days.map(function(d){
   return '<div class="bar-col"><span>'+d.value+'</span><div class="bar" style="height:'+Math.max(3,Math.round(d.value/dayMax*130))+"px;background:"+(d.label==="Today"?"#1B4436":"#A9C48E")+'"></div><span>'+d.label+"</span></div>"}).join("")+"</div>"
  :'<p class="muted small adm-empty">No activity in the last 7 days yet. New applications and posts will appear here.</p>')+"</section>"+
 '<section class="card"><div class="card-head"><div><h2>Rent range</h2><p class="muted small">Published listings by monthly rent.</p></div></div>'+
 admBars(bands,"No published listings yet.")+"</section></div>"+
 '<div class="cols" style="margin-bottom:20px"><section class="card"><div class="card-head"><div><h2>Approvals queue</h2><p class="muted small">Only you approve these.</p></div>'+pill(pendingApprovals()+" pending",pendingApprovals()?"pill-peach":"")+"</div>"+
 queues.map(function(q){return '<div class="adm-queue"><span>'+q[0]+'</span><b class="'+(q[1]?"adm-qn":"muted")+'">'+q[1]+'</b>'+
  '<button class="btn '+(q[1]?"btn-dark":"btn-outline")+' btn-sm" data-go="admin-verify" data-scroll="'+q[2]+'">Review</button></div>'}).join("")+"</section>"+
 '<section class="card"><div class="card-head"><div><h2>Recent activity</h2><p class="muted small">Latest applications, posts and listings.</p></div></div>'+
 (recent.length?'<ul class="adm-recent">'+recent.map(function(r){
   return "<li><span>"+esc(r.text)+'</span><span class="muted small">'+esc(r.date.toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"}))+"</span></li>"}).join("")+"</ul>"
  :(state.activity&&state.activity.length?'<ul class="adm-recent">'+state.activity.slice(0,5).map(function(a){return "<li><span>"+esc(a)+"</span></li>"}).join("")+"</ul>"
   :'<p class="muted small adm-empty">Nothing yet. New applications, posts and listings will show here.</p>'))+"</section></div>"+
 '<div class="cols"><section class="card"><div class="card-head"><h2>Send announcement</h2></div>'+
 '<form data-form="announce"><div class="field"><label class="flabel" for="ann">Announcement to all students</label><textarea id="ann" placeholder="e.g. Verification desk open this week in the main building." required></textarea></div>'+
 '<button class="btn btn-dark" type="submit">Publish announcement</button></form></section>'+
 '<section class="card"><div class="card-head"><div><h2>Quick links</h2><p class="muted small">Feedback, ratings, reports and revenue.</p></div></div>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-outline btn-sm" data-go="admin-feedback">Feedback &amp; ratings ('+(state.feedback.length+state.ratings.length)+')</button>'+
 '<button class="btn btn-outline btn-sm" data-go="admin-moderate">Reports ('+openReports+' open)</button>'+
 '<button class="btn btn-outline btn-sm" data-go="admin-reports">Occupancy &amp; revenue reports</button></div>'+
 '<p class="muted tiny" style="margin-top:14px">Admin cannot read private student ↔ landlord inbox conversations — only reports and feedback.</p></section></div>')}
function rentalApprovalsHtml(){
 var posts=rentalPosts(),pend=posts.filter(function(r){return r.status==="Pending"});
 return '<section class="card" id="approvals-rental" style="margin-bottom:20px;scroll-margin-top:90px"><div class="card-head"><div><h2>Student rental post approvals</h2>'+
 '<p class="muted small">Student rental posts with property and verification pictures. Only you (the site owner) can accept or reject them.</p></div>'+
 pill(pend.length+" pending",pend.length?"pill-peach":"")+'</div>'+
 (pend.length?'<div class="stack">'+pend.map(function(r){
   var photos=r.photos&&r.photos.length?r.photos:[IMGS.single];
   return '<article class="subcard"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>'+esc(r.title)+'</strong>'+statusPill(r.status)+'</div>'+
   '<p class="muted small" style="margin:8px 0">'+esc(r.student)+' (Student) · '+taka(r.rent)+'/month · '+esc(r.area)+' · '+esc(r.location)+'</p>'+
   '<p class="muted small">'+esc(r.desc)+'</p>'+
   '<div class="verify-split"><div><h3>Property pictures ('+photos.length+')</h3>'+
   '<button type="button" class="big-photo" data-rental-photo="'+r.id+':0" aria-label="View property picture"><img src="'+esc(safeImg(photos[0])||IMGS.single)+'" alt="Property picture of '+esc(r.title)+'" onerror="this.src=\''+IMGS.single+'\'"></button></div>'+
   '<div><h3>Verification picture</h3>'+(r.verifyImg?'<button type="button" class="big-photo" data-rental-verify-photo="'+r.id+'" aria-label="View verification picture">View private verification picture</button>':'<p class="muted small">No verification picture uploaded.</p>')+
   '<p class="muted tiny" style="margin-top:8px">Private — opens with a short-lived signed link, never published.</p></div></div>'+
   '<div style="display:flex;gap:12px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-dark" data-rental-accept="'+r.id+'">Accept &amp; Publish</button>'+
   '<button class="btn btn-danger" data-rental-reject="'+r.id+'">Reject</button></div></article>'}).join("")+'</div>'
  :'<p class="muted small">No student rental posts waiting. New submissions will appear here.</p>')+'</section>'}
function adminVerify(){
 var pendingListings=LISTINGS.filter(function(l){return l.status==="Pending approval"||l.status==="Draft"});
 var pl=state.pendingLandlords,pt=state.pendingTenants;
 return workspace("admin","admin-verify",
 pageHead("Owner approvals & categories","Only you (the site owner) approve accounts, listings, student rental posts, roommate posts and payments. Landlords only approve applications to their own listings.",pill(pendingApprovals()+" pending","pill-peach"))+
 '<section class="card" id="approvals-users" style="margin-bottom:20px;scroll-margin-top:90px"><div class="card-head"><div><h2>Landlord account approvals</h2><p class="muted small">Check distance from UIU and legitimacy documents before approving.</p></div>'+pill(pl.filter(function(x){return x.status==="Pending"}).length+" pending","pill-peach")+'</div>'+
 (pl.length?'<div class="stack">'+pl.map(function(x){
   return '<div class="subcard"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>'+esc(x.name)+' '+pill("Landlord")+'</strong>'+statusPill(x.status)+'</div>'+
   '<p class="muted small" style="margin:8px 0">'+esc(x.property)+' · '+esc(x.area)+' · '+x.dist.toFixed(1)+' km from UIU ('+walkMins(x.dist)+' min walk) · '+esc(x.phone)+'</p>'+
   '<ul style="margin:0 0 4px;padding-left:20px;color:var(--muted);font-size:13.5px">'+x.docs.map(function(d){return '<li>✓ '+esc(d)+'</li>'}).join("")+'</ul>'+
   (x.status==="Pending"?'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px"><button class="btn btn-dark btn-sm" data-approve-landlord="'+x.id+'">✓ Approve landlord</button><button class="btn btn-danger btn-sm" data-reject-landlord="'+x.id+'">✕ Reject Application</button></div>':"")+'</div>'}).join("")+'</div>'
  :'<p class="muted small">No landlord accounts waiting.</p>')+'</section>'+
 '<section class="card" style="margin-bottom:20px"><div class="card-head"><div><h2>Student account approvals</h2><p class="muted small">Verify the UIU student ID and department before approving.</p></div>'+pill(pt.filter(function(x){return x.status==="Pending"}).length+" pending","pill-peach")+'</div>'+
 (pt.length?table(["Student","Student ID","Department","Preferred area","Status","Action"],pt.map(function(x){
   return ["<strong>"+esc(x.name)+"</strong>",esc(x.sid),esc(x.dept)+" · Batch "+esc(x.batch),esc(x.area),statusPill(x.status),
   x.status==="Pending"?'<span style="display:flex;gap:10px;justify-content:flex-end"><button class="dl" data-approve-tenant="'+x.id+'">Approve</button><button class="dl" data-reject-tenant="'+x.id+'" style="color:var(--red)">Reject</button></span>':"—"]}))
  :'<p class="muted small">No student accounts waiting.</p>')+'</section>'+
 '<section class="card" id="approvals-properties" style="margin-bottom:20px;scroll-margin-top:90px"><div class="card-head"><div><h2>Property approvals</h2><p class="muted small">New landlord listings awaiting review before they appear in browse and on the map.</p></div>'+pill(pendingListings.length+" pending",pendingListings.length?"pill-peach":"")+'</div>'+
 (pendingListings.length?table(["Property","Landlord","Category","Distance","Rent","Status","Action"],pendingListings.map(function(l){
   return ["<strong>"+esc(l.name)+"</strong><span class='muted small' style='display:block'>"+esc(l.area)+"</span>",esc(l.landlord),esc(l.cat),l.dist.toFixed(1)+" km",taka(l.price),statusPill(l.status),
   '<span style="display:flex;gap:10px;justify-content:flex-end"><button class="dl" data-listing-status="'+l.id+':Published">Approve</button><button class="dl" data-listing-status="'+l.id+':Rejected" style="color:var(--red)">Reject</button></span>']}))
  :'<p class="muted small">No listings awaiting approval. When a landlord posts a property, it will appear here.</p>')+'</section>'+
 rentalApprovalsHtml()+
 roommateApprovalsHtml()+
 '<section class="card" id="approvals-payments" style="margin-bottom:20px;scroll-margin-top:90px"><div class="card-head"><div><h2>Payment confirmations</h2><p class="muted small">Only you (the site owner) confirm or reject recorded payments. Pending = simulated, no real money moved.</p></div>'+pill(state.payments.filter(function(x){return x.status==="Pending"}).length+" pending",state.payments.some(function(x){return x.status==="Pending"})?"pill-peach":"")+'</div>'+
 (state.payments.filter(function(x){return x.status==="Pending"}).length?table(["Date","Tenant","Property","Month","Amount","Expected rent","Method","Status (simulated)","Action"],state.payments.filter(function(x){return x.status==="Pending"}).map(function(x){return [esc(x.date),esc(x.tenant),esc(x.property),esc(x.month),taka(x.amount),taka(x.expectedRent||x.amount)+(x.expectedRent&&x.expectedRent!==x.amount?" ⚠ mismatch":""),esc(x.method),statusPill(x.status),'<button class="dl" data-pay-confirm="'+x.id+'">Confirm payment</button> <button class="dl" data-pay-reject="'+x.id+'" style="color:var(--red)">Reject</button>']}))
  :'<p class="muted small">No payments waiting for confirmation.</p>')+'</section>'+
 '<section class="card" id="approvals-categories" style="scroll-margin-top:90px"><div class="card-head"><div><h2>Property categories</h2><p class="muted small">Single room, shared, mess, sublet and more. Active categories drive the browse filters and the landlord add-property form.</p></div>'+
 '<button class="btn btn-dark btn-sm" data-action="add-category">+ Add category</button></div>'+
 table(["Category","Description","Listings","Status","Action"],state.categories.map(function(c){
   var n=LISTINGS.filter(function(l){return l.cat===c.name&&l.status==="Published"}).length;
   return ["<span class='dot' style='display:inline-block;background:"+catColor(c.name)+"'></span> <strong>"+esc(c.name)+"</strong>",esc(c.desc),String(n),
   statusPill(c.active!==false?"Active":"Disabled"),
   '<span style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button class="dl" data-action="edit-category" data-name="'+esc(c.name)+'">Edit</button>'+
   '<button class="dl" data-toggle-category="'+esc(c.name)+'">'+(c.active!==false?"Disable":"Enable")+'</button></span>']}))+'</section>'
 )}
function adminModerate(){
 return workspace("admin","admin-moderate",
 pageHead("Moderation & reports","Review reported listings, posts and students; moderate the community feed.")+
 '<section class="card" style="margin-bottom:20px"><div class="card-head"><h2>Reports &amp; complaints</h2>'+pill(state.reports.filter(function(r){return r.status==="Open"}).length+" open","pill-peach")+'</div>'+
 (state.reports.length?table(["Target","Reported by","Reason","Status","Action"],state.reports.map(function(r){
  return [esc(r.target),esc(r.by),esc(r.reason),statusPill(r.status),
   r.status==="Open"?'<span style="display:flex;gap:10px;justify-content:flex-end"><button class="dl" data-report-resolve="'+r.id+'">Resolve</button><button class="dl" data-report-dismiss="'+r.id+'">Dismiss</button></span>':"—"]}))
 :'<p class="muted small">No reports yet. Reports from students and landlords will appear here.</p>')+'</section>'+
 ((state.contactMessages&&state.contactMessages.length)?'<section class="card" style="margin-top:20px"><div class="card-head"><h2>Contact messages</h2></div>'+
  table(["Date","Name","Email","Subject","Message","Status","Action"],state.contactMessages.slice(0,10).map(function(m){return [esc(sbDate(m.created_at)),esc(m.name),esc(m.email),esc(m.subject),esc(m.message),statusPill(m.status==="resolved"?"Resolved":"Open"),'<span style="display:flex;gap:10px"><button class="dl" data-contact-resolve="'+m.id+'">Resolve</button><button class="dl" data-contact-delete="'+m.id+'" style="color:var(--red)">Delete</button></span>']}))+'</section>':"")+
 '<section class="card"><div class="card-head"><div><h2>Community moderation</h2><p class="muted small">Remove posts that break community guidelines.</p></div><button class="btn btn-outline btn-sm" data-go="community">Open feed</button></div>'+
 state.posts.map(function(p){return '<div class="kv"><span><strong>'+esc(p.author)+'</strong> ('+esc(p.authorRole)+') · '+esc(p.type)+' — '+esc(p.text.slice(0,70))+'…</span><button class="dl" data-delete-post="'+p.id+'" style="color:var(--red)">Remove</button></div>'}).join("")+'</section>'
 )}
function adminFeedback(){
 return workspace("admin","admin-feedback",
 pageHead("Feedback & ratings","Feedback from students and landlords, plus property and property-owner ratings. Both appear as activity happens.")+
 '<section class="card" style="margin-bottom:20px"><div class="card-head"><h2>Feedback ('+state.feedback.length+')</h2></div>'+
 (state.feedback.length?state.feedback.map(function(f){
   return '<div class="subcard" style="margin-bottom:12px"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap"><strong>'+esc(f.from)+' '+pill(f.role)+'</strong><span>'+pill(f.category)+' <strong style="color:var(--orange)">'+("★".repeat(f.stars))+'</strong></span></div>'+
   '<p style="margin-top:8px">'+esc(f.msg)+'</p><p class="muted tiny" style="margin-top:6px">'+esc(f.time)+'</p>'+
   '<button class="dl" data-feedback-remove="'+f.id+'" style="color:var(--red)">Remove</button></div>'}).join("")
  :'<p class="muted small">No feedback yet. When a student or landlord taps “Give feedback”, it will appear here.</p>')+'</section>'+
 '<section class="card"><div class="card-head"><h2>Ratings ('+state.ratings.length+')</h2></div>'+
 (state.ratings.length?table(["Property","Landlord","Rated by","Property ★","Landlord ★","Comment","Action"],state.ratings.map(function(r){var l=listing(r.listingId);
   return [esc(l?l.name:"—"),esc(l?l.landlord:"—"),esc(r.user),String(r.property),String(r.owner),esc(r.comment||"—"),
    '<button class="dl" data-rating-remove="'+r.id+'" style="color:var(--red)">Remove</button>']}))
  :'<p class="muted small">No ratings yet. Students rate properties and landlords from the property page.</p>')+'</section>'
 )}
function payInRange(x){
 if(!state.reportFrom&&!state.reportTo)return true;
 var d=new Date(x.date);if(isNaN(d))return false;
 var k=dhakaDayKey(d);
 if(state.reportFrom&&k<state.reportFrom)return false;
 if(state.reportTo&&k>state.reportTo)return false;
 return true}
function occupancyRows(){
 return state.categories.map(function(c){
  var all=LISTINGS.filter(function(l){return l.cat===c.name&&(l.status==="Published"||l.status==="Rented")});
  var occ=all.filter(function(l){return l.status==="Rented"||acceptedApps().some(function(a){return a.confirmed&&idEq(a.listingId,l.id)})}).length;
  var rev=state.payments.filter(function(x){var l=listing(x.listingId);return l&&l.cat===c.name&&countedPay(x)&&payInRange(x)}).reduce(function(t,x){return t+x.amount},0);
  return {cat:c.name,total:all.length,occ:occ,pct:all.length?Math.round(occ/all.length*100):0,rev:rev}})}
function adminReports(){
 var occ=occupancyRows();
 var totalUnits=occ.reduce(function(t,r){return t+r.total},0),totalOcc=occ.reduce(function(t,r){return t+r.occ},0);
 var occPct=totalUnits?Math.round(totalOcc/totalUnits*100):0;
 return workspace("admin","admin-reports",
 pageHead("Occupancy & revenue reports","Generate occupancy and revenue reports for a date range, then download them as PDF. Visits and earnings are included below.",
 '<button class="btn btn-dark" data-action="report-pdf">Download report PDF ↓</button>')+
 '<section class="card" style="margin-bottom:20px"><div class="card-head"><div><h2>Generate report</h2><p class="muted small">Pick a date range — occupancy is counted from approved rentals, revenue from recorded rent payments.</p></div></div>'+
 '<form data-form="report-range"><div class="grid3"><div class="field"><label class="flabel" for="repfrom">From</label><input id="repfrom" type="date" aria-label="Report from date" value="'+esc(state.reportFrom)+'"></div>'+
 '<div class="field"><label class="flabel" for="repto">To</label><input id="repto" type="date" aria-label="Report to date" value="'+esc(state.reportTo)+'"></div>'+
 '<div class="field"><label class="flabel">&nbsp;</label><button class="btn btn-dark btn-block" type="submit">Generate report</button></div></div></form>'+
 (state.reportMade?'<p class="muted small" style="margin-top:6px">Report generated'+(state.reportFrom||state.reportTo?' for '+(state.reportFrom||"…")+' → '+(state.reportTo||"…"):' for all recorded activity')+'. Use “Download report PDF” to save it.</p>':"")+
 '<div class="stats stats3" style="margin-top:18px">'+statCard("Occupancy",occPct+"%",totalOcc+" of "+totalUnits+" properties occupied")+
 statCard("Revenue (confirmed simulated, in range)",taka(state.payments.filter(function(x){return countedPay(x)&&payInRange(x)}).reduce(function(t,x){return t+x.amount},0)),state.payments.length+" payment"+(state.payments.length===1?"":"s")+" recorded")+
 statCard("Approved rentals",String(acceptedApps().length),"student–landlord agreements")+'</div>'+
 '<h3 style="margin:8px 0 10px">Occupancy &amp; revenue by category</h3>'+
 table(["Category","Properties","Occupied","Occupancy","Revenue (simulated)"],occ.map(function(r){
  return ["<span class='dot' style='display:inline-block;background:"+catColor(r.cat)+"'></span> <strong>"+esc(r.cat)+"</strong>",String(r.total),String(r.occ),
   '<span style="display:inline-block;min-width:110px"><span class="hbar" style="margin:0 0 4px"><i style="width:'+r.pct+'%;background:'+catColor(r.cat)+'"></i></span>'+r.pct+'%</span>',taka(r.rev)]}))+
 '<h3 style="margin:22px 0 10px">Listings &amp; occupancy by area</h3>'+
 table(["Area","Listings","Avg. rent","Occupied"],AREAS.map(function(a){var st=areaStats(a);
  return [esc(a.name),String(st.count),taka(st.avg),String(acceptedApps().filter(function(x){return listingArea(x)===a.name}).length)]}))+'</section>'+
 '<div class="stats">'+statCard("Page views (this session)",String(state.visits),"session only")+
 statCard("Listings",String(published().length),"published rentals")+
 statCard("Confirmed rent recorded (simulated)",taka(earnings()),"confirmed payments only")+
 statCard("Pending approvals",String(pendingApprovals()),"landlords, students & listings")+'</div>'+
 '<div class="cols"><section class="card"><div class="card-head"><div><h2>Page views (this session)</h2><p class="muted small">Session only — earlier days are not tracked.</p></div></div>'+visitsChart()+'</section>'+
 '<section class="card"><div class="card-head"><div><h2>Platform activity</h2><p class="muted small">Recorded in this session.</p></div></div>'+
 '<div class="kv"><span class="muted">Applications</span><strong>'+state.applications.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Rent payments</span><strong>'+state.payments.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Maintenance requests</span><strong>'+state.maint.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Inbox conversations</span><strong>'+state.convs.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Feedback</span><strong>'+state.feedback.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Ratings</span><strong>'+state.ratings.length+'</strong></div>'+
 '<div class="kv"><span class="muted">Open reports</span><strong>'+state.reports.filter(function(r){return r.status==="Open"}).length+'</strong></div></section></div>'
 )}



/* ================= MODALS & EVENTS ================= */
var modalReturnFocus=null;
function openModal(html,wide){modalReturnFocus=document.activeElement;
 document.getElementById("modal-root").innerHTML='<div class="overlay" data-action="close-modal"><div class="modal'+(wide?" wide":"")+'" role="dialog" aria-modal="true" aria-labelledby="modal-title">'+html+'</div></div>';
 var h=document.querySelector("#modal-root .modal h2");if(h)h.id="modal-title";
 var first=document.querySelector("#modal-root .modal input,#modal-root .modal textarea,#modal-root .modal select,#modal-root .modal button:not([data-action='close-modal'])");
 if(first)setTimeout(function(){first.focus({preventScroll:true})},30)}
function closeModal(){var r=document.getElementById("modal-root");if(r)r.innerHTML="";
 if(modalReturnFocus&&document.contains(modalReturnFocus))modalReturnFocus.focus({preventScroll:true});modalReturnFocus=null}
function modalHead(title,sub){return '<div style="display:flex;justify-content:space-between;gap:16px;align-items:flex-start"><div><h2 style="font-size:21px">'+title+'</h2>'+(sub?'<p class="muted small" style="margin-top:4px">'+sub+'</p>':"")+'</div><button class="btn btn-outline btn-sm" data-action="close-modal" aria-label="Close">✕</button></div>'}
function applyModal(){
 var l=listing(state.detailId);
 var acc=state.currentEmail?state.accounts[state.currentEmail]:null;
 openModal(modalHead("Apply for rent",esc(l.name)+" \u00b7 "+taka(l.price)+"/month \u00b7 Landlord: "+esc(l.landlord))+
 '<form data-form="apply" style="margin-top:18px" novalidate><div class="grid3">'+
 '<div class="field"><label class="flabel" for="asid">UIU student ID *</label><input id="asid" type="text" placeholder="e.g. 011 242 0545" value="'+esc(acc&&acc.sid?acc.sid:(typeof sbProfile!=="undefined"&&sbProfile&&sbProfile.student_id?sbProfile.student_id:""))+'" required></div>'+
 '<div class="field"><label class="flabel" for="adept">Department *</label><select id="adept"><option value="">Select department</option><option>CSE</option><option>EEE</option><option>BBA</option><option>Economics</option><option>English</option><option>Other</option></select></div>'+
 '<div class="field"><label class="flabel" for="aphone">Phone *</label><input id="aphone" type="tel" placeholder="e.g. +880 17XX-XXXXXX" value="'+esc(acc&&acc.phone?acc.phone:state.profile.phone||"")+'" required></div></div>'+
 '<div class="field"><label class="flabel" for="amove">Preferred move-in date (day/month/year) *</label><input id="amove" type="date" required><p class="muted tiny" style="margin-top:6px">Pick the date you want to move in — shown as day/month/year.</p></div>'+
 '<div class="field"><label class="flabel" for="amsg">Message to the landlord</label><textarea id="amsg" placeholder="Introduce yourself \u2014 department, semester, anything the landlord should know."></textarea></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Send application \u2192</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">The landlord can accept or reject your request. A private inbox chat opens between you and '+esc(l.landlord)+'.</p></form>')}
function rejectModal(appId){
 var a=state.applications.find(function(x){return idEq(x.id,appId)});
 openModal(modalHead("Reject this request?",esc(a.student)+" (Student) → "+esc(listingTitle(a)))+
 '<form data-form="reject-app" data-id="'+appId+'" style="margin-top:16px">'+
 '<div class="field"><label class="flabel" for="rreason2">Reason (optional, shown to the student)</label><textarea id="rreason2" placeholder="e.g. Sorry, the room was just taken."></textarea></div>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-danger" type="submit">Reject request</button>'+
 '<button class="btn btn-outline" type="button" data-action="close-modal">Cancel</button></div></form>')}
function feedbackModal(){
 state.stars.feedback=state.stars.feedback||0;
 openModal(modalHead("★ Give feedback","Tell the UIU Rent admin team how we can improve.")+
 '<form data-form="feedback" style="margin-top:16px">'+
 '<div class="field"><label class="flabel" for="fbcat">Category</label><select id="fbcat"><option>General</option><option>Listings</option><option>Applying for rent</option><option>Inbox / messages</option><option>Safety</option><option>Bug report</option></select></div>'+
 starRow("feedback","Your rating")+
 '<div class="field" style="margin-top:10px"><label class="flabel" for="fbmsg">Your feedback</label><textarea id="fbmsg" placeholder="What worked? What should we fix?" required></textarea></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Send feedback →</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">Sending as '+esc(me().name)+' ('+me().role+'). Admin can see feedback in their dashboard.</p></form>')}
function paymentModal(appId){
 var a=state.applications.find(function(x){return idEq(x.id,appId)});if(!a)return;var l=listingFallback(a);
 openModal(modalHead("Pay rent",esc(l.name)+" · Landlord: "+esc(l.landlord))+
 '<form data-form="pay" data-id="'+appId+'" style="margin-top:16px">'+
 '<div class="grid2"><div class="field"><label class="flabel" for="paymonth2">Rent month</label><select id="paymonth2">'+
 monthOptions().map(function(m){var done=paidFor(appId,m);return '<option value="'+m+'"'+(done?" disabled":"")+'>'+m+(done?" — already paid":"")+'</option>'}).join("")+'</select></div>'+
 '<div class="field"><label class="flabel" for="paymethod">Payment method</label><select id="paymethod"><option>bKash</option><option>Nagad</option><option>Bank transfer</option><option>Cash</option></select></div></div>'+
 '<div class="row"><span class="muted">Agreed monthly rent (simulated)</span><span>'+taka(agreedRentOf(a))+'</span></div>'+
 '<div class="row"><span class="muted">Service fee</span><span>'+taka(0)+'</span></div>'+
 '<div class="row" style="border:0;font-weight:850"><span>Total due (simulated)</span><span>'+agreedRentOf(a).toLocaleString("en-US")+' BDT</span></div>'+
 '<div class="field" style="margin-top:14px"><label class="flabel" for="payref">Transaction reference (optional)</label><input id="payref" type="text" placeholder="e.g. 9HX7K2LM4P — leave blank to auto-generate"></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Confirm payment</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">Simulated payment for this frontend project — no real money is transferred and no card details are collected. A receipt is generated after payment.</p></form>')}
function compareModal(){
 var list=state.compare.map(listing).filter(Boolean);
 function row(label,fn){return "<tr><td data-label=''><strong>"+label+"</strong></td>"+list.map(function(l){return '<td data-label="'+esc(l.name)+'">'+fn(l)+"</td>"}).join("")+"</tr>"}
 openModal(modalHead("Compare properties","Side by side — rent, landlord, facilities, distance, availability and rating.")+
 '<div style="margin-top:16px"><table><thead><tr><th></th>'+list.map(function(l){return "<th>"+esc(l.name)+"</th>"}).join("")+"</tr></thead><tbody>"+
 row("Photo",function(l){return '<img src="'+esc(l.img)+'" alt="" loading="lazy" decoding="async" style="height:90px;width:100%;object-fit:cover;border-radius:10px">'})+
 row("Rent",function(l){return "<strong>"+taka(l.price)+"</strong>/mo"})+
 row("Deposit",function(l){return taka(l.deposit)})+
 row("Type",function(l){return esc(l.cat)})+
 row("Area",function(l){return esc(l.area)})+
 row("Distance",function(l){return l.dist.toFixed(1)+" km"})+
 row("Facilities",function(l){return esc(l.fac.join(", "))})+
 row("Available",function(l){return esc(l.opens)})+
 row("Rating",function(l){return ratingText(l)})+
 row("Landlord",function(l){return esc(l.landlord)+(l.verified?" ✓ verified":"")})+
 '</tbody></table></div><div style="display:flex;gap:10px;margin-top:18px;flex-wrap:wrap">'+
 list.map(function(l){return '<button class="btn btn-dark btn-sm" data-detail="'+l.id+'">View '+esc(l.name)+'</button>'}).join("")+'</div>',true)}
function reportModal(target){
 if(!requireRoles(["student","landlord","admin"],"report content","a Student or Landlord"))return;
 openModal(modalHead("Report",esc(target))+
 '<form data-form="report" data-target="'+esc(target)+'" style="margin-top:16px">'+
 '<div class="field"><label class="flabel" for="rreason">Reason</label><select id="rreason"><option>Fake listing / scam</option><option>Photos do not match</option><option>Harassment</option><option>Spam</option><option>Other</option></select></div>'+
 '<div class="field"><label class="flabel" for="rdetail">Details</label><textarea id="rdetail" placeholder="What happened?"></textarea></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Submit report</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">Admins review every report in the moderation queue.</p></form>')}
function offerModal(wantedId){
 var w=state.wanted.find(function(x){return idEq(x.id,wantedId)});
 openModal(modalHead("Send an offer","To "+esc(w.author)+" (Student) · "+esc(w.title)+" · Budget "+esc(w.budget))+
 '<form data-form="offer" data-wanted="'+wantedId+'" style="margin-top:16px">'+
 '<div class="field"><label class="flabel" for="olisting">Your approved property</label><select id="olisting">'+myListings().filter(function(l){return l.status==="Published"}).map(function(l){return "<option>"+esc(l.name)+"</option>"}).join("")+'</select></div>'+
 '<div class="field"><label class="flabel" for="orent">Offered rent (BDT/month)</label><input id="orent" type="number" min="0" required placeholder="6000"></div>'+
 '<div class="field"><label class="flabel" for="onote">Note</label><textarea id="onote" placeholder="Why is your place a good match?"></textarea></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Send offer →</button>'+
 '<p class="muted tiny" style="margin-top:12px;text-align:center">A private inbox chat opens — only you and '+esc(w.author)+' can see it.</p></form>')}
function editPostModal(id){
 var p=state.posts.find(function(x){return idEq(x.id,id)});
 openModal(modalHead("Edit post",esc(p.type))+
 '<form data-form="edit-post" data-postid="'+id+'" style="margin-top:16px"><div class="field"><label class="flabel" for="eptext">Post text</label><textarea id="eptext" required>'+esc(p.text)+'</textarea></div>'+
 '<button class="btn btn-dark btn-block" type="submit">Save changes</button></form>')}
function areaModal(name){
 var a=AREAS.find(function(x){return x.name===name});if(!a)return;
 var st=areaStats(a);
 openModal(modalHead(esc(a.name),esc(a.note))+
 '<div style="margin-top:14px"><div class="row"><span class="muted">Published listings</span><strong>'+st.count+'</strong></div>'+
 '<div class="row" style="border:0"><span class="muted">Average rent</span><strong>'+taka(st.avg)+'</strong></div></div>'+
 '<button class="btn btn-dark btn-block" data-action="explore-area" data-name="'+esc(a.name)+'" style="margin-top:16px">Explore '+esc(a.name)+'</button>')}
function categoryModal(name){
 var c=state.categories.find(function(x){return x.name===name});
 openModal(modalHead(c?"Edit category":"Add category","Room types shown in the marketplace.")+
 '<form data-form="category" style="margin-top:18px"><input type="hidden" id="cat-orig" value="'+esc(name||"")+'">'+
 '<div class="field"><label class="flabel" for="cat-name">Category name</label><input id="cat-name" type="text" value="'+esc(c?c.name:"")+'" placeholder="e.g. Studio" required></div>'+
 '<div class="field"><label class="flabel" for="cat-desc">Description</label><input id="cat-desc" type="text" value="'+esc(c?c.desc:"")+'" placeholder="What this room type means"></div>'+
 '<button class="btn btn-dark btn-block" type="submit">'+(c?"Save category":"Add category")+'</button></form>')}
function appDetailsModal(appId){
 var a=state.applications.find(function(x){return idEq(x.id,appId)});if(!a)return;
 var l=listing(a.listingId);
 openModal(modalHead("Application Details",esc(l.name)+" · "+esc(addressOf(l)))+
 '<div style="margin-top:16px"><img src="'+esc(l.img)+'" alt="'+esc(l.alt)+'" style="height:190px;width:100%;object-fit:cover;border-radius:14px;margin-bottom:16px">'+
 '<div class="row"><span class="muted">Student</span><strong>'+esc(a.student)+'</strong></div>'+
 '<div class="row"><span class="muted">Landlord</span><strong>'+esc(l.landlord)+'</strong></div>'+
 '<div class="row"><span class="muted">Monthly rent</span><strong>'+taka(l.price)+'</strong></div>'+
 '<div class="row"><span class="muted">Submitted</span><strong>'+esc(a.submitted)+'</strong></div>'+
 '<div class="row"><span class="muted">Preferred move-in</span><strong>'+esc(a.moveIn)+'</strong></div>'+
 '<div class="row"><span class="muted">Status</span>'+statusPill(a.status)+'</div>'+
 (a.msg?'<p class="subcard" style="margin-top:14px">“'+esc(a.msg)+'”</p>':"")+
 (a.reason?'<p class="muted small" style="margin-top:12px">Owner reason: '+esc(a.reason)+'</p>':"")+
 '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-dark btn-sm" data-detail="'+l.id+'">View Property</button><button class="btn btn-outline btn-sm" data-go="messages">Message Owner</button></div></div>')}
function deletePropertyModal(id){
 var l=listing(id);if(!l)return;
 openModal(modalHead("Delete this property?","This will remove "+esc(l.name)+" from Explore Rentals and the Map.")+
 '<p class="muted" style="margin:16px 0">Are you sure you want to delete <strong>'+esc(l.name)+'</strong>? Existing application records will remain in the dashboard history.</p>'+
 '<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-danger" data-confirm-delete="'+l.id+'">Yes, Delete Property</button><button class="btn btn-outline" data-action="close-modal">Cancel</button></div>')}
function propertyPreviewModal(){
 function v(id){var el=document.getElementById(id);return el?el.value.trim():""}
 var name=v("pname")||"Untitled Property",area=v("parea"),cat=v("pcat"),rent=parseInt(v("prent"),10)||0;
 var fac=v("pfac").split(",").map(function(x){return x.trim()}).filter(Boolean);
 openModal(modalHead("Property Preview","This is how students will see your listing.")+
 '<div style="margin-top:16px"><img src="'+esc(state.propImg||IMGS.single)+'" alt="Preview of '+esc(name)+'" style="height:220px;width:100%;object-fit:cover;border-radius:14px">'+
 '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">'+pill(cat)+pill(v("pavailability")||"Available","pill-lime")+pill((v("pdist")||"—")+" km from UIU")+'</div>'+
 '<h2 style="font-size:24px;margin:12px 0 6px">'+esc(name)+'</h2><p class="muted loc-line">'+icon("pin",15)+' '+esc(v("plocation")||area)+'</p>'+
 '<div class="meta-row"><span>'+icon("bed",16)+' '+(v("pbeds")||1)+' bedrooms</span><span>'+icon("bath",16)+' '+(v("pbaths")||1)+' bathrooms</span><span>'+icon("phone",15)+' '+esc(v("pcontact")||"Contact not added")+'</span></div>'+
 '<p class="muted" style="margin-top:14px">'+esc(v("pdesc")||"No description added yet.")+'</p>'+
 '<div class="chips">'+(fac.length?fac.map(function(f){return '<span class="chip">✓ '+esc(f)+'</span>'}).join(""):'<span class="chip">No facilities added</span>')+'</div>'+
 '<p class="price" style="margin-top:18px">'+taka(rent)+' <span>/ month</span></p>'+
 '<button class="btn btn-dark btn-block" data-action="close-modal" style="margin-top:16px">Back to Form</button></div>')}
function ensureConv(userName,ownerName,context,listingId){
 var c=state.convs.find(function(x){return x.userName===userName&&x.ownerName===ownerName&&x.context===context});
 if(!c){c={id:++state.seq,userName:userName,ownerName:ownerName,context:context,listingId:listingId||0,
  msgs:[],unread:{student:0,landlord:0}};state.convs.unshift(c)}
 return c}
function pushMsg(conv,role,text){
 conv.msgs.push({who:role==="student"?conv.userName:conv.ownerName,role:role,time:"Just now",text:text});
 var other=role==="student"?"landlord":"student";
 conv.unread[other]=(conv.unread[other]||0)+1}
var VIEWS={home:homeView,explore:exploreView,detail:detailView,map:mapView,about:aboutView,contact:contactView,community:communityView,roommates:roommatesView,
 wanted:wantedView,messages:messagesView,notifications:notificationsView,profile:profileView,support:contactView,
 login:loginView,"owner-login":ownerLoginView,register:registerView,forgot:forgotView,reset:resetView,privacy:privacyView,terms:termsView,student:studentDash,"student-apps":studentApps,"student-rental":studentRental,
 "student-saved":studentSaved,"student-post":studentPostRental,landlord:landlordDash,"landlord-verify":landlordVerify,"landlord-props":landlordProps,"landlord-add":landlordProps,"landlord-requests":landlordRequests,
 "landlord-tenants":landlordTenants,"landlord-area":landlordArea,admin:adminDash,"admin-verify":adminVerify,
 "admin-moderate":adminModerate,"admin-feedback":adminFeedback,"admin-reports":adminReports};
var VIEW_TITLES={home:"UIU Rent — Find Your Home Near UIU",explore:"Explore Rentals — UIU Rent",detail:"Rental details — UIU Rent",map:"Map — UIU Rent",community:"Community — UIU Rent",roommates:"Roommates — UIU Rent",wanted:"Wanted — UIU Rent",messages:"Inbox — UIU Rent",notifications:"Notifications — UIU Rent",profile:"Profile — UIU Rent",login:"Login — UIU Rent","owner-login":"Owner Login — UIU Rent",register:"Register — UIU Rent",forgot:"Forgot Password — UIU Rent",reset:"Set New Password — UIU Rent",contact:"Contact — UIU Rent",about:"About — UIU Rent",privacy:"Privacy — UIU Rent",terms:"Terms — UIU Rent"};
var noSnapNextRender=false,clearSnapIds={};
function clearSnap(ids){(ids||[]).forEach(function(id){clearSnapIds[id]=true;
 var el=document.getElementById(id);if(el)el.value=""})}
function render(){
 var snap={},activeId="",selStart=null;
 if(noSnapNextRender){noSnapNextRender=false}else
 try{var ae=document.activeElement;
  document.querySelectorAll("#app input[id],#app textarea[id],#app select[id]").forEach(function(el){
   if(el.type!=="password"&&el.type!=="file"&&!clearSnapIds[el.id])snap[el.id]=el.value});
  clearSnapIds={};
  if(ae&&ae.id&&document.getElementById("app").contains(ae)){activeId=ae.id;
   try{selStart=ae.selectionStart}catch(err){}}
 }catch(err){}
 saveState();
 document.title=VIEW_TITLES[state.view]||"UIU Rent";
 document.body.classList.toggle("has-compare",!!(state.compare&&state.compare.length));
 if(state.loadingView){document.getElementById("app").innerHTML=shell(state.loadingView,
  '<div class="card empty" role="status" aria-live="polite"><p class="loading-note" style="justify-content:center"><span class="spinner" aria-hidden="true"></span> Loading '+(state.loadingView==="map"?"rentals on the map":state.loadingView==="detail"?"property details":"rentals near UIU")+'…</p><div style="display:grid;gap:14px;margin-top:26px"><div style="height:18px;border-radius:999px;background:var(--sage)"></div><div style="height:18px;border-radius:999px;background:var(--sage);width:72%;margin:0 auto"></div><div style="height:150px;border-radius:16px;background:var(--sage)"></div></div></div>');return}
 var html=(VIEWS[state.view]||homeView)();
 if(backendConfigured()&&(state.sbError||state.sbLoading)){
  var banner=state.sbLoading&&!state.sbError
   ?'<div class="card" role="status" style="margin:16px auto;max-width:1180px"><span class="spinner" aria-hidden="true"></span> Loading rentals…</div>'
   :'<div class="card" role="alert" style="margin:16px auto;max-width:1180px"><strong>Backend problem.</strong> '+esc(state.sbError)+' <button class="btn btn-dark btn-sm" data-action="sb-retry" style="margin-left:10px">Retry</button></div>';
  html=html.replace("</header>",'</header>'+banner);
 }
 document.getElementById("app").innerHTML=html;
 try{Object.keys(snap).forEach(function(id){var el=document.getElementById(id);
   if(el&&el.value!==snap[id]&&snap[id]!=="")el.value=snap[id]});
  if(activeId){var fel=document.getElementById(activeId);
   if(fel&&document.activeElement!==fel){fel.focus({preventScroll:true});
    if(selStart!=null&&fel.setSelectionRange)try{fel.setSelectionRange(selStart,selStart)}catch(err){}}}
 }catch(err){}
 if(typeof afterRender==="function")afterRender()}
function shareText(text){
 if(navigator.clipboard&&navigator.clipboard.writeText){
  navigator.clipboard.writeText(text).then(function(){toast("Copied — paste it anywhere to share.")},function(){toast(text)});
 }else toast(text)}
document.addEventListener("click",function(e){
 if(sbUnavailable()){var bt=e.target.closest&&e.target.closest("[data-action],[data-save],[data-compare],[data-like],[data-room-request],[data-app-accept],[data-app-reject],[data-rental-accept],[data-rental-reject],[data-roommate-approve],[data-roommate-reject],[data-login-choice],[data-upload],[data-star],[data-slot],[data-alert],[data-privacy],[data-notif],[data-conv],[data-offer-accept],[data-offer-reject],[data-wanted-toggle],[data-wanted-close],[data-wanted-delete],[data-delete-post],[data-edit-post],[data-cancel-app],[data-maint-status],[data-listing-status],[data-confirm-delete],[data-approve-landlord],[data-reject-landlord],[data-approve-tenant],[data-reject-tenant],[data-report-resolve],[data-report-dismiss],[data-feedback-remove],[data-rating-remove],[data-roommate-delete],[data-send-offer],[data-toggle-category],[data-draft-remove],[data-draft-verify-remove],[data-pay-confirm],[data-pay-reject]");
  if(bt&&!(bt.dataset.action==="sb-retry"||bt.dataset.action==="close-modal"||bt.dataset.action==="toggle-menu"||bt.dataset.action==="toggle-account-menu"||bt.dataset.action==="close-account-menu"||bt.dataset.action==="password-toggle")){sbBlockDemo(e);return}}
 var t=e.target.closest("[data-go],[data-auth-role],[data-detail],[data-pin],[data-action],[data-star],[data-area],[data-upload],[data-login-choice],[data-reg-role],[data-save],[data-compare],[data-share],[data-share-post],[data-cat-chip],[data-photo],[data-slot],[data-band],[data-postfilter],[data-like],[data-comment-toggle],[data-clear-filter],[data-edit-post],[data-delete-post],[data-room-request],[data-room-accept],[data-room-decline],[data-roommate-delete],[data-roommate-approve],[data-roommate-reject],[data-wanted-toggle],[data-wanted-close],[data-wanted-delete],[data-send-offer],[data-offer-accept],[data-offer-reject],[data-conv],[data-notif],[data-privacy],[data-alert],[data-cancel-app],[data-app-accept],[data-app-reject],[data-app-review],[data-edit-listing],[data-delete-listing],[data-listing-status],[data-maint-status],[data-report-resolve],[data-report-dismiss],[data-feedback-remove],[data-rating-remove],[data-approve-landlord],[data-reject-landlord],[data-approve-tenant],[data-reject-tenant],[data-toggle-category],[data-password-toggle],[data-app-details],[data-confirm-delete],[data-verify-filter],[data-rental-accept],[data-rental-reject],[data-rental-photo],[data-rental-verify-photo],[data-draft-remove],[data-draft-verify-remove]");
 if(!t)return;
 var d=t.dataset;
 if(d.loginChoice){
  if(d.loginChoice==="admin"){enterAs("admin","admin");toast("Welcome, Owner.");return}
  var lem=document.getElementById("lemail");if(lem)state.loginEmail=lem.value;
  state.loginChoice=d.loginChoice;state.authMsg="";state.authMsgKind="";render();
  var em=document.getElementById("lemail");if(em)em.focus();
  return}
 if(d.go){state.accountMenuOpen=false;closeModal();closeFilterDrawer(true,true);
  if(d.go==="forgot"){var fe=document.getElementById("lemail");if(fe&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fe.value.trim()))state.forgotEmail=fe.value.trim()}
  if(d.go==="owner-login")state.loginChoice="owner";if(d.go==="login"&&state.loginChoice==="owner")state.loginChoice="student";
  if(d.authRole){state.loginChoice=d.authRole;if(d.authRole!=="owner")state.regRole=d.authRole;if(d.authRole==="owner")d.go="owner-login"}
  if(d.go==="register"&&!d.authRole&&state.view!=="login")state.regRole="student";
  if(d.go==="register"&&state.view==="login"&&(state.loginChoice==="student"||state.loginChoice==="landlord"))state.regRole=state.loginChoice;
  go(d.go);
  if(d.scroll)setTimeout(function(){var el=document.getElementById(d.scroll);if(el&&el.scrollIntoView)el.scrollIntoView({behavior:"smooth",block:"start"})},60);
  return}
 if(d.clearFilter){
  noSnapNextRender=true;if(d.clearFilter==="sort")state.sort="newest";else state.filters[d.clearFilter]="";
  render();return}
 if(d.regRole){
  ["rname","remail","rphone","rsid","rown"].forEach(function(id){var el=document.getElementById(id);if(el){state.regDraft=state.regDraft||{};state.regDraft[id]=el.value}});
  state.regRole=d.regRole;state.authMsg="";state.authMsgKind="";render();return}
 if(d.detail){closeModal();closeFilterDrawer(true,true);state.detailId=d.detail;state.detailImg=0;state.slot="";state.stars.property=0;state.stars.owner=0;
  state.recent=[state.detailId].concat(state.recent.filter(function(id){return id!==state.detailId})).slice(0,6);
  go("detail");return}
 if(d.pin){state.mapSel=d.pin;render();return}
 if(d.band){state.mapBand=d.band;render();return}
 if(d.photo!==undefined&&d.photo!==""){state.detailImg=d.photo;render();return}
 if(d.slot){state.slot=d.slot;render();return}
 if(d.catChip){if(state.view==="home"){state.filters.cat=d.catChip;go("explore")}else{state.filters.cat=state.filters.cat===d.catChip?"":d.catChip;render()}return}
 if(d.postfilter){state.postFilter=d.postfilter;render();return}
 if(d.save){if(!requireRoles(["student"],"save properties","a Student"))return;
  var sid=d.save,i=state.saved.indexOf(sid);
  if(i>-1){state.saved.splice(i,1);toast("Removed from saved properties.")}else{state.saved.push(sid);toast("Saved — find it under Saved & alerts.")}
  render();return}
 if(d.compare){var cid=d.compare,ci=state.compare.indexOf(cid);
  if(ci>-1)state.compare.splice(ci,1);
  else if(state.compare.length>=3){toast("You can compare up to 3 properties.");return}
  else state.compare.push(cid);
  render();return}
 if(d.share){var l=listing(d.share);shareText("UIU Rent: "+l.name+" — "+taka(l.price)+"/month, "+l.area+", "+l.dist.toFixed(1)+" km from UIU. "+location.origin+location.pathname+"#/property/"+l.id);return}
 if(d.sharePost){var p=state.posts.find(function(x){return idEq(x.id,d.sharePost)});shareText("UIU Rent community ("+p.author+"): "+p.text);return}
 if(d.like){if(!requireRoles(["student","landlord"],"like posts","a Student or Landlord"))return;
  var lp=state.posts.find(function(x){return idEq(x.id,d.like)});lp.liked=!lp.liked;lp.likes+=lp.liked?1:-1;render();return}
 if(d.commentToggle){
  if(!requireRoles(["student","landlord"],"comment","a Student or Landlord"))return;
  state.commentOpen=state.commentOpen===d.commentToggle?0:d.commentToggle;render();return}
 if(d.editPost){editPostModal(d.editPost);return}
 if(d.deletePost){state.posts=state.posts.filter(function(x){return !idEq(x.id,d.deletePost)});render();toast("Post removed.");return}
 if(d.roommateApprove||d.roommateReject){
  if(state.role!=="admin"){toast("Only the site owner can approve roommate posts.");return}
  var rmPost=state.roommates.find(function(x){return idEq(x.id,d.roommateApprove||d.roommateReject)});
  if(!rmPost)return;
  if(d.roommateReject){rejectRoommateModal(rmPost.id);return}
  rmPost.status="Approved";rmPost.reason="";
  notify("student","🧑‍🤝‍🧑","Roommate post approved","Your roommate post was approved by the owner and is now visible to other students.","roommates",rmPost.name);
  state.activity.unshift("Admin approved roommate post: "+rmPost.name);
  render();toast(rmPost.name+"'s roommate post approved — now visible to students.");return}
 if(d.roomRequest){if(!requireRoles(["student"],"send roommate requests","a Student"))return;
  var rmTarget=state.roommates.find(function(x){return idEq(x.id,d.roomRequest)});
  if(!rmTarget||roommateStatus(rmTarget)!=="Approved"){toast("This roommate post is not approved yet.");return}
  state.roomReq[PEOPLE.student.name+":"+d.roomRequest]="sent";notify("student","🧑‍🤝‍🧑","Roommate","Your roommate request was sent.","roommates",PEOPLE.student.name);render();toast("Roommate request sent.");return}
 if(d.wantedToggle){var w=state.wanted.find(function(x){return idEq(x.id,d.wantedToggle)});if(!w||!minePost(w)){toast("You can only manage your own wanted post.");return}w.status=w.status==="Open"?"Paused":"Open";render();toast("Wanted post "+w.status.toLowerCase()+".");return}
 if(d.wantedClose){var wc=state.wanted.find(function(x){return idEq(x.id,d.wantedClose)});if(!wc||!minePost(wc)){toast("You can only manage your own wanted post.");return}wc.status="Closed";render();toast("Wanted post closed.");return}
 if(d.wantedDelete){var wd=state.wanted.find(function(x){return idEq(x.id,d.wantedDelete)});if(!wd||!minePost(wd)){toast("You can only manage your own wanted post.");return}state.wanted=state.wanted.filter(function(x){return !idEq(x.id,d.wantedDelete)});render();toast("Wanted post deleted.");return}
 if(d.roommateDelete){state.roommates=state.roommates.filter(function(x){return !idEq(x.id,d.roommateDelete)});state.roommateImg="";render();toast("Roommate post deleted.");return}
 if(d.sendOffer){if(!requireRoles(["landlord"],"send offers to students","a Landlord"))return;
  if(!myListings().length){toast("Add a property first, then you can send offers.");return}
  if(!myListings().some(function(l){return l.status==="Published"})){toast("Your listing is pending owner approval — you can send offers after the owner approves it.");return}
  offerModal(d.sendOffer);return}
 if(d.offerAccept||d.offerReject){if(!requireRoles(["student"],"accept or reject offers","a Student"))return;var o=state.offers.find(function(x){return idEq(x.id,(d.offerAccept||d.offerReject))});
  o.status=d.offerAccept?"Approved":"Rejected";
  notify("landlord","🏠","Offer",PEOPLE.student.name+" "+o.status.toLowerCase()+" your offer for "+o.listing+".","messages",o.from);
  render();toast("Offer "+o.status.toLowerCase()+" — the landlord has been notified.");return}
 if(d.conv){state.convSel=d.conv;var c=state.convs.find(function(x){return idEq(x.id,state.convSel)});if(c)c.unread[state.role]=0;render();return}
 if(d.notif){var n=state.notifs.find(function(x){return idEq(x.id,d.notif)});if(n){n.read=true;go(n.go||"notifications")}return}
 if(d.privacy){state.profile[d.privacy]=!state.profile[d.privacy];render();toast("Privacy setting updated.");return}
 if(d.alert){var aid=d.alert,ai=state.alerts.indexOf(aid);
  if(ai>-1)state.alerts.splice(ai,1);else state.alerts.push(aid);render();toast(ai>-1?"Price alert off.":"Price alert on — we will notify you if rent drops.");return}
 if(d.cancelApp){var ca0=state.applications.find(function(a){return idEq(a.id,d.cancelApp)});if(!ca0)return;
  openModal(modalHead("Cancel this application?","Your application for "+esc(listingTitle(ca0))+" will be cancelled. You can apply again later.")+
  '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-danger" data-action="confirm-cancel-app" data-id="'+ca0.id+'">Yes, cancel application</button><button class="btn btn-outline" data-action="close-modal">Keep application</button></div>');return}
 if(d.action==="confirm-cancel-app"){var ca1=state.applications.find(function(x){return idEq(x.id,d.id)});if(ca1){if(ca1.confirmed){var _dl=listing(ca1.listingId);if(_dl&&_dl.status==="Rented")_dl.status="Published";notify("landlord","🏠","Rental cancelled","The student cancelled the confirmed rental for "+listingTitle(ca1)+".","landlord-requests")}ca1.status="Cancelled";ca1.confirmed=false}closeModal();render();toast("Application cancelled.");return}
 if(d.appAccept||d.appReview){
  var app=state.applications.find(function(a){return idEq(a.id,(d.appAccept||d.appReview))});
  app.status=d.appAccept?"Approved":"Under Review";
  notify("student","📩","Application","The landlord "+(d.appAccept?"accepted":"is reviewing")+" your request for "+listingTitle(app)+".",d.appAccept?"student-rental":"student-apps",app.student);
  state.activity.unshift("Landlord "+app.status.toLowerCase()+" "+app.student+"'s request for "+listingTitle(app));
  render();toast("Request "+app.status.toLowerCase()+" — "+app.student+" has been notified.");return}
 if(d.appReject){rejectModal(d.appReject);return}
 if(d.editListing){state.editListing=d.editListing;state.propImg="";render();window.scrollTo(0,document.body.scrollHeight);return}
 if(d.deleteListing){deletePropertyModal(d.deleteListing);return}
 if(d.confirmDelete){var dl=listing(d.confirmDelete);dl.status="Expired";dl.availability="Unavailable";closeModal();render();toast("Property deleted successfully: "+dl.name+".");return}
 if(d.appDetails){appDetailsModal(d.appDetails);return}
 if(d.passwordToggle){var pw=document.getElementById(d.passwordToggle);if(pw){pw.type=pw.type==="password"?"text":"password";t.textContent=pw.type==="password"?"Show":"Hide";t.setAttribute("aria-pressed",pw.type==="text"?"true":"false");t.setAttribute("aria-label",pw.type==="text"?"Hide password":"Show password");pw.focus()}return}
 if(d.listingStatus){var parts=d.listingStatus.split(":"),ll=listing(parts[0]);
  if(parts[1]==="Published"||parts[1]==="Rejected"){if(state.role!=="admin"){toast("Only the site owner can approve or reject listings.");return}}
  else if(state.role!=="admin"&&!(state.role==="landlord"&&myListings().some(function(x){return idEq(x.id,ll.id)}))){toast("You can only manage your own listings.");return}
  ll.status=parts[1];
  state.activity.unshift("Listing "+ll.name+" → "+parts[1]);render();toast(ll.name+" is now "+parts[1]+".");return}
 if(d.payConfirm||d.payReject){if(state.role!=="admin"){toast("Only the site owner can confirm payments.");return}
  var pay0=state.payments.find(function(x){return idEq(x.id,d.payConfirm||d.payReject)});if(!pay0)return;
  pay0.status=d.payConfirm?"Paid":"Failed";render();toast(d.payConfirm?"Simulated payment confirmed.":"Simulated payment rejected.");return}
 if(d.maintStatus){var mp=d.maintStatus.split(":"),mm=state.maint.find(function(x){return idEq(x.id,mp[0])});
  mm.status=mp[1];mm.updated="Today";mm.notes.push("Landlord set status: "+mp[1]);
  notify("student","🔧","Maintenance",mm.issue+" is now "+mp[1]+".","student-rental",mm.tenant);render();toast("Maintenance updated: "+mp[1]+".");return}
 if(d.reportResolve||d.reportDismiss){var rp=state.reports.find(function(x){return idEq(x.id,(d.reportResolve||d.reportDismiss))});
  rp.status=d.reportResolve?"Resolved":"Dismissed";state.activity.unshift("Report "+rp.status.toLowerCase()+": "+rp.target);render();toast("Report "+rp.status.toLowerCase()+".");return}
 if(d.feedbackRemove){state.feedback=state.feedback.filter(function(f){return !idEq(f.id,d.feedbackRemove)});render();toast("Feedback removed.");return}
 if(d.ratingRemove){state.ratings=state.ratings.filter(function(r){return !idEq(r.id,d.ratingRemove)});render();toast("Rating removed.");return}
 if(d.approveLandlord||d.rejectLandlord){if(state.role!=="admin"){toast("Only the site owner can approve user accounts.");return}var px=state.pendingLandlords.find(function(x){return idEq(x.id,(d.approveLandlord||d.rejectLandlord))});
  px.status=d.approveLandlord?"Approved":"Rejected";
  state.activity.unshift("Admin "+px.status.toLowerCase()+" landlord account: "+px.name+" ("+px.area+", "+px.dist.toFixed(1)+" km from UIU)");
  render();toast(px.name+" "+px.status.toLowerCase()+" as a landlord.");return}
 if(d.approveTenant||d.rejectTenant){if(state.role!=="admin"){toast("Only the site owner can approve user accounts.");return}var tx=state.pendingTenants.find(function(x){return idEq(x.id,(d.approveTenant||d.rejectTenant))});
  tx.status=d.approveTenant?"Approved":"Rejected";
  state.activity.unshift("Admin "+tx.status.toLowerCase()+" student account: "+tx.name+" (ID "+tx.sid+")");
  render();toast(tx.name+" (ID "+tx.sid+") "+tx.status.toLowerCase()+" as a student.");return}
 if(d.toggleCategory){var tc=state.categories.find(function(x){return x.name===d.toggleCategory});
  tc.active=tc.active===false?true:false;
  if(!tc.active&&state.filters.cat===tc.name)state.filters.cat="";
  render();toast("Category \u201c"+tc.name+"\u201d "+(tc.active?"enabled — it now appears in filters and forms.":"disabled — hidden from filters and forms."));return}
 if(d.verifyFilter){verifyFilter=d.verifyFilter;render();return}
 if(d.rentalAccept){acceptRentalPost(d.rentalAccept);return}
 if(d.rentalReject){if(!requireRoles(["admin"],"verify rental posts","Admin"))return;rejectRentalModal(d.rentalReject);return}
 if(d.rentalPhoto){var rp=d.rentalPhoto.split(":");rentalPhotoModal(rp[0],parseInt(rp[1],10),false);return}
 if(d.rentalVerifyPhoto){rentalPhotoModal(d.rentalVerifyPhoto,0,true);return}
 if(d.draftRemove!==undefined&&d.draftRemove!==""){draftPhotos.splice(d.draftRemove,1);paintDraftPhotos();return}
 if(d.draftVerifyRemove){draftVerify="";paintDraftVerify();return}
 if(d.area){areaModal(d.area);return}
 if(d.star){
  if(d.star.indexOf("feedback:")!==0&&!requireRoles(["student"],"rate properties and landlords","a Student"))return;
  var sp=d.star.split(":");state.stars[sp[0]]=parseInt(sp[1],10);
  if(sp[0]==="feedback"){var keep=document.getElementById("fbmsg"),kv=keep?keep.value:"",kc=document.getElementById("fbcat"),kcv=kc?kc.value:"General";
   feedbackModal();var nm=document.getElementById("fbmsg");if(nm)nm.value=kv;var nc=document.getElementById("fbcat");if(nc)nc.value=kcv;}
  else render();
  return}
 if(d.upload){var inp=document.getElementById("upload-"+d.upload);if(inp)inp.click();return}
 var a=d.action;
 if(a==="close-modal"){if(t.classList.contains("overlay")&&e.target!==t)return;closeModal()}
 else if(a==="toggle-menu"){state.menuOpen=!state.menuOpen;render()}
 else if(a==="toggle-account-menu"){state.accountMenuOpen=!state.accountMenuOpen;state.menuOpen=false;render();
  if(state.accountMenuOpen){var cb=document.querySelector(".acct-close");if(cb)cb.focus()}}
 else if(a==="close-account-menu"){if(t.classList.contains("acct-overlay")&&e.target!==t)return;
  state.accountMenuOpen=false;render();var mb=document.querySelector(".acct-menu-btn");if(mb)mb.focus()}
 else if(a==="open-filters")openFilterDrawer();
 else if(a==="close-filters"){if(t.classList.contains("filter-overlay")&&e.target!==t)return;closeFilterDrawer()}
 else if(a==="preview-property")propertyPreviewModal();
 else if(a==="clear-room-filters"){noSnapNextRender=true;state.roomFilter={area:"",budget:"",type:""};render()}
 else if(a==="clear-map-filters"){noSnapNextRender=true;state.mapQ="";state.mapMin="";state.mapMax="";state.mapBand=5;state.mapSel=0;state.mapCenter=null;render()}
 else if(a==="go-login"){closeModal();state.loginChoice=pendingGateRole||"student";if(state.loginChoice==="owner"){go("owner-login")}else{state.regRole=state.loginChoice;go("login")}}
 else if(a==="demo-student"){var dacc=demoStudentAccount();startSession("student","demo-student",dacc);enterAs("student","student")}
 else if(a==="sign-out"){closeModal();logout()}
 else if(a==="feedback"){
  if(state.role==="admin"){closeModal();go("admin-feedback");return}
  if(!requireRoles(["student","landlord"],"give feedback","a Student or Landlord"))return;
  state.stars.feedback=0;feedbackModal()}
 else if(a==="clear-filters"){noSnapNextRender=true;state.filters={q:"",area:"",cat:"",minRent:"",maxRent:"",maxDist:"",fac:"",avail:"",availability:""};render();
  if(document.getElementById("filter-form")){["fq","fmin","fmax","fcat","favailability","farea","fdist","ffac"].forEach(function(id){var el=document.getElementById(id);if(el)el.value=""});
   var so=document.getElementById("fsort");if(so)so.value="newest";updateDraftCount()}}
 else if(a==="open-compare")compareModal();
 else if(a==="clear-compare"){state.compare=[];render()}
 else if(a==="explore-area"){closeModal();state.filters.area=d.name;go("explore")}
 else if(a==="apply"){
  if(!requireRoles(["student"],"apply for rent","a Student"))return;
  applyModal()}
 else if(a==="message-owner"){
  if(!requireRoles(["student"],"message the landlord","a Student"))return;
  var ml=listing(state.detailId);
  var conv=ensureConv(PEOPLE.student.name,ml.landlord,ml.name+" · Landlord: "+ml.landlord,ml.id);
  if(!conv.msgs.length)pushMsg(conv,"student","Hi "+ml.landlord+", I saw your listing “"+ml.name+"” on UIU Rent. Is it still available?");
  state.convSel=conv.id;conv.unread.student=0;go("messages")}
 else if(a==="book-viewing"){
  if(!requireRoles(["student"],"book a viewing","a Student"))return;
  if(!state.slot){toast("Pick a viewing slot first.");return}
  var vl=listing(state.detailId);
  var vc=ensureConv(PEOPLE.student.name,vl.landlord,vl.name+" · Landlord: "+vl.landlord,vl.id);
  pushMsg(vc,"student","Hi "+vl.landlord+", could I view “"+vl.name+"” on "+state.slot+"?");
  notify("landlord","📅","Viewing",PEOPLE.student.name+" requested a viewing of "+vl.name+" ("+state.slot+").","messages");
  toast("Viewing requested for "+state.slot+" — see your private inbox.")}
 else if(a==="report")reportModal(d.target||"this content");
 else if(a==="block")toast(d.name+" blocked. You will no longer see their messages.");
 else if(a==="zoom-in"){state.mapZoom=Math.min(1.8,+(state.mapZoom+0.2).toFixed(2));render()}
 else if(a==="zoom-out"){state.mapZoom=Math.max(0.7,+(state.mapZoom-0.2).toFixed(2));render()}
 else if(a==="pay")paymentModal(d.id);
 else if(a==="receipt"){var xp=state.payments.find(function(x){return idEq(x.id,d.id)});
  if(xp&&(xp.status==="Failed"||xp.status==="Refunded"))toast("No receipt — this simulated payment is "+xp.status.toLowerCase()+".");
  else if(xp)downloadPdf("Rent receipt - "+xp.property+" - "+xp.month,["UIU Rent - Rent Receipt","Receipt no: "+xp.ref,"Student (tenant): "+xp.tenant,"Landlord: "+xp.landlord,"Property: "+xp.property,"Rent month: "+xp.month,"Amount: BDT "+xp.amount.toLocaleString("en-US"),"Method: "+xp.method,"Recorded on: "+xp.date,"Status: "+(xp.status==="Pending"?"Pending confirmation (simulated — no real money transferred)":"Paid (simulated frontend payment)")]);
  else toast("Pay rent first — your receipt is generated after payment.")}
 else if(a==="maint-history-pdf"){
  var lines=["UIU Rent - Service / Maintenance History","Generated: "+new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),""];
  if(!myMaint().length)lines.push("No maintenance requests recorded.");
  myMaint().forEach(function(m,i){lines.push((i+1)+". "+m.issue+" ["+m.status+"]","   "+m.cat+" - Priority "+(m.priority||"Normal")+" - "+m.property,"   Tenant: "+m.tenant+" - Updated: "+m.updated);
   m.notes.forEach(function(n){lines.push("   - "+n)});lines.push("")});
  downloadPdf("Maintenance history report",lines)}
 else if(a==="agreement-pdf"){var aa=state.applications.find(function(x){return idEq(x.id,d.id)});if(!aa)return;var al=listingFallback(aa);
  downloadPdf("Rental agreement - "+al.name,["UIU Rent rental agreement (simulated payments — no real money moves)","Student (tenant): "+aa.student,"Landlord: "+al.landlord,"Property: "+al.name+", "+al.area,"Move-in: "+aa.moveIn,"Rent: BDT "+agreedRentOf(aa).toLocaleString("en-US")+"/month (agreed rent; payments are simulated — no real money moves)","Deposit: BDT "+al.deposit.toLocaleString("en-US")])}
 else if(a==="report-pdf"){var occ=occupancyRows(),tu=occ.reduce(function(t,r){return t+r.total},0),to2=occ.reduce(function(t,r){return t+r.occ},0);
  var rl3=["UIU Rent - Occupancy and Revenue Report",
   "Range: "+(state.reportFrom||"start")+" to "+(state.reportTo||"today"),
   "Generated: "+new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),"",
   "Occupancy: "+(tu?Math.round(to2/tu*100):0)+"% ("+to2+" of "+tu+" properties occupied)",
   "Revenue (simulated rent collected): BDT "+earnings().toLocaleString("en-US")+" from "+state.payments.length+" payments",
   "Approved rentals: "+acceptedApps().length,"Visits today: "+state.visits,"Pending approvals: "+pendingApprovals(),"",
   "By category:"];
  occ.forEach(function(r){rl3.push("- "+r.cat+": "+r.occ+"/"+r.total+" occupied ("+r.pct+"%), revenue BDT "+r.rev.toLocaleString("en-US"))});
  rl3.push("","By area:");
  AREAS.forEach(function(ar){var st=areaStats(ar);rl3.push("- "+ar.name+": "+st.count+" listings, avg rent BDT "+st.avg.toLocaleString("en-US"))});
  rl3.push("Payments are simulated — no real money was transferred.");downloadPdf("UIU Rent occupancy and revenue report (simulated payments)",rl3)}
 else if(a==="confirm-rental"){var ca=state.applications.find(function(x){return idEq(x.id,d.id)});
  ca.confirmed=true;(function(){var _l=listing(ca.listingId);if(_l)_l.status="Rented"})();
  notify("student","🏠","Agreement","The landlord confirmed your rental of "+listingTitle(ca)+".","student-rental",ca.student);
  render();toast("Rental confirmed — agreement active and property marked occupied.")}
 else if(a==="cancel-edit"){noSnapNextRender=true;state.editListing=0;state.propImg="";render()}
 else if(a==="read-all"){myNotifs().forEach(function(n){n.read=true});render();toast("All notifications marked read.")}
 else if(a==="reset-demo")openModal(modalHead("Reset data?","This clears everything saved in this browser \u2014 accounts, bookmarks, applications and profile edits \u2014 and restores the original listings.")+'<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-danger" data-action="confirm-reset">Yes, reset everything</button><button class="btn btn-outline" data-action="close-modal">Cancel</button></div>')
 else if(a==="confirm-reset")resetDemoData();
 else if(a==="add-category")categoryModal(null);
 else if(a==="edit-category")categoryModal(d.name);
});
function clearFieldErrors(){
 document.querySelectorAll(".field-error").forEach(function(el){el.remove()});
 document.querySelectorAll("[aria-invalid]").forEach(function(el){el.removeAttribute("aria-invalid")})}
function fieldError(id,msg,keep){
 var el=document.getElementById(id);if(!el)return;
 var box0=el.closest(".field")||el.parentNode;
 box0.querySelectorAll(".field-error").forEach(function(x){x.remove()});
 el.setAttribute("aria-invalid","true");
 var box=el.closest(".field")||el.parentNode;
 var err=document.createElement("p");err.className="field-error";err.setAttribute("role","alert");err.textContent=msg;
 box.appendChild(err);if(!keep)el.focus()}
document.addEventListener("submit",function(e){
 if(sbUnavailable()){sbBlockDemo(e);return}
 var f=e.target.closest("[data-form]");if(!f)return;e.preventDefault();var kind=f.dataset.form;
 function val(id){var el=document.getElementById(id);return el?el.value.trim():""}
 function validEmail(x){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)}
 function authError(msg){state.authMsg=msg;state.authMsgKind="error";render();var el=document.getElementById("auth-msg");if(el)el.scrollIntoView({behavior:"smooth",block:"center"});else window.scrollTo(0,0)}
 if(kind==="login"){
  var lemail=val("lemail").toLowerCase();
  var lpassEl=document.getElementById("lpass"),lpass=lpassEl?lpassEl.value:"";
  state.loginEmail=lemail;
  if(!validEmail(lemail)){fieldError("lemail","Enter a valid email address.");return}
  if(!lpass){fieldError("lpass","Enter your password.");return}
  clearFieldErrors();
  if(isOwnerEmail(lemail)){
   if(state.loginChoice==="owner"){state.authMsg="Owner login is only for the site owner. In demo mode, use the demo owner button on the Owner login page.";state.authMsgKind="error";render();window.scrollTo(0,0);return}
   if(state.loginChoice!=="landlord"){fieldError("lemail","This is a Landlord account. Use the Landlord tab.");return}
   if(ownerLoginBusy)return;
   ownerLoginBusy=true;
   verifyOwnerPassword(lpass).then(function(ok){
    ownerLoginBusy=false;
    if(ok){startSession("landlord","demo-owner",demoOwnerAccount());enterAs("landlord","landlord");
     toast("Welcome back.")}
    else fieldError("lpass","Incorrect email or password.")},
   function(){ownerLoginBusy=false;
    fieldError("lpass","Landlord login needs a secure (HTTPS) connection.")});
   return}
  var acc=state.accounts[lemail];
  if(!acc||acc.demo){fieldError("lemail","No account found for this email. Please register.");return}
  if(state.loginChoice==="owner"){
   state.authMsg="Owner login is only for the site owner.";state.authMsgKind="error";render();window.scrollTo(0,0);return}
  if(acc.role!==state.loginChoice){
   fieldError("lemail","This is a "+(acc.role==="student"?"Student":"Landlord")+" account. Use the "+(acc.role==="student"?"Student":"Landlord")+" tab.");return}
  hashPassword(lpass).then(function(h){
   if(h!==acc.passHash){fieldError("lpass","Incorrect email or password.");return}
   startSession(acc.role,lemail,acc);enterAs(acc.role)},
  function(){fieldError("lpass","Login needs a secure (HTTPS) connection.")})}
 else if(kind==="forgot"){
  var femail=val("femail").toLowerCase();
  if(!validEmail(femail)){fieldError("femail","Enter a valid email address.");return}
  clearFieldErrors();state.forgotEmail=femail;
  state.authMsg="If an account exists for "+femail+", password reset instructions have been sent.";
  state.authMsgKind="success";render()}
 else if(kind==="register"){
  var rname=val("rname"),remail=val("remail").toLowerCase(),rphone=val("rphone");
  var rpassEl=document.getElementById("rpass"),rpass=rpassEl?rpassEl.value:"";
  var rpass2El=document.getElementById("rpass2"),rpass2=rpass2El?rpass2El.value:"";
  var rerrs=[];
  if(rname.length<3)rerrs.push(["rname","Enter your full name."]);
  if(!validEmail(remail))rerrs.push(["remail","Enter a valid email address."]);
  else if(isOwnerEmail(remail))rerrs.push(["remail","This email is reserved for the site owner. Please log in instead."]);
  else if(state.accounts[remail]&&!state.accounts[remail].demo)rerrs.push(["remail","An account with this email already exists. Please log in."]);
  if(rphone.replace(/\D/g,"").length<10)rerrs.push(["rphone","Enter a valid phone number."]);
  if(state.regRole==="student"&&!/^\d{10,11}$/.test(val("rsid").replace(/[\s-]/g,"")))rerrs.push(["rsid","Enter your 10–11 digit UIU student ID, e.g. 0112420545."]);
  if(state.regRole==="landlord"&&!val("rown"))rerrs.push(["rown","Enter your property area or ownership information."]);
  if(rpass.length<8||!/[A-Za-z]/.test(rpass)||!/\d/.test(rpass))rerrs.push(["rpass","Use 8+ characters with a letter and a number."]);
  if(rpass!==rpass2)rerrs.push(["rpass2","Passwords do not match."]);
  state.regDraft={rname:rname,remail:remail,rphone:rphone,rsid:val("rsid"),rown:val("rown")};
  if(!showFieldErrors(rerrs))return;
  clearFieldErrors();
  var role=state.regRole,sid=val("rsid"),own=val("rown");
  hashPassword(rpass).then(function(h){
   var account={name:rname,role:role,passHash:h,sid:sid,phone:rphone,own:own,verification:"Pending",saved:[],alerts:[],profile:blankProfile(rphone)};
   state.accounts[remail]=account;state.regDraft={};
   if(role==="student")state.pendingTenants.unshift({id:Date.now(),name:rname,sid:sid||"\u2014",dept:"UIU",batch:"\u2014",area:"Near UIU",status:"Pending"});
   else state.pendingLandlords.unshift({id:Date.now(),name:rname,area:"Near UIU",dist:1.0,property:own||"Property near UIU",phone:rphone,docs:["National ID to be checked","Ownership documents to be checked","Proximity to UIU to be verified"],status:"Pending"});
   notify("admin","\U0001F6E1","Account approval",rname+" registered as a "+(role==="student"?"Student":"Landlord")+" and is waiting for approval.","admin-verify");
   startSession(role,remail,account);enterAs(role);
   toast("Registration successful. Your account is pending verification.")},
  function(){fieldError("rpass","Registration needs a secure (HTTPS) connection.")})}
 else if(kind==="filters"){
  if(val("fmin")&&val("fmax")&&parseInt(val("fmin"),10)>parseInt(val("fmax"),10)){toast("Minimum rent cannot be greater than maximum rent.");return}
  var fromHome=state.view==="home";
  state.filters={q:val("fq"),area:val("farea"),cat:val("fcat"),minRent:val("fmin"),maxRent:val("fmax"),maxDist:val("fdist"),fac:val("ffac"),avail:"",availability:val("favailability")};
  state.sort=val("fsort")||"newest";
  hideToast();
  if(fromHome){closeFilterDrawer(false,true);go("explore")}else{render();closeFilterDrawer()}}
 else if(kind==="explore-search"){
  state.filters.q=val("eq");state.sort=val("esort")||"newest";render();
  var eq=document.getElementById("eq");if(eq){eq.focus();eq.setSelectionRange(eq.value.length,eq.value.length)}}
 else if(kind==="apply"){var l=listing(state.detailId);
  if(!val("asid")){fieldError("asid","Enter your UIU student ID.");return}
  if(val("aphone").replace(/\D/g,"").length<10){fieldError("aphone","Enter a valid phone number.");return}
  if(!val("amove")){fieldError("amove","Choose your preferred move-in date.");return}
  if(!val("adept")){fieldError("adept","Choose your department.");return}
  if(state.applications.some(function(x){return idEq(x.listingId,l.id)&&x.studentEmail===state.currentEmail&&["Pending","Approved"].indexOf(x.status)>-1})){
   toast("You already have an application for this listing.");return}
  clearFieldErrors();
  var move=val("amove")?new Date(val("amove")).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"Flexible";
  var app={id:Date.now(),listingId:l.id,ownerEmail:l.ownerEmail||"",studentEmail:state.currentEmail,student:PEOPLE.student.name,sid:val("asid"),dept:val("adept"),phone:val("aphone"),submitted:"Today",moveIn:move,status:"Pending",msg:val("amsg"),reason:"",confirmed:false};
  state.applications.unshift(app);
  var conv=ensureConv(PEOPLE.student.name,l.landlord,l.name+" · Landlord: "+l.landlord,l.id);
  pushMsg(conv,"student","Hi "+l.landlord+", I just applied for “"+l.name+"” (move-in "+move+")."+(app.msg?" "+app.msg:""));
  notify("landlord","📩","Rental request",PEOPLE.student.name+" (Student) applied for "+l.name+" — accept or reject it.","landlord-requests");
  state.activity.unshift(PEOPLE.student.name+" applied for "+l.name+" (owner: "+l.landlord+")");
  closeModal();go("student-apps");toast("Application submitted successfully.")}
 else if(kind==="reject-app"){var ra=state.applications.find(function(x){return idEq(x.id,f.dataset.id)});
  ra.status="Rejected";ra.reason=val("rreason2");
  notify("student","📩","Application","The landlord rejected your request for "+listingTitle(ra)+(ra.reason?": "+ra.reason:"")+".","student-apps",ra.student);
  state.activity.unshift("Landlord rejected "+ra.student+"'s request for "+listingTitle(ra));
  closeModal();render();toast("Request rejected — "+ra.student+" has been notified.")}
 else if(kind==="feedback"){
  if(!state.stars.feedback){toast("Tap the stars to rate your experience first.");return}
  state.feedback.unshift({id:Date.now(),from:me().name,role:me().role,category:val("fbcat"),stars:state.stars.feedback,msg:val("fbmsg"),time:"Just now"});
  notify("admin","★","Feedback",me().name+" ("+me().role+") sent "+state.stars.feedback+"-star feedback.","admin-feedback");
  state.activity.unshift(me().name+" sent feedback ("+state.stars.feedback+"★)");
  closeModal();render();toast("Thank you — your feedback was sent to the admin team.")}
 else if(kind==="pay"){var pa=state.applications.find(function(x){return idEq(x.id,f.dataset.id)}),pl=listing(pa.listingId);
  var pmonth=val("paymonth2")||thisMonth();
  if(paidFor(pa.id,pmonth)){toast("Rent for "+pmonth+" is already paid.");return}
  var pref=val("payref")||("TXN-"+Math.random().toString(36).slice(2,10).toUpperCase());
  state.payments.unshift({id:Date.now(),appId:pa.id,listingId:pl.id,ownerEmail:pl.ownerEmail||"",tenant:pa.student,landlord:pl.landlord,property:pl.name,
   month:pmonth,amount:agreedRentOf(pa),method:val("paymethod"),ref:pref,
   date:new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})});
  state.paidApps[pa.id]=pl.price;closeModal();
  notify("landlord","💸","Rent received (simulated)",pa.student+" paid "+taka(agreedRentOf(pa))+" rent for "+pl.name+" ("+pmonth+", "+val("paymethod")+").","landlord-tenants");
  state.activity.unshift(pa.student+" paid rent "+taka(pl.price)+" for "+pmonth);
  render();toast("Simulated rent payment recorded for "+pmonth+" via "+val("paymethod")+" — no real money transferred. Receipt is ready.")}
 else if(kind==="maint"){var acc=myApps().filter(function(x){return x.status==="Approved"})[0];
  state.maint.unshift({id:Date.now(),issue:val("mtitle"),cat:val("mcat"),priority:val("mpri"),photo:state.maintImg,property:acc?listingTitle(acc):"My rental",tenant:PEOPLE.student.name,updated:"Today",status:"Pending",notes:[val("mdesc")||"Submitted by tenant"]});state.maintImg="";
  notify("landlord","🔧","Maintenance",PEOPLE.student.name+" reported: "+val("mtitle")+".","landlord-tenants");
  render();toast("Maintenance request submitted to the landlord.")}
 else if(kind==="maint-response"){var mid=f.dataset.mid,text=val("mresp-"+mid);if(!text){toast("Write a service update first.");return}
  var mm=state.maint.find(function(x){return idEq(x.id,mid)});mm.notes.push(text);mm.updated="Today";
  notify("student","🔧","Maintenance","Landlord update on "+mm.issue+": "+text,"student-rental",mm.tenant);
  render();toast("Update sent to the tenant.")}
 else if(kind==="chat"){var text2=val("chat-input");if(!text2)return;
  var conv2=state.convs.find(function(c){return idEq(c.id,state.convSel)})||myConvs()[0];if(!conv2)return;
  pushMsg(conv2,state.role,text2);
  notify(state.role==="student"?"landlord":"student","💬","Inbox message",me().name+" ("+me().role+") sent you a private message.","messages",state.role==="student"?conv2.ownerName:conv2.userName);
  render();toast("Message sent — only you two can see this conversation.")}
 else if(kind==="review"){
  if(!state.stars.property||!state.stars.owner){toast("Tap the stars to rate both the property and the landlord first.");return}
  var rl2=listing(state.detailId);
  state.ratings.unshift({id:Date.now(),listingId:rl2.id,user:PEOPLE.student.name,property:state.stars.property,owner:state.stars.owner,comment:val("review"),time:"Just now"});
  notify("admin","★","Rating",PEOPLE.student.name+" rated "+rl2.name+" (landlord "+rl2.landlord+").","admin-feedback");
  state.stars.property=0;state.stars.owner=0;render();toast("Thanks — your rating is now public on this property.")}
 else if(kind==="new-post"){
  if(!requireRoles(["student","landlord"],"post in the community","a Student or Landlord"))return;
  disableSubmit(f);
  state.posts.unshift({id:Date.now(),author:me().name,initials:me().initials,authorRole:me().role,verified:me().badge.indexOf("Verified")===0,type:val("nptype"),time:"Just now",text:val("nptext")+(val("nparea")?" ("+val("nparea")+")":""),likes:0,liked:false,comments:[],mine:true,avatar:state.profile.avatar||""});
  state.postFilter="All";clearSnap(["nptext","nptype","nparea"]);noSnapNextRender=true;render();toast("Posted to the community as "+me().name+" ("+me().role+").")}
 else if(kind==="comment"){
  if(!requireRoles(["student","landlord"],"comment","a Student or Landlord"))return;
  var pid=f.dataset.postid,ctext=val("comment-"+pid);if(!ctext)return;
  state.posts.find(function(p){return idEq(p.id,pid)}).comments.push({who:me().name,role:me().role,text:ctext,mine:true,avatar:state.profile.avatar||""});render();toast("Comment posted.")}
 else if(kind==="edit-post"){state.posts.find(function(p){return idEq(p.id,f.dataset.postid)}).text=val("eptext");closeModal();render();toast("Post updated.")}
 else if(kind==="new-wanted"){
  if(!requireRoles(["student"],"post accommodation wanted","a Student"))return;
  var wVals={title:val("wtitle"),budget:val("wbudget"),moveIn:val("wmove"),need:parseInt(val("wneed"),10)||0};
  if(!showFieldErrors(validateWantedForm(wVals)))return;
  clearFieldErrors();disableSubmit(f);
  state.wanted.unshift({id:Date.now(),author:PEOPLE.student.name,initials:PEOPLE.student.initials,verified:PEOPLE.student.badge==="Verified student",title:wVals.title,budget:"৳ "+wVals.budget.replace(/^৳\s*/,""),area:val("warea"),type:val("wtype"),moveIn:new Date(wVals.moveIn).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),need:wVals.need,prefs:val("wprefs"),status:"Open",mine:true,avatar:state.profile.avatar||""});
  notify("landlord","🏠","Wanted post",PEOPLE.student.name+" (Student) posted: "+wVals.title+".","wanted");
  clearSnap(["wtitle","wbudget","wmove","wprefs"]);noSnapNextRender=true;
  render();toast("Wanted post published — landlords can now send you offers in your inbox.")}
 else if(kind==="offer"){var w=state.wanted.find(function(x){return idEq(x.id,f.dataset.wanted)});
  var offer={id:Date.now(),wantedId:w.id,from:PEOPLE.landlord.name,listing:val("olisting"),rent:parseInt(val("orent"),10)||0,note:val("onote"),status:"Pending"};
  state.offers.unshift(offer);
  var oc=ensureConv(w.author,PEOPLE.landlord.name,w.title+" · offer from "+PEOPLE.landlord.name,0);
  pushMsg(oc,"landlord","Hi "+w.author+", I saw your post “"+w.title+"”. I can offer "+offer.listing+" at "+taka(offer.rent)+"/month."+(offer.note?" "+offer.note:""));
  notify("student","🏠","Offer",PEOPLE.landlord.name+" (Landlord) sent you an offer for "+offer.listing+".","wanted",w.author);
  closeModal();render();toast("Offer sent to "+w.author+" — it is in your private inbox.")}
 else if(kind==="report"){state.reports.unshift({id:Date.now(),target:f.dataset.target,by:me().name+" ("+me().role+")",reason:val("rreason"),status:"Open"});
  notify("admin","🚩","Report",me().name+" reported "+f.dataset.target+".","admin-moderate");
  closeModal();toast("Report submitted — admins will review it. Thank you.")}
 else if(kind==="student-rental-post"){
  if(!requireRoles(["student"],"post a rental","a Student"))return;
  if(submittingRental)return;
  var srTitle=val("sr-title"),srDesc=val("sr-desc"),srRent=parseInt(val("sr-rent"),10),
   srLoc=val("sr-location"),srArea=val("sr-area"),srCat=val("sr-cat"),
   srFac=val("sr-fac").split(",").map(function(x){return x.trim()}).filter(Boolean),
   srDistRaw=val("sr-dist");
  if(srTitle.length<5){rentalFormError("Please add a clear property title (at least 5 characters).");return}
  if(srDesc.length<15){rentalFormError("Please add a short description of the rental (at least 15 characters).");return}
  if(!(srRent>0)){rentalFormError("Monthly rent must be greater than 0.");return}
  if(!srLoc){rentalFormError("Please enter the rental location / address.");return}
  if(!srFac.length){rentalFormError("Please list the available facilities, separated by commas.");return}
  if(srDistRaw!==""&&!(parseFloat(srDistRaw)>=0)){rentalFormError("Distance from UIU must be 0 or more.");return}
  if(!draftPhotos.length){rentalFormError("Please upload at least one property picture.");return}
  if(!draftVerify){rentalFormError("Please upload a verification picture as proof of the rental.");return}
  function norm(x){return String(x).toLowerCase().replace(/\s+/g," ").trim()}
  var dup=myRentalPosts().find(function(r){return (r.status==="Pending"||r.status==="Accepted")&&norm(r.title)===norm(srTitle)&&norm(r.location)===norm(srLoc)});
  if(dup){rentalFormError("You already have a "+dup.status.toLowerCase()+" rental post with this title and location. Please wait for the decision instead of submitting it again.");return}
  submittingRental=true;
  var srBtn=document.getElementById("sr-submit");if(srBtn){srBtn.disabled=true;srBtn.textContent="Submitting…"}
  var srAreaObj=AREAS.find(function(a){return a.name===srArea});
  var srPost={id:Date.now(),student:PEOPLE.student.name,title:srTitle,desc:srDesc,rent:srRent,
   location:srLoc,area:srArea,dist:srDistRaw!==""?parseFloat(srDistRaw):(srAreaObj?parseFloat(srAreaObj.dist):1),
   cat:srCat,fac:srFac,lat:parseFloat(val("sr-lat"))||(AREA_COORDS[srArea]||UIU_COORDS).lat,lng:parseFloat(val("sr-lng"))||(AREA_COORDS[srArea]||UIU_COORDS).lng,photos:draftPhotos.slice(0,6),verifyImg:draftVerify,status:"Pending",reason:"",
   submitted:new Date().toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),listingId:0};
  if(!Array.isArray(state.rentalPosts))state.rentalPosts=[];
  state.rentalPosts.unshift(srPost);
  draftPhotos=[];draftVerify="";rentalErr="";
  rentalMsg="Rental post submitted successfully. “"+srTitle+"” is now Pending owner approval — the site owner will check it before publishing.";
  notify("admin","🛡","Rental post approval",PEOPLE.student.name+" (Student) submitted a rental post for owner approval: "+srTitle+".","admin-verify");
  state.activity.unshift(PEOPLE.student.name+" submitted a rental post for verification: "+srTitle);
  submittingRental=false;render();
  var srList=document.getElementById("my-rental-posts");if(srList)srList.scrollIntoView({behavior:"smooth",block:"start"})}
 else if(kind==="reject-rental-post"){
  if(!requireRoles(["admin"],"verify rental posts","Admin"))return;
  var rr=rentalPosts().find(function(x){return idEq(x.id,f.dataset.id)});
  var rrReason=val("sr-reject-reason");
  if(!rr){closeModal();toast("This rental post no longer exists.");return}
  if(rr.status!=="Pending"){closeModal();render();toast("This rental post was already "+rr.status.toLowerCase()+".");return}
  if(rrReason.length<5){toast("Please provide a rejection reason for the student.");var rrEl=document.getElementById("sr-reject-reason");if(rrEl)rrEl.focus();return}
  rr.status="Rejected";rr.reason=rrReason;rr.reviewedBy=me().name;
  notify("student","🛡","Rental post rejected","Your rental post “"+rr.title+"” was not approved: "+rrReason,"student-post",rr.student);
  state.activity.unshift("Owner rejected student rental post: "+rr.title+" ("+rr.student+")");
  closeModal();render();toast("Rental post rejected — "+rr.student+" can see your reason in their dashboard.")}
 else if(kind==="post-property"){
  if(!val("pname")||!val("pdesc")||!val("plocation")||!val("pfac")||!val("pcontact")){toast("Please complete all required property fields.");return}
  if(!(parseInt(val("prent"),10)>0)){toast("Monthly rent must be greater than 0.");return}
  if(val("pdist")===""||parseFloat(val("pdist"))<0){toast("Please enter a valid distance from UIU.");return}
  if(!(parseInt(val("pbeds"),10)>0)||!(parseInt(val("pbaths"),10)>0)){toast("Bedrooms and bathrooms must be at least 1.");return}
  if((parseInt(val("pdep"),10)||0)>parseInt(val("prent"),10)*2&&!f.dataset.depositWarned){f.dataset.depositWarned="1";fieldError("pdep","Deposit is more than 2 months' rent — students may not apply. Tap submit again to keep it.");return}
  disableSubmit(f);
  var data={name:val("pname"),cat:val("pcat"),price:parseInt(val("prent"),10),deposit:parseInt(val("pdep"),10)||0,extra:val("pextra")||"—",
   area:val("parea"),address:val("plocation"),dist:parseFloat(val("pdist")),about:val("pdesc"),fac:val("pfac").split(",").map(function(s){return s.trim()}).filter(Boolean),
   rules:val("prules").split(",").map(function(s){return s.trim()}).filter(Boolean),beds:parseInt(val("pbeds"),10),baths:parseInt(val("pbaths"),10),
   contact:val("pcontact"),availability:val("pavailability"),rooms:parseInt(val("pbeds"),10),lat:parseFloat(val("plat"))||(AREA_COORDS[val("parea")]||UIU_COORDS).lat,lng:parseFloat(val("plng"))||(AREA_COORDS[val("parea")]||UIU_COORDS).lng,ownerEmail:state.currentEmail,
   opens:val("pavail")?new Date(val("pavail")).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"Now"};
  clearSnap(["pname","pdesc","plocation","prent","pdist","plat","plng","pdep","pfac","pextra","prules","pavail"]);noSnapNextRender=true;
  if(state.editListing){var edited=listing(state.editListing);Object.assign(edited,data);edited.status=data.availability==="Available"?"Pending approval":"Paused";state.editListing=0;state.propImg="";render();toast("Property updated — sent for owner approval again.")}
  else{LISTINGS.unshift(Object.assign({id:Date.now(),img:state.propImg||IMGS.single,alt:"Photo of "+data.name,landlord:PEOPLE.landlord.name,verified:PEOPLE.landlord.badge==="Verified landlord",status:data.availability==="Available"?"Pending approval":"Paused",featured:false},data));state.propImg="";
   notify("admin","🏠","Listing approval",PEOPLE.landlord.name+" (Landlord) submitted "+data.name+" for owner approval.","admin-verify");
   render();toast("Property submitted for owner approval. It will appear in Explore Rentals after the owner approves.")}}
 else if(kind==="category"){var orig=val("cat-orig"),name=val("cat-name"),desc=val("cat-desc");
  if(orig){var c=state.categories.find(function(x){return x.name===orig});
   if(c){LISTINGS.forEach(function(l){if(l.cat===orig)l.cat=name});if(CAT_COLORS[orig])CAT_COLORS[name]=CAT_COLORS[orig];c.name=name;c.desc=desc}}
  else{state.categories.push({name:name,desc:desc,active:true});CAT_COLORS[name]="#2A7F62"}
  closeModal();render();toast(orig?"Category updated.":"Category added.")}
 else if(kind==="announce"){var ann=val("ann");
  state.posts.unshift({id:Date.now(),author:"UIU Admin",initials:"UA",authorRole:"Admin",verified:true,type:"Announcement",time:"Just now",text:ann,likes:0,liked:false,comments:[],mine:false});
  notify("student","📣","Announcement",ann,"community","*");notify("landlord","📣","Announcement",ann,"community","*");
  state.activity.unshift("Admin announcement published");render();toast("Announcement published to the community.")}
 else if(kind==="profile"){
  if(val("prname").length<3){toast("Please enter your full name.");return}
  if(val("prphone")&&val("prphone").replace(/\D/g,"").length<10){toast("Please enter a valid phone number.");return}
  state.profile.phone=val("prphone");state.profile.area=val("prarea");state.profile.bio=val("prbio");
  var pn=titleCase(val("prname"));if(pn&&loggedIn()){renamePerson(state.role,me().name,pn);me().name=pn;me().initials=initials(pn)}
  syncSession()
  render();toast("Profile updated successfully.")}
 else if(kind==="map-filter"){
  if(val("mapmin")&&val("mapmax")&&parseInt(val("mapmin"),10)>parseInt(val("mapmax"),10)){toast("Minimum rent cannot be greater than maximum rent.");return}
  state.mapQ=val("mapq");state.mapMin=val("mapmin");state.mapMax=val("mapmax");state.mapSel=0;state.mapCenter=null;render()}
 else if(kind==="contact"){
  var cerrs=[];
  if(val("cname").length<2)cerrs.push(["cname","Enter your name."]);
  if(!validEmail(val("cemail")))cerrs.push(["cemail","Enter a valid email address."]);
  if(!val("csubject"))cerrs.push(["csubject","Add a subject."]);
  if(val("cmsg").length<5)cerrs.push(["cmsg","Write your message."]);
  if(!showFieldErrors(cerrs))return;
  clearFieldErrors();clearSnap(["cname","cemail","csubject","cmsg"]);
  state.contactMsg="Thank you, "+val("cname")+". Your message about \u201c"+val("csubject")+"\u201d was saved in this demo browser.";
  render();window.scrollTo(0,0);
  ["cname","cemail","csubject","cmsg"].forEach(function(id){var el=document.getElementById(id);if(el)el.value=""})}
 else if(kind==="pay-month"){state.payMonthFilter=val("paymonth");render()}
 else if(kind==="report-range"){state.reportFrom=val("repfrom");state.reportTo=val("repto");state.reportMade=true;render();
  toast("Occupancy & revenue report generated — download it as PDF from the top of the page.")}
 else if(kind==="room-filter"){state.roomFilter={area:val("rmarea"),budget:val("rmbudget"),type:val("rmtype")};render()}
 else if(kind==="roommate-profile"){
  if(!requireRoles(["student"],"post your roommate need","a Student"))return;
  var ownRm=state.roommates.find(function(r){return r.mine});
  var rmPhoto=state.roommateImg||(ownRm?ownRm.photo:"")||state.profile.avatar||"";
  var rmVals={photo:rmPhoto,budget:val("rm-budget"),area:val("rm-area"),type:val("rm-type"),moveIn:val("rm-move"),
   need:parseInt(val("rm-need"),10)||0,study:val("rm-study"),clean:val("rm-clean"),smoke:val("rm-smoke"),about:val("rm-about")};
  if(!showFieldErrors(validateRoommateForm(rmVals)))return;
  clearFieldErrors();
  var rmData={name:PEOPLE.student.name,initials:PEOPLE.student.initials,verified:PEOPLE.student.badge==="Verified student",
   photo:rmPhoto,avatar:state.profile.avatar||"",status:"Pending",reason:"",
   budget:rmVals.budget,area:rmVals.area,type:rmVals.type,
   moveIn:new Date(rmVals.moveIn).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),moveInRaw:rmVals.moveIn,
   need:rmVals.need,study:rmVals.study,clean:rmVals.clean,smoke:rmVals.smoke,about:rmVals.about,mine:true};
  if(ownRm)Object.assign(ownRm,rmData);else state.roommates.unshift(Object.assign({id:Date.now()},rmData));
  state.roommateImg="";
  notify("admin","🧑‍🤝‍🧑","Roommate post approval",PEOPLE.student.name+" (Student) posted a roommate need for owner approval.","admin-verify");
  render();toast("Sent for owner approval. It will show after the owner approves.")}
 else if(kind==="roommate-reject"){
  if(state.role!=="admin"){toast("Only the site owner can reject roommate posts.");return}
  var rmRej=state.roommates.find(function(x){return idEq(x.id,f.dataset.id)});
  var rmReason=val("rm-reject-reason");
  if(!rmReason){fieldError("rm-reject-reason","Write a rejection reason — the student will see it.");return}
  if(rmRej){rmRej.status="Rejected";rmRej.reason=rmReason;
   notify("student","🧑‍🤝‍🧑","Roommate post rejected","Your roommate post was not approved. Reason: "+rmReason,"roommates",rmRej.name);
   state.activity.unshift("Admin rejected roommate post: "+rmRej.name)}
  closeModal();render();toast("Roommate post rejected — the student was notified with your reason.")}
});
var exploreSearchTimer=null;
document.addEventListener("input",function(e){
 if(e.target.closest&&e.target.closest("#filter-form")){updateDraftCount();return}
 if(e.target.id==="eq"){
  var q=e.target.value,pos=e.target.selectionStart;
  clearTimeout(exploreSearchTimer);
  exploreSearchTimer=setTimeout(function(){
   state.filters.q=q.trim();render();
   var eq=document.getElementById("eq");
   if(eq){eq.focus();var p=Math.min(pos==null?q.length:pos,eq.value.length);eq.setSelectionRange(p,p)}},280)}});
document.addEventListener("change",function(e){
 if(e.target.id==="esort"){state.sort=e.target.value;render();return}
 if(e.target.closest&&e.target.closest("#filter-form")){updateDraftCount();return}
 if(e.target.id==="upload-sr-photos"){
  var srFiles=Array.prototype.slice.call(e.target.files||[]);
  e.target.value="";
  if(!srFiles.length)return;
  var room=6-draftPhotos.length;
  if(room<=0){toast("You can add up to 6 property pictures.");return}
  if(srFiles.length>room){srFiles=srFiles.slice(0,room);toast("Only the first "+room+" picture(s) were added — maximum 6 property pictures.")}
  var added=0,pending=srFiles.length;
  srFiles.forEach(function(fl){readRentalImage(fl,function(src){
   if(src){draftPhotos.push(src);added++}
   if(--pending===0){paintDraftPhotos();
    if(added)toast(added+" property picture"+(added>1?"s":"")+" added — preview shown in the form.")}})});
  return}
 if(e.target.id==="upload-sr-verify"){
  var srFile=e.target.files&&e.target.files[0];e.target.value="";
  if(!srFile)return;
  readRentalImage(srFile,function(src){if(src){draftVerify=src;paintDraftVerify();
   toast("Verification picture added — only the owner will see it.")}});
  return}
 var file=e.target.files&&e.target.files[0];
 if(e.target.type!=="file"||!file)return;
 if(e.target.id==="upload-prop"){readRentalImage(file,function(src){if(src){state.propImg=src;render();toast("Photo added — preview is shown in the form.")}});return}
 if(e.target.id==="upload-maint"){readRentalImage(file,function(src){if(src){state.maintImg=src;state.maintImgName=file.name;render();toast("Photo attached: "+file.name)}});return}
 if(e.target.id==="upload-roommate"){readRentalImage(file,function(src){if(src){state.roommateImg=src;render();toast("Picture added — preview is shown in the form.")}});return}
 if(e.target.id==="upload-avatar"){readRentalImage(file,function(src){if(!src)return;
   if(typeof sbReady==="function"&&sbReady()&&sbUser){sbSaveAvatar(src);return}
   state.profile.avatar=src;syncSession();render();toast("Profile photo saved.")});return}
 toast("Image added: "+file.name);
});
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"){if(state.accountMenuOpen){state.accountMenuOpen=false;render();var mb2=document.querySelector(".acct-menu-btn");if(mb2)mb2.focus();return}closeModal();closeFilterDrawer();return}
 if(e.key==="Tab"){
  var drawer=document.querySelector(".filter-drawer");if(!drawer)return;
  var focusables=drawer.querySelectorAll('button,input,select,textarea,a[href],[tabindex]:not([tabindex="-1"])');
  if(!focusables.length)return;
  var first=focusables[0],last=focusables[focusables.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
/* ================= Real map (Leaflet + OpenStreetMap) ================= */
var leafletMaps=[];
function destroyLeafletMaps(){leafletMaps.forEach(function(m){try{m.remove()}catch(e){}});leafletMaps=[]}
function mapFallback(el,msg){if(el)el.innerHTML='<div class="map-fallback"><strong>Map could not load.</strong><span>'+esc(msg||"Check your internet connection. Listing cards still work.")+'</span><a href="https://www.openstreetmap.org/#map=14/'+UIU_COORDS.lat+'/'+UIU_COORDS.lng+'" target="_blank" rel="noopener">Open OpenStreetMap ↗</a></div>'}
function initLeafletMap(el,list,selectedId,zoom){
 if(!el)return;
 if(typeof L==="undefined"){mapFallback(el,"Leaflet map library was blocked or offline.");return}
 try{
  var map=L.map(el,{scrollWheelZoom:true}).setView([UIU_COORDS.lat,UIU_COORDS.lng],zoom||14);
  leafletMaps.push(map);
  var tiles=L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'});
  var tileErrShown=false;
  tiles.on("tileerror",function(){if(tileErrShown)return;tileErrShown=true;
   var note=document.createElement("div");note.className="map-tile-note";note.setAttribute("role","status");
   note.textContent="Map tiles could not load — pins and listing cards still work.";
   el.appendChild(note)});
  tiles.addTo(map);
  L.circle([UIU_COORDS.lat,UIU_COORDS.lng],{radius:500,color:"#2A7F62",weight:1,fillOpacity:.05}).addTo(map);
  L.circle([UIU_COORDS.lat,UIU_COORDS.lng],{radius:1000,color:"#2A7F62",weight:1,fillOpacity:.03}).addTo(map);
  L.circle([UIU_COORDS.lat,UIU_COORDS.lng],{radius:2000,color:"#2A7F62",weight:1,fillOpacity:.02}).addTo(map);
  L.marker([UIU_COORDS.lat,UIU_COORDS.lng]).addTo(map).bindPopup("<strong>United International University</strong><br>Madani Avenue, Badda, Dhaka 1212");
  var bounds=[[UIU_COORDS.lat,UIU_COORDS.lng]];
  var seenCoords={};
  (list||[]).forEach(function(l,idx){
   var c=coordsOf(l);var key=c.lat.toFixed(5)+","+c.lng.toFixed(5);
   var dup=seenCoords[key]||0;seenCoords[key]=dup+1;
   if(dup){var ang=dup*2.4;c={lat:c.lat+Math.cos(ang)*0.00045*dup,lng:c.lng+Math.sin(ang)*0.00045*dup}}
   bounds.push([c.lat,c.lng]);
   var icon=L.divIcon({className:"rent-pin-wrap",html:'<span class="rent-pin" style="background:'+catColor(l.cat)+'">'+esc(taka(l.price))+'</span>',iconSize:[86,38],iconAnchor:[43,38]});
   var marker=L.marker([c.lat,c.lng],{icon:icon}).addTo(map);
   marker.bindPopup("<strong>"+esc(l.name)+"</strong><br>"+esc(l.area)+" · "+esc(l.cat)+"<br>"+esc(taka(l.price))+"/month · "+l.dist.toFixed(1)+" km from UIU<br><a href=\"#/property/"+l.id+"\">View details</a>");
   marker.on("click",function(){state.mapSel=l.id;
   var pv=document.getElementById("map-preview");if(pv)pv.innerHTML=mapPreviewHtml(l);
   document.querySelectorAll("[data-pin]").forEach(function(b){b.classList.toggle("sel",idEq(b.dataset.pin,l.id))})});
   if(idEq(l.id,selectedId)&&state.mapFromDetail)setTimeout(function(){try{marker.openPopup()}catch(e){}state.mapFromDetail=false},250);
  });
  if(state.mapCenter&&el.id==="real-map")map.setView(state.mapCenter,state.mapZoomLevel||14);else if(bounds.length>1)map.fitBounds(bounds,{padding:[35,35],maxZoom:15});
  map.on("moveend",function(){if(el.id==="real-map"){state.mapCenter=map.getCenter();state.mapZoomLevel=map.getZoom()}});
  setTimeout(function(){try{map.invalidateSize()}catch(e){}},80);
 }catch(err){mapFallback(el,"The map tiles could not be loaded.")}
}
function afterRender(){
 var cb2=document.querySelector('.chat-body,.msgs');if(cb2)cb2.scrollTop=cb2.scrollHeight;
 destroyLeafletMaps();
 ensureListingCoords();
 var main=document.getElementById("real-map");
 if(main){
  var list=published().filter(function(l){
   if(l.dist>state.mapBand)return false;
   if(state.mapQ&&!(l.name+" "+l.area+" "+addressOf(l)+" "+l.cat).toLowerCase().includes(state.mapQ.toLowerCase()))return false;
   if(state.mapMin&&l.price<parseInt(state.mapMin,10))return false;
   if(state.mapMax&&l.price>parseInt(state.mapMax,10))return false;
   return true});
  initLeafletMap(main,list,state.mapSel,14);
 }
 var detail=document.getElementById("detail-map");
 if(detail){var l=listing(state.detailId);if(l)initLeafletMap(detail,[l],l.id,15)}
}
/* ================= Supabase backend (optional, config-driven) =================
   Wired when SUPABASE_URL + SUPABASE_ANON_KEY are filled:
   auth, profiles, published properties, landlord property CRUD (insert/update),
   applications + landlord status, saved, rental posts + review, messages and
   notifications (best-effort where both user ids are known), photo uploads.
   Also wired: community posts/comments/likes, roommate profiles/requests,
   wanted posts/offers, reports, maintenance, ratings/feedback,
   conversations, admin approvals/reports/payments. Payments are recorded
   as pending/simulated only.
   Real bKash/Nagad payment needs a merchant account and is NOT wired. */
var pendingInitialView="";
var sb=null,sbUser=null,sbProfile=null,sbNoticeShown=false,sbLocalSeq=500000,sbLoginExpect="",sbLoadFlight=null,sbRejectedLogin={id:"",at:0},sbRecoveryPending=/type=recovery/.test(String(location.hash||"")),sbAuthSettled=false,userNavigated=false;
function sbReady(){return !!(backendConfigured()&&sb)}
function sbUnavailable(){return backendConfigured()&&!sb}
function sbBlockDemo(e){if(!sbUnavailable())return false;if(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation()}
 toast("Backend unavailable — please check your connection and tap Retry. Nothing was saved.");return true}
function sbError(err,fallback){var msg=(err&&err.message)||fallback||"Backend request failed.";toast(msg);return msg}
function sbInit(){
 if(!backendConfigured())return;
 if(!window.supabase||!window.supabase.createClient){
  state.authPending=false;state.sbLoading=false;state.sbError="Backend could not load. Listings are unavailable right now — please retry.";
  if(!sbNoticeShown){sbNoticeShown=true;setTimeout(function(){toast("Backend could not load. Please check your connection and retry.")},400)}
  return;
 }
 try{sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY)}catch(err){sb=null;state.authPending=false;state.sbLoading=false;state.sbError="Could not connect to the backend. Please retry.";render();return}
 sbFetchProperties().then(function(){sbFetchPublic();sbFetchCategories()});
 sb.auth.getSession().then(function(res){
  sbAuthSettled=true;
  var session=res&&res.data&&res.data.session;
  if(sbRecoveryPending&&session&&session.user){state.authPending=false;sbUser=session.user;state.view="reset";render();return}
   if(sbRecoveryPending&&!session){sbRecoveryPending=false;state.authPending=false;state.authMsg="That password reset link has expired or was already used. Please request a new link.";state.authMsgKind="error";state.view="forgot";try{history.replaceState(null,"","#/forgot")}catch(err){}render();return}
   if(session&&session.user)sbLoadProfile(session.user,true);
  else{state.authPending=false;pendingInitialView="";var wasUser=state.role!=="guest";state.role="guest";state.currentEmail="";clearUserState();state.view="home";state.loadingView="";try{history.replaceState(null,"","#/home")}catch(err){}render();
   if(wasUser)toast("Your session has expired. Please log in again.")}
 }).catch(function(err){state.authPending=false;state.sbError="Backend unreachable. Please retry.";render()});
 if(sb.auth.onAuthStateChange)sb.auth.onAuthStateChange(function(_event,session){
  if(_event==="PASSWORD_RECOVERY"){sbRecoveryPending=true;sbUser=session?session.user:sbUser;state.view="reset";render();return}
  if(session&&session.user&&idEq(session.user.id,sbRejectedLogin.id)&&Date.now()-sbRejectedLogin.at<10000&&!sbLoginExpect)return;
  if(sbRecoveryPending&&session&&session.user){state.authPending=false;sbUser=session.user;state.view="reset";render();return}
   if(sbRecoveryPending&&!session&&_event==="SIGNED_OUT"){sbRecoveryPending=false;state.authPending=false}
  if(session&&session.user&&(!sbUser||sbUser.id!==session.user.id))sbLoadProfile(session.user,false,sbLoginExpect||undefined);
  if(!session){var wasLogged=!!sbUser||state.role!=="guest";sbUser=null;sbProfile=null;
   if(wasLogged&&!sbRecoveryPending){state.authPending=false;state.role="guest";state.currentEmail="";clearUserState();state.view="home";
    try{history.replaceState(null,"","#/home")}catch(err){}
    render();toast("Logged out. Please log in again.")}}
 });
}
function sbMapProperty(row,index){
 var c={lat:parseFloat(row.lat),lng:parseFloat(row.lng)};
 if(!isFinite(c.lat)||!isFinite(c.lng))c=AREA_COORDS[row.area]||UIU_COORDS;
 var photos=Array.isArray(row.photos)&&row.photos.length?row.photos:[IMGS.single];
 return {id:row.id,backendId:row.id,createdAt:row.created_at||"",showPhone:row._showPhone!==false,ownerAvatar:row._ownerAvatar||"",ownerId:row.owner_id||"",ownerEmail:row.owner_id||"",
  name:row.title||"Rental near UIU",cat:row.type||"Single room",area:row.area||"Bashundhara R/A",
  address:row.address||"",price:Number(row.rent)||0,deposit:Number(row.deposit)||0,extra:row.extra||"—",
  lat:c.lat,lng:c.lng,dist:Math.round(haversineKm(UIU_COORDS.lat,UIU_COORDS.lng,c.lat,c.lng)*10)/10,
  img:photos[0],gallery:photos,alt:"Photo of "+(row.title||"rental"),
  opens:row.available_from?new Date(row.available_from).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"Now",
  landlord:titleCase(row.owner_name||"Landlord"),verified:!!row.owner_verified,
  status:row.status==="published"?"Published":row.status==="paused"?"Paused":row.status==="rented"?"Rented":row.status==="rejected"?"Rejected":"Pending approval",
  featured:!!row.featured,fac:Array.isArray(row.facilities)?row.facilities:[],about:row.description||"",
  rules:Array.isArray(row.rules)?row.rules:[],beds:row.beds||1,baths:row.baths||1,
  availability:row.status==="published"?(row.available_from&&new Date(row.available_from)>new Date()?"From "+new Date(row.available_from).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"Available now"):"Unavailable",contact:row.contact||""};
}
function sbFetchProperties(){
 if(!sb)return Promise.resolve(false);
 state.sbLoading=true;
 return sb.from("properties").select("id,owner_id,owner_name,owner_verified,title,description,rent,deposit,extra,type,area,address,lat,lng,beds,baths,facilities,rules,photos,available_from,featured,status,created_at,updated_at").eq("status","published").order("created_at",{ascending:false})
 .then(function(res){
  if(res.error)throw res.error;
  var rows=res.data||[];
  var ownerIds=[];rows.forEach(function(r){if(r.owner_id&&ownerIds.indexOf(r.owner_id)<0)ownerIds.push(r.owner_id)});
  var profP=ownerIds.length?sb.from("public_profiles").select("id,avatar_url").in("id",ownerIds)
   .then(function(pr){var m={};(pr.data||[]).forEach(function(p){m[p.id]=p});return m},function(){return {}})
   :Promise.resolve({});
  return profP.then(function(pmap){
   rows.forEach(function(r){var p=pmap[r.owner_id];r._showPhone=false;r._ownerAvatar=p?p.avatar_url||"":""});
   var keep=LISTINGS.filter(function(l){return l.backendId&&l.status!=="Published"});
   LISTINGS=rows.map(sbMapProperty).concat(keep);dedupeListings();
   state.sbLoading=false;state.sbError="";
   ensureListingCoords();checkPriceAlerts();
   if(["home","explore","map","detail"].indexOf(state.view)>-1)render();
   if(typeof sbFetchRatings==="function")sbFetchRatings();
   return true;});
 }).catch(function(err){
  state.sbLoading=false;state.sbError="Could not load rentals from the backend. Check your connection and retry.";
  LISTINGS=LISTINGS.filter(function(l){return l.backendId});
  render();return false;
 });
}
function checkPriceAlerts(){
 if(!state.alerts||!state.alerts.length)return;
 state.alerts.forEach(function(id){var l=listing(id);
  if(l&&l.price&&state.alertPrices&&state.alertPrices[id]&&l.price<state.alertPrices[id])
   toast("Price drop: "+l.name+" is now "+taka(l.price)+"/month.")});
}
function sbLoadProfile(user,restore,expect,stayView){
 if(sbLoadFlight&&sbLoadFlight.userId===user.id&&(sbLoadFlight.expect||!expect))return sbLoadFlight.promise;
 if(sbUser&&sbUser.id!==user.id){clearUserState();sbProfile=null}
 sbUser=user;
 var flight={userId:user.id,expect:expect||"",promise:null};
 sbLoadFlight=flight;
 flight.promise=sb.from("profiles").select("*").eq("id",user.id).maybeSingle().then(function(res){
  if(res.error)throw res.error;
  if(!res.data){
   var md=user.user_metadata||{};
   var newRole=md.role==="landlord"?"landlord":"student";
   return sb.from("profiles").upsert({id:user.id,role:newRole,name:md.name||user.email,phone:md.phone||null,
    student_id:md.student_id||null,ownership_info:md.ownership_info||null,verification_status:"pending"})
   .then(function(r2){if(r2.error)throw r2.error;
    return sb.from("profiles").select("*").eq("id",user.id).single()})
   .then(function(r3){if(r3.error)throw r3.error;return r3});
  }
  return res;
 }).then(function(res){
  var role=res.data.role==="admin"?"admin":res.data.role==="landlord"?"landlord":"student";
  if(expect&&role!==expect){
   var label=role==="admin"?"Owner":role==="landlord"?"Landlord":"Student";
   var msg=expect==="admin"?"Owner login is only for the site owner.":"This is "+(label==="Owner"?"an ":"a ")+label+" account. Use the "+(label==="Owner"?"Owner login page":label+" tab")+".";
   sbUser=null;sbProfile=null;sbLoginExpect="";sbRejectedLogin={id:user.id,at:Date.now()};
   state.authPending=false;state.role="guest";state.currentEmail="";clearUserState();state.view=expect==="admin"?"owner-login":"login";
   state.authMsg=msg;state.authMsgKind="error";
   return sb.auth.signOut().catch(function(){}).then(function(){
    render();var _am=document.getElementById("auth-msg");if(_am)_am.scrollIntoView({behavior:"smooth",block:"center"});else window.scrollTo(0,0);
    var pw=document.getElementById("lpass");if(pw)pw.focus();
    return {roleMismatch:true,role:role}});
  }
  state.authPending=false;
  sbProfile=res.data;
  var acc={name:titleCase(sbProfile.name||user.email),role:role,verification:sbProfile.verification_status==="verified"?"Verified":"Pending",
   phone:sbProfile.phone||"",sid:sbProfile.student_id||"",saved:[],alerts:[],
   profile:{phone:sbProfile.phone||"",area:sbProfile.area||"Bashundhara R/A",bio:sbProfile.bio||"",avatar:sbProfile.avatar_url||"",showPhone:!!sbProfile.show_phone,showEmail:!!sbProfile.show_email}};
  state.accounts[user.email]=acc;
  if(role==="admin"){state.role="admin";state.currentEmail=user.email;state.profile=JSON.parse(JSON.stringify(acc.profile));PEOPLE.admin={name:acc.name,initials:initials(acc.name),role:"Admin",badge:"Administrator"}}
  else startSession(role,user.email,acc);
  clearUserState();state.profile=JSON.parse(JSON.stringify(acc.profile));if(role!=="admin"){state.saved=(acc.saved||[]).slice();state.alerts=(acc.alerts||[]).slice()}
  if(role==="admin"){state.pendingLandlords=[];state.pendingTenants=[];state.saved=[];state.alerts=[];state.alertPrices={};state.recent=[];state.compare=[]}
  sbFetchSaved();sbFetchNotifications();sbFetchApplications();sbFetchRentalPosts();if(typeof sbFetchAlerts==="function")sbFetchAlerts();if(typeof sbFetchContactMessages==="function")sbFetchContactMessages();
  if(typeof sbFetchAllUserData==="function")sbFetchAllUserData();
  if(sbRecoveryPending){state.view="reset";render()}
  else if(stayView){state.view=stayView;render();try{history.replaceState(null,"",hashFor(stayView))}catch(err){}}
  else if(!restore)go(role==="admin"?"admin":role);
  else if(pendingInitialView&&requiredRole(pendingInitialView)===role){var pv=pendingInitialView;pendingInitialView="";state.loadingView="";go(pv)}
  else{pendingInitialView="";state.loadingView="";state.view="home";render()}
  if(expect&&!restore)toast(role==="admin"?"Welcome, Owner.":
   role==="landlord"?"Welcome back.":
   "Welcome back.");
  return sbProfile;
 }).catch(function(err){state.authPending=false;sbUser=null;sbProfile=null;state.role="guest";state.currentEmail="";clearUserState();
  state.authMsg="Could not load your profile. Please log in again.";state.authMsgKind="error";state.view="login";render();
  sbError(err,"Could not load your profile.");return null});
 var done=function(){if(sbLoadFlight===flight)sbLoadFlight=null};
 flight.promise.then(done,done);
 return flight.promise;
}
function sbFetchSaved(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return;
 sb.from("saved").select("property_id").eq("student_id",sbUser.id).then(function(res){if(!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.saved=res.data.map(function(r){return r.property_id});render();
 }).catch(function(){});
}
function sbFetchNotifications(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return;
 sb.from("notifications").select("*").eq("user_id",sbUser.id).order("created_at",{ascending:false}).limit(50).then(function(res){if(!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.notifs=res.data.map(function(n){var t=String(n.title||"").toLowerCase();
   var go=t.indexOf("roommate")>-1?"roommates":t.indexOf("message")>-1||t.indexOf("viewing")>-1?"messages":
    t.indexOf("application")>-1?(state.role==="student"?"student-apps":"landlord-requests"):
    t.indexOf("rental post")>-1?(state.role==="admin"?"admin-verify":"student-post"):
    t.indexOf("maintenance")>-1?(state.role==="student"?"student-rental":"landlord-tenants"):
    t.indexOf("payment")>-1?(state.role==="student"?"student-rental":"landlord-tenants"):
    t.indexOf("offer")>-1?"wanted":t.indexOf("verification")>-1?"profile":"notifications";
   return{id:n.id,to:state.role,user:me().name,userId:sbUser.id,senderId:n.sender_id||"",senderName:n.sender_name||(n.is_system?"UIU Rent (system)":""),isSystem:!!n.is_system,icon:"🔔",kind:n.title,text:n.body,time:new Date(n.created_at).toLocaleDateString("en-GB"),read:!!n.is_read,go:go}});
  render();
 }).catch(function(){});
}
function sbFetchApplications(){
 if(!sbUser||!sbProfile)return Promise.resolve();
 var forUser=sbUser.id;
 setDataLoading("applications",true);
 var q=sb.from("applications").select("*, properties(title,owner_id,rent,deposit,area,type,owner_name)").order("created_at",{ascending:false});
 q=(sbProfile.role==="landlord"?q.eq("owner_id",sbUser.id):sbProfile.role==="admin"?q:q.eq("student_id",sbUser.id));
 return q.then(function(res){
  if(!sbUser||sbUser.id!==forUser)return;
  setDataLoading("applications",false);
  if(res.error)throw res.error;
  state.applications=(res.data||[]).map(function(a){
   var l=LISTINGS.find(function(x){return x.backendId===a.property_id});
   return{id:a.id,backendId:a.id,listingId:a.property_id,propertyTitle:(a.properties&&a.properties.title)||(l?l.name:"Rental (no longer listed)"),agreedRent:Number(a.agreed_rent||(a.properties&&a.properties.rent)||(l?l.price:0))||0,price:Number(a.agreed_rent||(a.properties&&a.properties.rent)||0)||0,deposit:Number((a.properties&&a.properties.deposit)||(l?l.deposit:0))||0,area:(a.properties&&a.properties.area)||(l?l.area:""),landlord:(a.properties&&a.properties.owner_name)||(l?l.landlord:"Landlord"),student:a.student_name||"Student",sid:a.student_id_text||"",dept:a.department||"",phone:a.phone||"",
    submitted:new Date(a.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),
    moveIn:a.move_in_date?new Date(a.move_in_date).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"Flexible",
    status:a.status==="approved"?"Approved":a.status==="rejected"?"Rejected":a.status==="under_review"?"Under Review":a.status==="cancelled"?"Cancelled":"Pending",
    msg:a.message||"",reason:a.reject_reason||"",confirmed:!!a.confirmed,ownerId:a.owner_id||"",ownerEmail:a.owner_id||"",studentEmail:a.student_id,studentId:a.student_id,propertyBackendId:a.property_id};
  });
  render();
 }).catch(function(err){setDataLoading("applications",false);render();sbError(err,"Could not load applications.")});
}
function sbFetchRentalPosts(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser||!sbProfile)return;
 var q=sb.from("rental_posts").select("id,student_id,student_name,title,description,rent,location,area,type,lat,lng,distance_km,facilities,photos,status,reject_reason,reviewed_by,listing_id,created_at,updated_at").order("created_at",{ascending:false});
 if(sbProfile.role!=="admin")q=q.eq("student_id",sbUser.id);
 q.then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.rentalPosts=res.data.map(function(r){return{id:r.id,backendId:r.id,student:r.student_name||"Student",title:r.title,desc:r.description||"",
   rent:Number(r.rent)||0,location:r.location||"",area:r.area||"",dist:Number(r.distance_km)||1,cat:r.type||"Shared",
   fac:Array.isArray(r.facilities)?r.facilities:[],lat:r.lat,lng:r.lng,photos:Array.isArray(r.photos)&&r.photos.length?r.photos:[IMGS.single],
   verifyImg:"private",status:r.status==="accepted"?"Accepted":r.status==="rejected"?"Rejected":"Pending",
   studentId:r.student_id,reason:r.reject_reason||"",submitted:new Date(r.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),listingId:r.listing_id||0,reviewerEmail:""}});
  render();
 }).catch(function(){});
}
function sbNotify(userId,title,body){
 if(!sbReady()||!userId)return Promise.resolve();
 return sb.from("notifications").insert({user_id:userId,sender_id:sbUser?sbUser.id:null,title:title,body:body}).then(function(){},function(){});
}
function sbDataUrlBlob(dataUrl){
 var parts=String(dataUrl).split(","),mime=(parts[0].match(/:(.*?);/)||[])[1]||"image/jpeg";
 var bin=atob(parts[1]||""),arr=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
 return new Blob([arr],{type:mime});
}
function sbUploadPhoto(dataUrl,bucket){
 if(!sbReady()||!sbUser||!dataUrl||String(dataUrl).indexOf("data:")!==0)return Promise.resolve(dataUrl||"");
 var path=sbUser.id+"/"+Date.now()+"-"+Math.random().toString(36).slice(2,8)+".jpg";
 return sb.storage.from(bucket).upload(path,sbDataUrlBlob(dataUrl),{contentType:"image/jpeg",upsert:false}).then(function(res){
  if(res.error)throw res.error;
  if(bucket==="property-photos"){
   var pub=sb.storage.from(bucket).getPublicUrl(path);
   return (pub&&pub.data&&pub.data.publicUrl)||path;
  }
  return path;
 });
}
function sbSaveAvatar(dataUrl){
 var prev=state.profile.avatar||"";
 state.profile.avatar=dataUrl;render();toast("Uploading profile picture…");
 return sbUploadPhoto(dataUrl,"property-photos").then(function(url){
  if(!url)throw new Error("Upload failed.");
  return sb.from("profiles").update({avatar_url:url}).eq("id",sbUser.id)
   .then(function(res){if(res.error)throw res.error;return url});
 }).then(function(url){
  state.profile.avatar=url;
  if(sbProfile)sbProfile.avatar_url=url;
  if(sbProfiles[sbUser.id])sbProfiles[sbUser.id].avatar=url;
  syncSession();render();toast("Profile picture saved.");
 }).catch(function(err){
  state.profile.avatar=prev;render();
  sbError(err,"Could not save profile picture. Please try again.");
 });
}
function sbVal(id){var el=document.getElementById(id);return el?el.value.trim():""}
function sbStop(e){e.preventDefault();e.stopPropagation();if(e.stopImmediatePropagation)e.stopImmediatePropagation()}
document.addEventListener("submit",function(e){
 if(!sbReady())return;
 var f=e.target.closest&&e.target.closest("[data-form]");if(!f)return;
 var kind=f.dataset.form;
 if(kind==="register"){
  sbStop(e);
  var role=state.regRole==="landlord"?"landlord":"student";
  var name=sbVal("rname"),email=sbVal("remail").toLowerCase(),phone=sbVal("rphone");
  var pass=document.getElementById("rpass").value,pass2=document.getElementById("rpass2").value;
  clearFieldErrors();
  var bad=false;
  if(name.length<3){fieldError("rname","Enter your full name.",true);bad=true}
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){fieldError("remail","Enter a valid email address.",true);bad=true}
  if(phone.replace(/\D/g,"").length<10){fieldError("rphone","Enter a valid phone number.",true);bad=true}
  if(role==="student"&&!/^\d{10,11}$/.test(sbVal("rsid").replace(/[\s-]/g,""))){fieldError("rsid","Enter your 10–11 digit UIU student ID, e.g. 0112420545.",true);bad=true}
  if(role==="landlord"&&!sbVal("rown")){fieldError("rown","Enter your property area or ownership information.",true);bad=true}
  if(pass.length<8||!/[A-Za-z]/.test(pass)||!/\d/.test(pass)){fieldError("rpass","Use 8+ characters with a letter and a number.",true);bad=true}
  if(pass!==pass2){fieldError("rpass2","Passwords do not match.",true);bad=true}
  if(bad)return;
  sb.auth.signUp({email:email,password:pass,options:{data:{name:name,role:role,phone:phone,student_id:sbVal("rsid")||null,ownership_info:sbVal("rown")||null},emailRedirectTo:location.origin+location.pathname}}).then(function(res){
   if(res.error)throw res.error;
   var user=res.data&&res.data.user;
   if(!user||!res.data.session){state.authMsg="Account created. Please check your email to confirm, then log in.";state.authMsgKind="success";state.loginChoice=role;state.view="login";render();window.scrollTo(0,0);return}
   return sb.from("profiles").upsert({id:user.id,role:role,name:name,phone:phone,student_id:sbVal("rsid")||null,ownership_info:sbVal("rown")||null,verification_status:"pending"}).then(function(r2){
    if(r2.error)throw r2.error;
    return sbLoadProfile(user,false).then(function(){toast("Registration successful. Your account is pending verification.")});
   });
  }).catch(function(err){fieldError("remail",(err&&err.message)||"Registration failed.")});
 }
 else if(kind==="login"){
  sbStop(e);
  var lemail=sbVal("lemail").toLowerCase(),lpass=document.getElementById("lpass").value;
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lemail))return fieldError("lemail","Enter a valid email address.");
  if(!lpass)return fieldError("lpass","Enter your password.");
  clearFieldErrors();
  sbLoginExpect=state.loginChoice==="owner"?"admin":state.loginChoice==="landlord"?"landlord":"student";
  sb.auth.signInWithPassword({email:lemail,password:lpass}).then(function(res){
   if(res.error)throw res.error;
   return sbLoadProfile(res.data.user,false,sbLoginExpect);
  }).then(function(){sbLoginExpect=""})
  .catch(function(err){sbLoginExpect="";var m=String((err&&err.message)||"");
   if(/confirm/i.test(m))fieldError("lemail","Please confirm your email first — check your inbox for the confirmation link.");
   else if(/fetch|network|failed/i.test(m))fieldError("lemail","Network problem. Check your connection and try again.");
   else fieldError("lpass","Incorrect email or password.")});
 }
 else if(kind==="forgot"){
  sbStop(e);
  var femail=sbVal("femail").toLowerCase();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(femail))return fieldError("femail","Enter a valid email address.");
  sb.auth.resetPasswordForEmail(femail,{redirectTo:location.origin+location.pathname}).then(function(res){
   if(res.error)throw res.error;
   state.forgotEmail=femail;
   state.authMsg="If an account exists for "+femail+", a password reset email has been sent.";
   state.authMsgKind="success";render();
  }).catch(function(err){sbError(err,"Could not send reset email.")});
 }
 else if(kind==="apply"&&sbUser){
  var l=listing(state.detailId);if(!l||!l.backendId)return;
  sbStop(e);
  if(!sbVal("asid"))return fieldError("asid","Enter your UIU student ID.");
  if(sbVal("aphone").replace(/\D/g,"").length<10)return fieldError("aphone","Enter a valid phone number.");
  if(!l.ownerId)return toast("This listing has no owner account yet, so applications are not available.");
  if(l.status!=="Published")return toast("This listing is not accepting applications right now.");
  if(!sbVal("amove"))return fieldError("amove","Choose your preferred move-in date.");
  if(new Date(sbVal("amove"))<new Date(new Date().toDateString()))return fieldError("amove","Move-in date cannot be in the past.");
  var activeApp=state.applications.find(function(a){return idEq(a.listingId,l.id)&&["Pending","Under Review","Approved"].indexOf(a.status)>-1});
   if(activeApp)return toast("You already applied for this listing — see My Applications for its status.");
   var existingApp=state.applications.find(function(a){return idEq(a.listingId,l.id)&&(a.status==="Rejected"||a.status==="Cancelled")});
  var appPayload={student_id:sbUser.id,property_id:l.backendId,owner_id:l.ownerId||null,
   student_name:PEOPLE.student.name,student_id_text:sbVal("asid"),department:sbVal("adept"),phone:sbVal("aphone"),
   move_in_date:sbVal("amove"),message:sbVal("amsg"),status:"pending",confirmed:false,reject_reason:null};
  (existingApp&&existingApp.backendId?sb.from("applications").update(appPayload).eq("id",existingApp.backendId)
   :sb.from("applications").insert(appPayload)).then(function(res){
   if(res.error)throw res.error;
   sbNotify(l.ownerId,"Rental application",PEOPLE.student.name+" applied for "+l.name+".");
   if(l.ownerId&&typeof sbGetOrCreateConv==="function"){
    sbGetOrCreateConv(sbUser.id,l.ownerId,l.backendId,l.name+" · Landlord: "+l.landlord)
    .then(function(conv){return sb.from("messages").insert({conversation_id:conv.id,sender_id:sbUser.id,
     body:"Hi "+l.landlord+", I just applied for “"+l.name+"”."})})
    .then(function(){sbFetchConversations()},function(){});
   }
   closeModal();sbFetchApplications();go("student-apps");toast("Application submitted successfully.");
  }).catch(function(err){if(err&&/duplicate|unique/i.test(String(err.message||"")+" "+(err.code||"")))toast("You already applied for this listing — see My Applications for its status.");else sbError(err,"Could not submit application.")});
 }
 else if(kind==="post-property"&&sbUser){
  sbStop(e);
  var area=sbVal("parea"),coords={lat:parseFloat(sbVal("plat")),lng:parseFloat(sbVal("plng"))};
  if(!isFinite(coords.lat)||!isFinite(coords.lng))coords=AREA_COORDS[area]||UIU_COORDS;
  var payload={owner_id:sbUser.id,owner_name:me().name,
   title:sbVal("pname"),description:sbVal("pdesc"),rent:parseInt(sbVal("prent"),10)||0,deposit:parseInt(sbVal("pdep"),10)||0,
   extra:sbVal("pextra"),type:sbVal("pcat"),area:area,address:sbVal("plocation"),lat:coords.lat,lng:coords.lng,
   beds:parseInt(sbVal("pbeds"),10)||1,baths:parseInt(sbVal("pbaths"),10)||1,
   facilities:sbVal("pfac").split(",").map(function(x){return x.trim()}).filter(Boolean),
   rules:sbVal("prules").split(",").map(function(x){return x.trim()}).filter(Boolean),
   contact:sbVal("pcontact"),available_from:sbVal("pavail")||null,
   status:sbVal("pavailability")==="Available"?"pending":"paused"};
  if(!payload.title||!payload.description||!(payload.rent>0))return toast("Please complete all required property fields.");
  if(payload.deposit<0)return toast("Deposit cannot be negative.");
  if(payload.deposit>payload.rent*2&&!f.dataset.depositWarned){f.dataset.depositWarned="1";fieldError("pdep","Deposit is more than 2 months' rent — students may not apply. Tap submit again to keep it.");return}
  if(coords.lat<-90||coords.lat>90||coords.lng<-180||coords.lng>180){fieldError("plat","Latitude/longitude are out of range.");return}
   disableSubmit(f);
  sbUploadPhoto(state.propImg,"property-photos").then(function(url){
   if(url)payload.photos=[url];
   var edited=state.editListing?listing(state.editListing):null;
   if(edited){payload.owner_id=edited.ownerId||payload.owner_id;payload.owner_name=edited.landlord||payload.owner_name;
    if(!url&&edited.gallery)payload.photos=edited.gallery;
    if(!payload.contact)delete payload.contact; /* keep stored contact, never overwrite with placeholder */
    if(state.role!=="admin"&&edited.status==="Published")payload.status="pending";
    if(!payload.available_from&&edited.opens&&edited.opens!=="Now")payload.available_from=new Date(edited.opens).toISOString().slice(0,10)}
   var q=edited&&edited.backendId?sb.from("properties").update(payload).eq("id",edited.backendId):sb.from("properties").insert(payload);
   return q.then(function(res){if(res.error)throw res.error});
  }).then(function(){
   var wasEdit=!!state.editListing;state.propImg="";state.editListing=0;
   clearSnap(["pname","pdesc","plocation","prent","pdist","plat","plng","pdep","pfac","pextra","prules","pavail"]);noSnapNextRender=true;
   return Promise.all([sbFetchProperties(),sbFetchOwnProperties()]).then(function(){render();
   toast(wasEdit?"Property updated — sent for owner approval again.":"Property submitted for owner approval. It will appear in Explore after the owner approves.")});
  }).catch(function(err){enableSubmit(f);sbError(err,"Could not save property.")});
 }
 else if(kind==="student-rental-post"&&sbUser){
  if(!draftPhotos.length||!draftVerify)return;
  if(sbVal("sr-title").length<5||sbVal("sr-desc").length<15||!(parseInt(sbVal("sr-rent"),10)>0)||!sbVal("sr-location"))return;
  sbStop(e);
  var srArea=sbVal("sr-area"),srCoords={lat:parseFloat(sbVal("sr-lat")),lng:parseFloat(sbVal("sr-lng"))};
  if(!isFinite(srCoords.lat)||!isFinite(srCoords.lng))srCoords=AREA_COORDS[srArea]||UIU_COORDS;
  Promise.all(draftPhotos.slice(0,6).map(function(src){return sbUploadPhoto(src,"property-photos")}))
  .then(function(urls){
   return sbUploadPhoto(draftVerify,"verification-docs").then(function(verifyPath){
    return sb.from("rental_posts").insert({student_id:sbUser.id,student_name:PEOPLE.student.name,
     title:sbVal("sr-title"),description:sbVal("sr-desc"),rent:parseInt(sbVal("sr-rent"),10)||0,
     location:sbVal("sr-location"),area:srArea,type:sbVal("sr-cat"),lat:srCoords.lat,lng:srCoords.lng,
     distance_km:parseFloat(sbVal("sr-dist"))||null,
     facilities:sbVal("sr-fac").split(",").map(function(x){return x.trim()}).filter(Boolean),
     photos:urls,verification_photo:verifyPath,status:"pending"}).then(function(res){if(res.error)throw res.error});
   });
  }).then(function(){
   draftPhotos=[];draftVerify="";rentalMsg="Rental post submitted successfully. It is now Pending — the UIU Rent team will check it before publishing.";
   sbFetchRentalPosts();render();
  }).catch(function(err){rentalFormError((err&&err.message)||"Could not submit rental post.")});
 }
 else if(kind==="chat"&&sbUser){
  var conv=state.convs.find(function(c){return idEq(c.id,state.convSel)})||myConvs()[0];
  var text=sbVal("chat-input");if(!conv||!text||!conv.backendId)return;
  sbStop(e);
  sb.from("messages").insert({conversation_id:conv.backendId,sender_id:sbUser.id,body:text}).then(function(res){
   if(res.error)throw res.error;
   var otherId=state.role==="student"?conv.landlordId:conv.studentId;
   if(otherId)sbNotify(otherId,"New message",me().name+" sent you a private message.");
   return sbFetchConversations();
  }).then(function(){clearSnap(["chat-input"]);state.chatDraft="";render();toast("Message sent.")}).catch(function(err){sbError(err,"Could not send message.")});
 }
},true);
document.addEventListener("click",function(e){
 if(!sbReady())return;
 var t=e.target.closest&&e.target.closest("[data-save],[data-action='sign-out'],[data-app-accept],[data-app-review],[data-rental-accept]");
 if(!t)return;
 var d=t.dataset;
 if(d.action==="sign-out"&&sbUser){
  sbStop(e);closeModal();
  sb.auth.signOut().then(function(){sbUser=null;sbProfile=null;logout()}).catch(function(){sbUser=null;sbProfile=null;logout()});
  return;
 }
 if(d.save&&sbUser){
  var l=listing(d.save);if(!l||!l.backendId)return;
  var wasSaved=hasId(state.saved,l.id);
  setTimeout(function(){
   var q=wasSaved?sb.from("saved").delete().eq("student_id",sbUser.id).eq("property_id",l.backendId)
    :sb.from("saved").insert({student_id:sbUser.id,property_id:l.backendId});
   q.then(function(res){if(res.error)sbError(res.error,"Could not update saved rentals.")});
  },0);
  return;
 }
 if((d.appAccept||d.appReview)&&sbUser){
  var app=state.applications.find(function(a){return String(a.id)===String(d.appAccept||d.appReview)});
  if(!app||!app.backendId)return;
  sbStop(e);
  var status=d.appAccept?"approved":"under_review";
  sb.from("applications").update({status:status}).eq("id",app.backendId)
   .in("status",["pending","under_review"]).select("id").then(function(res){
    if(res.error)throw res.error;
    if(!res.data||!res.data.length){toast("This application was already decided.");sbFetchApplications();return}
    sbNotify(app.studentId||app.studentEmail,"Application update","Your application status is now "+status.replace("_"," ")+".");
    app.status=d.appAccept?"Approved":"Under Review";render();sbFetchApplications();
    toast(d.appAccept?"Application approved.":"Application marked under review.");
   }).catch(function(err){sbError(err,"Could not update application.");sbFetchApplications()});
  return;
 }
 if(d.rentalAccept&&sbUser){
  var post=rentalPosts().find(function(r){return String(r.id)===String(d.rentalAccept)});
  if(!post||!post.backendId)return;
  sbStop(e);
  if(state.role!=="admin"){toast("Only the site owner can verify rental posts.");return}
  if(post.status!=="Pending"){toast("This rental post was already "+post.status.toLowerCase()+".");return}
   t.disabled=true;
   sb.rpc("accept_rental_post",{p_post_id:post.backendId})
   .then(function(res){
    if(res.error)throw res.error;
    post.status="Accepted";post.listingId=res.data;
    if(post.studentId)sbNotify(post.studentId,"Rental post accepted","Your rental post \u201c"+post.title+"\u201d was approved and is now live (posted by student).");
    return Promise.all([sbFetchProperties(),sbFetchRentalPosts()]);
   }).then(function(){render();toast("Accepted — now live in Explore Rentals (posted by student).")})
   .catch(function(err){t.disabled=false;sbError(err,"Could not publish rental post.");sbFetchRentalPosts()});
  }
},true);
document.addEventListener("submit",function(e){
 if(!sbReady()||!sbUser)return;
 var f=e.target.closest&&e.target.closest("[data-form='reject-app'],[data-form='reject-rental-post']");
 if(!f)return;
 var id=f.dataset.id;
 if(f.dataset.form==="reject-app"){
  var app=state.applications.find(function(a){return String(a.id)===String(id)});
  if(!app||!app.backendId)return;
  var appReason=sbVal("rreason2");
  sbStop(e);
  if(!appReason){fieldError("rreason2","Write a rejection reason — the student will see it.");return}
  sb.from("applications").update({status:"rejected",reject_reason:appReason}).eq("id",app.backendId)
   .in("status",["pending","under_review"]).select("id")
   .then(function(res){if(res.error)throw res.error;
    if(!res.data||!res.data.length){toast("This application was already decided.");closeModal();sbFetchApplications();return}
    app.status="Rejected";app.reason=appReason;closeModal();render();
    sbNotify(app.studentId||app.studentEmail,"Application update","Your application was not approved. Reason: "+appReason);
    toast("Application rejected — the student was notified with your reason.");sbFetchApplications();})
   .catch(function(err){sbError(err,"Could not reject application.");sbFetchApplications()});
 }else{
  var post=rentalPosts().find(function(r){return String(r.id)===String(id)});
  if(!post||!post.backendId)return;
  var postReason=sbVal("sr-reject-reason");
  sbStop(e);
  if(state.role!=="admin"){toast("Only the site owner can reject rental posts.");return}
  if(!postReason){fieldError("sr-reject-reason","Write a rejection reason — the student will see it.");return}
  sb.from("rental_posts").update({status:"rejected",reject_reason:postReason,reviewed_by:sbUser.id})
   .eq("id",post.backendId).eq("status","pending").select("id")
   .then(function(res){if(res.error)throw res.error;
    if(!res.data||!res.data.length){toast("This rental post was already reviewed.");closeModal();sbFetchRentalPosts();return}
    post.status="Rejected";post.reason=postReason;closeModal();render();
    if(post.studentId)sbNotify(post.studentId,"Rental post update","Your rental post was not approved. Reason: "+postReason);
    toast("Rental post rejected — the student was notified with your reason.");sbFetchRentalPosts();})
   .catch(function(err){sbError(err,"Could not reject rental post.");sbFetchRentalPosts()});
 }
},true);
/* ================= Backend phase 2: community, roommates, wanted,
   reports, maintenance, ratings/feedback, conversations, admin, payments.
   Backend mode only; demo mode keeps the local handlers above. Empty tables
   show honest empty states — no seed rows are invented. ================= */
var sbProfiles={},sbAdminCounts=null,sbPublicLoaded=false;
function sbNumId(uuid){return uuid} /* legacy: IDs are UUID strings now */
function sbDate(ts){return ts?new Date(ts).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):""}
function sbProfileOf(id){return sbProfiles[id]||{name:"UIU Rent user",role:"student",verified:false,avatar:""}}
function sbRoleLabel(role){return role==="admin"?"Admin":role==="landlord"?"Landlord":"Student"}
function sbFetchProfiles(){
 var forUser=sbUser?sbUser.id:"";
 if(!sb)return Promise.resolve();
 var isAdmin=sbProfile&&sbProfile.role==="admin";
 var src=isAdmin?sb.from("profiles").select("id,name,role,verification_status,area,phone,student_id,ownership_info,avatar_url,created_at")
  :sb.from("public_profiles").select("id,name,role,verification_status,area,avatar_url");
 return src.then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  res.data.forEach(function(p){sbProfiles[p.id]={name:p.name||"UIU Rent user",role:p.role,verified:p.verification_status==="verified",area:p.area||"",phone:p.phone||"",sid:p.student_id||"",own:p.ownership_info||"",vstatus:p.verification_status,avatar:p.avatar_url||""}});
  if(sbProfile&&sbProfile.role==="admin"){
   sbAdminCounts={students:res.data.filter(function(p){return p.role==="student"}).length,
    landlords:res.data.filter(function(p){return p.role==="landlord"}).length,
    admins:res.data.filter(function(p){return p.role==="admin"}).length};
   state.pendingLandlords=res.data.filter(function(p){return p.role==="landlord"&&p.verification_status==="pending"})
    .map(function(p){return{id:p.id,backendId:p.id,name:p.name||"Landlord",area:p.area||"Near UIU",dist:1.0,
     property:p.ownership_info||"Property near UIU",phone:maskPhone(p.phone||""),docs:["Check ownership / legitimacy documents","Check proximity to UIU"],status:"Pending"}});
   state.pendingTenants=res.data.filter(function(p){return p.role==="student"&&p.verification_status==="pending"})
    .map(function(p){return{id:p.id,backendId:p.id,name:p.name||"Student",sid:maskId(p.student_id||"—"),dept:"UIU",batch:"—",area:p.area||"Near UIU",status:"Pending"}});
  }
 }).catch(function(){});
}
function sbFetchCommunity(){
 var forUser=sbUser?sbUser.id:"";
 if(!sb)return Promise.resolve();
 return Promise.all([
  sb.from("community_posts").select("*").order("created_at",{ascending:false}).limit(100),
  sb.from("community_comments").select("*").order("created_at",{ascending:false}).limit(500),
  sb.from("community_likes").select("*").limit(1000)
 ]).then(function(rs){if(forUser&&!sbSameUser(forUser))return;
  if(rs[0].error)throw rs[0].error;
  var comments=rs[1].error?[]:(rs[1].data||[]).slice().reverse(),likes=rs[2].error?[]:(rs[2].data||[]);
  state.postsTruncated=(rs[0].data||[]).length>=100;
  state.posts=(rs[0].data||[]).map(function(p){
   var author=sbProfileOf(p.author_id),pl=likes.filter(function(x){return x.post_id===p.id});
   return{id:p.id,backendId:p.id,authorId:p.author_id,author:author.name,initials:initials(author.name),
    authorRole:sbRoleLabel(author.role),verified:author.verified,avatar:author.avatar||"",type:p.type||"General discussion",
    time:sbDate(p.created_at),text:p.body+(p.area?" ("+p.area+")":""),
    likes:pl.length,liked:!!(sbUser&&pl.some(function(x){return x.user_id===sbUser.id})),
    comments:comments.filter(function(c){return c.post_id===p.id}).map(function(c){
     var ca=sbProfileOf(c.author_id);return{who:ca.name,role:sbRoleLabel(ca.role),text:c.body,avatar:ca.avatar||"",mine:!!(sbUser&&c.author_id===sbUser.id)}}),
    mine:!!(sbUser&&p.author_id===sbUser.id)};
  });
  if(state.view==="community"||state.view==="admin-moderate")render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.posts=[]*/;if(state.view==="community")render()});
}
function sbFetchRoommates(){
 var forUser=sbUser?sbUser.id:"";
 if(!sb)return Promise.resolve();
 return sb.from("roommate_profiles").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.roommates=(res.data||[]).map(function(r){
   var p=sbProfileOf(r.student_id);
   return{id:r.id,backendId:r.id,studentId:r.student_id,name:p.name,initials:initials(p.name),verified:p.verified,
    photo:r.photo_url||"",avatar:p.avatar||"",
    status:r.status==="pending"?"Pending":r.status==="rejected"?"Rejected":"Approved",
    reason:r.rejection_reason||"",
    budget:r.budget||"—",area:r.area||"—",type:r.type||"—",updatedAt:r.updated_at||r.created_at||"",
    moveIn:r.move_in?(/\d{4}-\d{2}-\d{2}/.test(r.move_in)?sbDate(r.move_in):r.move_in):"Flexible",
    moveInRaw:r.move_in||"",
    need:r.roommates_needed||1,study:r.study_routine||"—",clean:r.cleanliness||"—",smoke:r.smoking||"—",
    about:r.about||"",mine:!!(sbUser&&r.student_id===sbUser.id)};
  });
  if(state.view==="roommates"||state.view.indexOf("admin")===0)render();
 }).catch(function(err){if(state.view==="roommates"||state.view.indexOf("admin")===0){toast("Could not load roommate posts. Please retry.");render()}});
}
function sbFetchWanted(){
 var forUser=sbUser?sbUser.id:"";
 if(!sb)return Promise.resolve();
 return sb.from("wanted_posts").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.wanted=(res.data||[]).map(function(w){
   var p=sbProfileOf(w.student_id);
   return{id:w.id,backendId:w.id,authorId:w.student_id,author:p.name,initials:initials(p.name),verified:p.verified,avatar:p.avatar||"",
    title:w.title,budget:w.budget||"—",area:w.area||"Near UIU",type:w.type||"Shared",moveIn:w.move_in||"Flexible",
    need:w.roommates_needed||0,prefs:w.preferences||"",
    status:w.status==="closed"?"Closed":w.status==="paused"?"Paused":"Open",
    mine:!!(sbUser&&w.student_id===sbUser.id)};
  });
  if(state.view==="wanted")render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.wanted=[]*/;if(state.view==="wanted")render()});
}
function sbFetchRatings(){
 var forUser=sbUser?sbUser.id:"";
 if(!sb)return Promise.resolve();
 return sb.from("ratings").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.ratings=(res.data||[]).map(function(r){
   var l=LISTINGS.find(function(x){return x.backendId===r.property_id});
   return{id:r.id,backendId:r.id,listingId:r.property_id||0,user:sbProfileOf(r.from_user).name,
    property:r.property_stars,owner:r.owner_stars,comment:r.comment||"",time:sbDate(r.created_at)};
  });
  if(["home","explore","detail","admin-feedback"].indexOf(state.view)>-1)render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.ratings=[]*/});
}
function sbFetchPublic(){
 if(!sbReady())return Promise.resolve();
 return sbFetchProfiles().then(function(){
  return Promise.all([sbFetchCommunity(),sbFetchRoommates(),sbFetchWanted(),sbFetchRatings()]);
 }).then(function(){sbPublicLoaded=true});
}
function sbFetchConversations(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("conversations").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  var convs=res.data||[];
  if(!convs.length){state.convs=[];if(state.view==="messages")render();return}
  return sb.from("messages").select("*").in("conversation_id",convs.map(function(c){return c.id}))
   .order("created_at",{ascending:false}).limit(1000).then(function(mr){
    var msgs=mr.error?[]:(mr.data||[]).slice().reverse();
    state.convs=convs.map(function(c){
     var student=sbProfileOf(c.student_id),landlord=sbProfileOf(c.landlord_id);
     var l=LISTINGS.find(function(x){return x.backendId===c.property_id});
     var cm=msgs.filter(function(m){return m.conversation_id===c.id});
     return{id:c.id,backendId:c.id,studentId:c.student_id,landlordId:c.landlord_id,
      userName:student.name,ownerName:landlord.name,studentAvatar:student.avatar||"",ownerAvatar:landlord.avatar||"",
      context:c.context||(l?l.name+" · Landlord: "+landlord.name:"UIU Rent chat"),
      listingId:c.property_id||0,
      msgs:cm.map(function(m){var fromStudent=m.sender_id===c.student_id;
       return{who:fromStudent?student.name:landlord.name,role:fromStudent?"student":"landlord",
        time:sbDate(m.created_at),text:m.body}}),
      lastAt:cm.length?cm[cm.length-1].created_at:c.created_at,
      unread:{student:cm.filter(function(m){return !m.is_read&&m.sender_id===c.landlord_id}).length,
              landlord:cm.filter(function(m){return !m.is_read&&m.sender_id===c.student_id}).length}};
    });
    state.convs.sort(function(a,b){return String(b.lastAt||"").localeCompare(String(a.lastAt||""))});
    if(!state.convs.some(function(c){return idEq(c.id,state.convSel)})&&state.convs.length)state.convSel=state.convs[0].id;
    render();
   });
 }).catch(function(err){sbError(err,"Could not load your inbox.")});
}
function sbGetOrCreateConv(studentId,landlordId,propertyId,context){
 var q=sb.from("conversations").select("*").eq("student_id",studentId).eq("landlord_id",landlordId);
 q=propertyId?q.eq("property_id",propertyId):q.is("property_id",null);
 return q.limit(1).then(function(res){
  if(res.error)throw res.error;
  if(res.data&&res.data.length)return res.data[0];
  return sb.from("conversations").insert({student_id:studentId,landlord_id:landlordId,
   property_id:propertyId||null,context:context}).select().single()
   .then(function(r2){if(r2.error)throw r2.error;return r2.data});
 });
}
function sbFetchMaintenance(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("maintenance_requests").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.maint=(res.data||[]).map(function(m){
   var l=LISTINGS.find(function(x){return x.backendId===m.property_id});
   var notes=Array.isArray(m.notes)?m.notes.slice():[];
   if(m.description&&notes.indexOf(m.description)<0)notes.unshift(m.description);
   if(!notes.length)notes=["Submitted by tenant"];
   return{id:m.id,backendId:m.id,issue:m.issue,cat:m.category||"General",priority:m.priority||"Normal",
    photo:(m.photo&&/^https:\/\//.test(m.photo))?m.photo:"",photoPath:m.photo||"",property:l?l.name:"My rental",tenant:sbProfileOf(m.student_id).name,
    studentId:m.student_id,ownerId:m.owner_id,updated:sbDate(m.updated_at||m.created_at),
    status:m.status==="in_progress"?"In Progress":m.status==="resolved"?"Resolved":m.status==="rejected"?"Rejected":"Pending",
    notes:notes};
  });
  render();
  state.maint.forEach(function(mm){if(mm.photoPath&&!/^https:\/\//.test(mm.photoPath)&&sb.storage)
   sb.storage.from("maintenance-photos").createSignedUrl(mm.photoPath.replace(/^maintenance-photos\//,""),300)
    .then(function(r){if(r&&r.data&&r.data.signedUrl&&sbSameUser(forUser)){mm.photo=r.data.signedUrl;render()}},function(){})});
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.maint=[]*/});
}
function sbFetchPayments(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("payments").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.payments=(res.data||[]).map(function(x){
   var l=LISTINGS.find(function(y){return y.backendId===x.property_id});
   var app=state.applications.find(function(a){return a.backendId===x.application_id})||
    state.applications.find(function(a){return l&&idEq(a.listingId,l.id)});
   return{id:x.id,backendId:x.id,appId:x.application_id||(app?app.id:0),listingId:x.property_id||0,
    ownerEmail:x.owner_id||"",tenant:sbProfileOf(x.student_id).name,
    landlord:l?l.landlord:sbProfileOf(x.owner_id).name,property:l?l.name:"Rental",
    month:monthLabel(x.month||""),monthKey:x.month||"",amount:Number(x.amount)||0,expectedRent:app?agreedRentOf(app):(l?l.price:0),method:x.method||"",ref:x.reference||"",
    date:sbDate(x.created_at),status:x.status==="paid"||x.status==="confirmed"?"Paid":x.status==="refunded"?"Refunded":x.status==="failed"||x.status==="rejected"?"Failed":"Pending"};
  });
  render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.payments=[]*/});
}
function sbFetchReports(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("reports").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.reports=(res.data||[]).map(function(r){
   var p=sbProfileOf(r.reporter_id);
   return{id:r.id,backendId:r.id,target:r.target,by:p.name+" ("+sbRoleLabel(p.role)+")",
    reason:r.reason+(r.details?" — "+r.details:""),
    status:r.status==="resolved"?"Resolved":r.status==="dismissed"?"Dismissed":"Open"};
  });
  if(state.view.indexOf("admin")===0)render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.reports=[]*/});
}
function sbFetchFeedback(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("feedback").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.feedback=(res.data||[]).map(function(f){
   var p=sbProfileOf(f.user_id);
   return{id:f.id,backendId:f.id,from:p.name,role:sbRoleLabel(p.role),
    category:f.category,stars:f.stars,msg:f.body,time:sbDate(f.created_at)};
  });
  if(state.view==="admin-feedback"||state.view==="admin")render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.feedback=[]*/});
}
function sbFetchOffers(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("wanted_offers").select("*").order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error)throw res.error;
  state.offers=(res.data||[]).map(function(o){
   var w=state.wanted.find(function(x){return x.backendId===o.wanted_id});
   return{id:o.id,backendId:o.id,wantedId:o.wanted_id,from:sbProfileOf(o.landlord_id).name,
    landlordId:o.landlord_id,studentId:o.student_id,listing:o.listing_title||"Property offer",
    rent:Number(o.rent)||0,note:o.note||"",
    status:o.status==="approved"?"Approved":o.status==="rejected"?"Rejected":"Pending"};
  });
  if(state.view==="wanted")render();
 }).catch(function(){/* keep last good data; error toast below */toast("Could not refresh data. Showing last loaded data.")/*state.offers=[]*/});
}
function sbFetchRoommateRequests(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser||!sb)return Promise.resolve();
 try{return sb.from("roommate_requests").select("*").or("from_user.eq."+sbUser.id+",to_user.eq."+sbUser.id)
 .order("created_at",{ascending:false}).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.incomingRoom=[];
  res.data.forEach(function(r){
   var rm=state.roommates.find(function(x){return x.backendId===r.roommate_profile_id});
   if(r.from_user===sbUser.id&&rm)state.roomReq[meId()+":"+rm.id]=r.status==="accepted"?"accepted":r.status==="declined"?"declined":"sent";
   if(r.to_user===sbUser.id)state.incomingRoom.push({id:r.id,backendId:r.id,fromUser:r.from_user,
    fromName:sbProfileOf(r.from_user).name,fromAvatar:sbProfileOf(r.from_user).avatar||"",
    status:r.status||"sent",roommateId:r.roommate_profile_id});
  });
  if(state.view==="roommates")render();
 }).catch(function(){})}catch(err){return Promise.resolve()}
}
function sbFetchOwnProperties(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser||!sbProfile||sbProfile.role==="student")return Promise.resolve();
 setDataLoading("ownProperties",true);
 var q=sb.from("properties").select("id,owner_id,owner_name,owner_verified,title,description,rent,deposit,extra,type,area,address,lat,lng,beds,baths,facilities,rules,photos,available_from,featured,status,created_at,updated_at").order("created_at",{ascending:false});
 if(sbProfile.role!=="admin")q=q.eq("owner_id",sbUser.id);
 return q.then(function(res){if(forUser&&!sbSameUser(forUser))return;
  setDataLoading("ownProperties",false);
  if(res.error)throw res.error;
  var mine=(res.data||[]).map(sbMapProperty);
  var others=LISTINGS.filter(function(l){return !mine.some(function(m){return idEq(m.id,l.id)})&&!(sbProfile.role!=="admin"&&l.ownerId===sbUser.id)});
  LISTINGS=mine.concat(others);dedupeListings();ensureListingCoords();render()
 }).catch(function(err){setDataLoading("ownProperties",false);render();sbError(err,"Could not load your properties.")});
}
function sbFetchAllUserData(){
 if(!sbUser)return;
 sbFetchProfiles().then(function(){
  sbFetchBlocks().then(sbFetchConversations);sbFetchMaintenance();sbFetchPayments();sbFetchReports();
  sbFetchFeedback();sbFetchOffers();sbFetchRoommateRequests();sbFetchOwnProperties();
  sbFetchCommunity();sbFetchRoommates();sbFetchWanted();sbFetchRatings();
 });
}
/* ---- backend form actions (capture phase; demo handlers never run) ---- */
document.addEventListener("submit",function(e){
 if(!sbReady()||!sbUser)return;
 var f=e.target.closest&&e.target.closest("[data-form]");if(!f)return;
 var kind=f.dataset.form;
 if(kind==="new-post"){
  if(!requireRoles(["student","landlord","admin"],"post in the community","a Student or Landlord")){sbStop(e);return}
  sbStop(e);
  if(sbVal("nptype")==="Announcement"&&state.role!=="admin"){toast("Only the site owner can post announcements.");return}
  disableSubmit(f);
  sb.from("community_posts").insert({author_id:sbUser.id,type:sbVal("nptype"),body:sbVal("nptext"),area:sbVal("nparea")||null})
  .then(function(res){if(res.error)throw res.error;state.postFilter="All";return sbFetchCommunity()})
  .then(function(){clearSnap(["nptext","nptype","nparea"]);noSnapNextRender=true;render();toast("Posted to the community.")})
  .catch(function(err){enableSubmit(f);sbError(err,"Could not post. Please try again.")});
 }
 else if(kind==="announce"){
  sbStop(e);
  var annText=sbVal("ann");
  sb.from("community_posts").insert({author_id:sbUser.id,type:"Announcement",body:annText})
  .then(function(res){if(res.error)throw res.error;return sbFetchCommunity()})
  .then(function(){
   var rows=Object.keys(sbProfiles).filter(function(id){return id!==sbUser.id})
    .map(function(id){return{user_id:id,sender_id:sbUser.id,title:"Announcement",body:annText}});
   for(var bi=0;bi<rows.length;bi+=50){
    sb.from("notifications").insert(rows.slice(bi,bi+50)).then(function(){},function(){});
   }
   clearSnap(["ann"]);toast("Announcement published to the community.");render();
  }).catch(function(err){sbError(err,"Could not publish announcement.")});
 }
 else if(kind==="comment"){
  if(!requireRoles(["student","landlord","admin"],"comment","a Student or Landlord")){sbStop(e);return}
  var post=state.posts.find(function(p){return idEq(p.id,f.dataset.postid)});
  var ctext=sbVal("comment-"+f.dataset.postid);
  if(!post||!post.backendId||!ctext)return;
  sbStop(e);
  sb.from("community_comments").insert({post_id:post.backendId,author_id:sbUser.id,body:ctext})
  .then(function(res){if(res.error)throw res.error;return sbFetchCommunity()})
  .then(function(){clearSnap(["comment-"+f.dataset.postid]);toast("Comment posted.")})
  .catch(function(err){sbError(err,"Could not post comment.")});
 }
 else if(kind==="edit-post"){
  var ep=state.posts.find(function(p){return idEq(p.id,f.dataset.postid)});
  if(!ep||!ep.backendId)return;
  sbStop(e);
  sb.from("community_posts").update({body:sbVal("eptext").replace(/\s*\([^)]*\)\s*$/,"")}).eq("id",ep.backendId)
  .then(function(res){if(res.error)throw res.error;closeModal();return sbFetchCommunity()})
  .then(function(){toast("Post updated.")})
  .catch(function(err){sbError(err,"Could not update post.")});
 }
 else if(kind==="roommate-profile"){
  if(!requireRoles(["student"],"post your roommate need","a Student")){sbStop(e);return}
  sbStop(e);
  var ownSbRm=state.roommates.find(function(r){return r.mine});
  var rmPhotoSrc=state.roommateImg||(ownSbRm?ownSbRm.photo:"")||state.profile.avatar||"";
  var rmVals={photo:rmPhotoSrc,budget:sbVal("rm-budget"),area:sbVal("rm-area"),type:sbVal("rm-type"),
   moveIn:sbVal("rm-move"),need:parseInt(sbVal("rm-need"),10)||0,study:sbVal("rm-study"),
   clean:sbVal("rm-clean"),smoke:sbVal("rm-smoke"),about:sbVal("rm-about")};
  if(!showFieldErrors(validateRoommateForm(rmVals)))return;
  clearFieldErrors();
  sbUploadPhoto(rmPhotoSrc,"property-photos").then(function(photoUrl){
   return sb.from("roommate_profiles").upsert({student_id:sbUser.id,photo_url:photoUrl||null,
    budget:rmVals.budget,area:rmVals.area,type:rmVals.type,move_in:rmVals.moveIn||null,
    roommates_needed:rmVals.need,study_routine:rmVals.study,cleanliness:rmVals.clean,
    smoking:rmVals.smoke,about:rmVals.about,status:"pending",
    rejection_reason:null,reviewed_by:null,reviewed_at:null},
    {onConflict:"student_id"});
  }).then(function(res){if(res.error)throw res.error;state.roommateImg="";
   Object.keys(sbProfiles).forEach(function(id){if(sbProfiles[id].role==="admin")sbNotify(id,"Roommate post approval",me().name+" posted a roommate need for your approval.")});
   return sbFetchRoommates()})
  .then(function(){toast("Sent for owner approval. It will show after the owner approves.")})
  .catch(function(err){sbError(err,"Could not send roommate post for approval.")});
 }
 else if(kind==="roommate-reject"){
  if(state.role!=="admin"){sbStop(e);toast("Only the site owner can reject roommate posts.");return}
  var rmRejSb=state.roommates.find(function(x){return idEq(x.id,f.dataset.id)});
  if(!rmRejSb||!rmRejSb.backendId)return;
  sbStop(e);
  var rmReasonSb=sbVal("rm-reject-reason");
  if(!rmReasonSb){fieldError("rm-reject-reason","Write a rejection reason — the student will see it.");return}
  var rmRejQ=sb.from("roommate_profiles").update({status:"rejected",rejection_reason:rmReasonSb})
   .eq("id",rmRejSb.backendId).eq("status","pending");
  if(rmRejSb.updatedAt)rmRejQ=rmRejQ.eq("updated_at",rmRejSb.updatedAt);
  rmRejQ.select("id")
  .then(function(res){if(res.error)throw res.error;
   if(!res.data||!res.data.length){toast("This roommate post changed or was already decided — please review again.");closeModal();return sbFetchRoommates()}
   sbNotify(rmRejSb.studentId,"Roommate post rejected","Your roommate post was not approved. Reason: "+rmReasonSb);
   closeModal();return sbFetchRoommates()})
  .then(function(){toast("Roommate post rejected — the student was notified with your reason.")})
  .catch(function(err){sbError(err,"Could not reject roommate post.")});
 }
 else if(kind==="new-wanted"){
  if(!requireRoles(["student"],"post accommodation wanted","a Student")){sbStop(e);return}
  sbStop(e);
  var bwVals={title:sbVal("wtitle"),budget:sbVal("wbudget"),moveIn:sbVal("wmove"),need:parseInt(sbVal("wneed"),10)||0};
  if(!showFieldErrors(validateWantedForm(bwVals)))return;
  clearFieldErrors();disableSubmit(f);
  sb.from("wanted_posts").insert({student_id:sbUser.id,title:bwVals.title,
   budget:"৳ "+bwVals.budget.replace(/^৳\s*/,""),area:sbVal("warea"),type:sbVal("wtype"),
   move_in:new Date(bwVals.moveIn).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}),
   roommates_needed:bwVals.need,preferences:sbVal("wprefs"),status:"open"})
  .then(function(res){if(res.error)throw res.error;return sbFetchWanted()})
  .then(function(){clearSnap(["wtitle","wbudget","wmove","wprefs"]);noSnapNextRender=true;render();toast("Wanted post published — landlords can send you offers.")})
  .catch(function(err){enableSubmit(f);sbError(err,"Could not publish wanted post.")});
 }
 else if(kind==="offer"){
  var w=state.wanted.find(function(x){return idEq(x.id,f.dataset.wanted)});
  if(!w||!w.backendId)return;
  sbStop(e);
  if(w.status!=="Open"){toast("This wanted post is "+w.status.toLowerCase()+" and cannot receive offers.");return}
  if(state.role==="landlord"&&!myListings().length){toast("Add a property first, then you can send offers.");return}
  if(state.role==="landlord"&&!myListings().some(function(l){return l.status==="Published"})){toast("Your listing is pending owner approval — you can send offers after the owner approves it.");return}
  var offerListing=sbVal("olisting"),offerRent=parseInt(sbVal("orent"),10)||0,offerNote=sbVal("onote");
  sb.from("wanted_offers").insert({wanted_id:w.backendId,landlord_id:sbUser.id,student_id:w.authorId,
   listing_title:offerListing,rent:offerRent,note:offerNote,status:"pending"})
  .then(function(res){if(res.error)throw res.error;
   return sbGetOrCreateConv(w.authorId,sbUser.id,null,w.title+" · offer from "+me().name)})
  .then(function(conv){
   return sb.from("messages").insert({conversation_id:conv.id,sender_id:sbUser.id,
    body:"Hi "+w.author+", I saw your post “"+w.title+"”. I can offer "+offerListing+" at "+taka(offerRent)+"/month."+(offerNote?" "+offerNote:"")});
  }).then(function(res){if(res&&res.error)throw res.error;
   sbNotify(w.authorId,"Offer",me().name+" sent you an offer for "+offerListing+".");
   closeModal();sbFetchOffers();sbFetchConversations();
   toast("Offer sent to "+w.author+" — it is in your private inbox.");
  }).catch(function(err){sbError(err,"Could not send offer.")});
 }
 else if(kind==="report"){
  sbStop(e);
  sb.from("reports").insert({reporter_id:sbUser.id,target:f.dataset.target||"content",
   reason:sbVal("rreason"),details:sbVal("rdetail")||null,status:"open"})
  .then(function(res){if(res.error)throw res.error;closeModal();sbFetchReports();
   toast("Report submitted — admins will review it. Thank you.")})
  .catch(function(err){sbError(err,"Could not submit report.")});
 }
 else if(kind==="maint"){
  sbStop(e);
  var maintIssue=sbVal("mtitle");
  var acc=myApps().filter(function(x){return x.status==="Approved"})[0];
  var ml2=acc?listing(acc.listingId):null;
  sbUploadPhoto(state.maintImg,"maintenance-photos").then(function(maintPhotoUrl){
  return sb.from("maintenance_requests").insert({student_id:sbUser.id,
   property_id:ml2&&ml2.backendId?ml2.backendId:null,owner_id:ml2&&ml2.ownerId?ml2.ownerId:null,
   issue:maintIssue,category:sbVal("mcat"),priority:sbVal("mpri"),
   description:sbVal("mdesc")||null,photo:maintPhotoUrl||null,notes:[],status:"pending"})})
  .then(function(res){if(res.error)throw res.error;state.maintImg="";
   if(ml2&&ml2.ownerId)sbNotify(ml2.ownerId,"Maintenance",me().name+" reported: "+maintIssue+".");
   return sbFetchMaintenance()})
  .then(function(){toast("Maintenance request submitted to the landlord.")})
  .catch(function(err){sbError(err,"Could not submit maintenance request.")});
 }
 else if(kind==="maint-response"){
  var mm=state.maint.find(function(x){return idEq(x.id,f.dataset.mid)});
  var mtext=sbVal("mresp-"+f.dataset.mid);
  if(!mm||!mm.backendId)return;
  if(!mtext){sbStop(e);toast("Write a service update first.");return}
  sbStop(e);
  var notes=(mm.notes||[]).slice();notes.push(mtext);
  sb.from("maintenance_requests").update({notes:notes}).eq("id",mm.backendId)
  .then(function(res){if(res.error)throw res.error;
   sbNotify(mm.studentId,"Maintenance","Landlord update on "+mm.issue+": "+mtext);
   return sbFetchMaintenance()})
  .then(function(){toast("Update sent to the tenant.")})
  .catch(function(err){sbError(err,"Could not send update.")});
 }
 else if(kind==="review"){
  if(!state.stars.property||!state.stars.owner){sbStop(e);toast("Tap the stars to rate both the property and the landlord first.");return}
  var rl=listing(state.detailId);
  if(!rl||!rl.backendId)return;
  sbStop(e);
  if(!state.applications.some(function(a){return idEq(a.listingId,rl.id)&&a.status==="Approved"})){
   toast("You can rate after your application for this property is approved.");return}
  sb.from("ratings").upsert({from_user:sbUser.id,property_id:rl.backendId,owner_id:rl.ownerId||null,
   property_stars:state.stars.property,owner_stars:state.stars.owner,comment:sbVal("review")||null},
   {onConflict:"from_user,property_id"})
  .then(function(res){if(res.error)throw res.error;
   state.stars.property=0;state.stars.owner=0;return sbFetchRatings()})
  .then(function(){render();toast("Thanks — your rating is now public on this property.")})
  .catch(function(err){sbError(err,"Could not save rating.")});
 }
 else if(kind==="feedback"){
  if(!state.stars.feedback){sbStop(e);toast("Tap the stars to rate your experience first.");return}
  sbStop(e);
  sb.from("feedback").insert({user_id:sbUser.id,category:sbVal("fbcat"),
   stars:state.stars.feedback,body:sbVal("fbmsg")})
  .then(function(res){if(res.error)throw res.error;closeModal();sbFetchFeedback();
   toast("Thank you — your feedback was sent to the admin team.")})
  .catch(function(err){sbError(err,"Could not send feedback.")});
 }
 else if(kind==="pay"){
  var pa=state.applications.find(function(x){return idEq(x.id,f.dataset.id)});
  var pl=pa?listing(pa.listingId):null;
  if(!pa||!pl||!pl.backendId)return;
  sbStop(e);
  var pmonth=sbVal("paymonth2")||thisMonth();
  if(paidFor(pa.id,pmonth)){toast("Rent for "+pmonth+" is already recorded.");return}
  var payMethod=sbVal("paymethod");
  var pref=sbVal("payref")||("TXN-"+Math.random().toString(36).slice(2,10).toUpperCase());
  sb.from("payments").insert({student_id:sbUser.id,property_id:pl.backendId,owner_id:pl.ownerId||null,
   application_id:pa.backendId||null,amount:agreedRentOf(pa),month:monthKey(pmonth),method:payMethod,
   reference:pref,status:"pending"})
  .then(function(res){if(res.error)throw res.error;closeModal();
   if(pl.ownerId)sbNotify(pl.ownerId,"Rent payment recorded",me().name+" recorded a pending "+payMethod+" payment for "+pl.name+" ("+pmonth+").");
   return sbFetchPayments()})
  .then(function(){toast("Payment recorded as Pending — simulated, no real money was transferred.")})
  .catch(function(err){sbError(err,"Could not record payment.")});
 }
 else if(kind==="profile"){
  sbStop(e);
  if(sbVal("prname").length<3){toast("Please enter your full name.");return}
  if(sbVal("prphone")&&sbVal("prphone").replace(/\D/g,"").length<10){toast("Please enter a valid phone number.");return}
  var prName=titleCase(sbVal("prname")),prPhone=sbVal("prphone"),prArea=sbVal("prarea"),prBio=sbVal("prbio");
  sbUploadPhoto(state.profile.avatar,"property-photos").then(function(avatarUrl){
   var payload={name:prName,phone:prPhone,area:prArea,bio:prBio,
    show_phone:!!state.profile.showPhone,show_email:!!state.profile.showEmail};
   payload.avatar_url=avatarUrl||null;
   return sb.from("profiles").update(payload).eq("id",sbUser.id);
  }).then(function(res){if(res.error)throw res.error;
   if(sbProfiles[sbUser.id])sbProfiles[sbUser.id].avatar=state.profile.avatar||"";
   return sbLoadProfile(sbUser,true,"","profile")})
  .then(function(){toast("Profile updated successfully.")})
  .catch(function(err){sbError(err,"Could not update profile.")});
 }
},true);
/* ---- backend click actions ---- */
document.addEventListener("click",function(e){
 if(!sbReady()||!sbUser)return;
 var t=e.target.closest&&e.target.closest("[data-like],[data-delete-post],[data-room-request],[data-room-accept],[data-room-decline],[data-roommate-delete],[data-roommate-approve],[data-roommate-reject],[data-wanted-toggle],[data-wanted-close],[data-wanted-delete],[data-offer-accept],[data-offer-reject],[data-conv],[data-maint-status],[data-report-resolve],[data-report-dismiss],[data-feedback-remove],[data-rating-remove],[data-approve-landlord],[data-reject-landlord],[data-approve-tenant],[data-reject-tenant],[data-listing-status],[data-confirm-delete],[data-action='message-owner'],[data-action='book-viewing'],[data-action='read-all']");
 if(!t)return;
 var d=t.dataset;
 function done(msg,fn){return function(res){if(res&&res.error){sbError(res.error,"Backend request failed.");return}if(res&&Array.isArray(res.data)&&!res.data.length){toast("Nothing was updated — it may already have been decided. Please refresh.");return}if(fn)fn();if(msg)toast(msg)}}
 if(d.like){
  var lp=state.posts.find(function(x){return idEq(x.id,d.like)});
  if(!lp||!lp.backendId)return;
  if(!requireRoles(["student","landlord","admin"],"like posts","a Student or Landlord")){sbStop(e);return}
  sbStop(e);
  var q=lp.liked?sb.from("community_likes").delete().eq("post_id",lp.backendId).eq("user_id",sbUser.id)
   :sb.from("community_likes").insert({post_id:lp.backendId,user_id:sbUser.id});
  q.then(done("",function(){sbFetchCommunity()}));
 }
 else if(d.deletePost){
  var dp=state.posts.find(function(x){return idEq(x.id,d.deletePost)});
  if(!dp||!dp.backendId)return;
  sbStop(e);
  sb.from("community_posts").delete().eq("id",dp.backendId).select("id")
  .then(done("Post removed.",function(){sbFetchCommunity()}));
 }
 else if(d.roommateApprove||d.roommateReject){
  var rmPostSb=state.roommates.find(function(x){return idEq(x.id,d.roommateApprove||d.roommateReject)});
  if(!rmPostSb||!rmPostSb.backendId)return;
  sbStop(e);
  if(state.role!=="admin"){toast("Only the site owner can approve roommate posts.");return}
  if(d.roommateReject){rejectRoommateModal(rmPostSb.id);return}
  var rmQ=sb.from("roommate_profiles").update({status:"approved",rejection_reason:null})
   .eq("id",rmPostSb.backendId).eq("status","pending");
  if(rmPostSb.updatedAt)rmQ=rmQ.eq("updated_at",rmPostSb.updatedAt);
  rmQ.select("id")
  .then(function(res){if(res.error)throw res.error;
   if(!res.data||!res.data.length){toast("This roommate post changed or was already decided — please review again.");return sbFetchRoommates()}
   sbNotify(rmPostSb.studentId,"Roommate post approved","Your roommate post was approved by the owner and is now visible to other students.");
   return sbFetchRoommates()})
  .then(function(){toast(rmPostSb.name+"'s roommate post approved — now visible to students.")})
  .catch(function(err){sbError(err,"Could not approve roommate post.")});
 }
 else if(d.roomRequest){
  var rm=state.roommates.find(function(x){return idEq(x.id,d.roomRequest)});
  if(!rm||!rm.backendId)return;
  if(roommateStatus(rm)!=="Approved"){sbStop(e);toast("This roommate post is not approved yet.");return}
  if(!requireRoles(["student"],"send roommate requests","a Student")){sbStop(e);return}
  if(rm.mine){sbStop(e);toast("That is your own roommate profile.");return}
  sbStop(e);
  sb.from("roommate_requests").insert({from_user:sbUser.id,roommate_profile_id:rm.backendId,to_user:rm.studentId,status:"sent"})
  .then(function(res){
   if(res.error&&/duplicate|unique/i.test(String(res.error.message||"")+" "+(res.error.code||"")))return sb.from("roommate_requests").update({status:"sent"}).eq("from_user",sbUser.id).eq("roommate_profile_id",rm.backendId).eq("status","declined").select("id").then(function(r2){checkRows(r2,"You already sent a request to this student.");return r2});
    if(res.error)throw res.error;
   state.roomReq[meId()+":"+rm.id]="sent";
   sbNotify(rm.studentId,"Roommate request",me().name+" wants to connect about sharing a room.");
   render();toast("Roommate request sent.");
  }).catch(function(err){sbError(err,"Could not send roommate request.")});
 }
 else if(d.roomAccept||d.roomDecline){
  var rr=(state.incomingRoom||[]).find(function(x){return idEq(x.id,d.roomAccept||d.roomDecline)});
  if(!rr||!rr.backendId)return;
  sbStop(e);
  var rstatus=d.roomAccept?"accepted":"declined";
  sb.from("roommate_requests").update({status:rstatus}).eq("id",rr.backendId).eq("to_user",sbUser.id)
   .eq("status","sent").select("id")
  .then(function(res){if(res.error)throw res.error;
   if(!res.data||!res.data.length){toast("This request was already decided.");sbFetchRoommateRequests();return null}
   rr.status=rstatus;render();
   sbNotify(rr.fromUser,"Roommate request",me().name+" "+rstatus+" your roommate request.");
   if(d.roomAccept)return sbGetOrCreateConv(rr.fromUser,sbUser.id,null,"Roommate request · "+rr.fromName+" + "+me().name)
    .then(function(conv){state.convSel=conv.id;sbFetchConversations();toast("Request accepted — chat opened in your inbox.")});
   toast("Request declined.");sbFetchRoommateRequests();return null;
  }).catch(function(err){sbError(err,"Could not update roommate request.")});
 }
 else if(d.roommateDelete){
  var rd=state.roommates.find(function(x){return idEq(x.id,d.roommateDelete)});
  if(!rd||!rd.backendId)return;
  sbStop(e);
  if(!rd.mine){toast("You can only delete your own roommate post.");return}
  if(!window.confirm("Delete your roommate post?"))return;
  sb.from("roommate_profiles").delete().eq("id",rd.backendId).eq("student_id",sbUser.id).select("id")
  .then(function(res){if(res.error)throw res.error;
   if(!res.data||!res.data.length){toast("Post already deleted.");sbFetchRoommates();return}
   state.roommateImg="";toast("Roommate post deleted.");sbFetchRoommates()})
  .catch(function(err){sbError(err,"Could not delete roommate post.")});
 }
 else if(d.wantedToggle||d.wantedClose||d.wantedDelete){
  var w=state.wanted.find(function(x){return idEq(x.id,(d.wantedToggle||d.wantedClose||d.wantedDelete))});
  if(!w||!w.backendId)return;
  sbStop(e);
  if(d.wantedDelete){
   sb.from("wanted_posts").delete().eq("id",w.backendId).select("id")
   .then(done("Wanted post deleted.",function(){sbFetchWanted();sbFetchOffers()}));
  }else{
   var st=d.wantedClose?"closed":(w.status==="Open"?"paused":"open");
   sb.from("wanted_posts").update({status:st}).eq("id",w.backendId).select("id")
   .then(done("Wanted post "+st+".",function(){sbFetchWanted()}));
  }
 }
 else if(d.offerAccept||d.offerReject){
  var o=state.offers.find(function(x){return idEq(x.id,(d.offerAccept||d.offerReject))});
  if(!o||!o.backendId)return;
  sbStop(e);
  var ost=d.offerAccept?"approved":"rejected";
  sb.from("wanted_offers").update({status:ost}).eq("id",o.backendId).eq("status","pending").select("id")
   .then(function(res){checkRows(res,"This offer was already decided.");
   sbNotify(o.landlordId,"Offer",me().name+" "+ost+" your offer for "+o.listing+".");
   return sbFetchOffers()})
  .then(function(){toast("Offer "+ost+" — the landlord has been notified.")})
  .catch(function(err){sbError(err,"Could not update offer.")});
 }
 else if(d.conv){
  var conv=state.convs.find(function(c){return idEq(c.id,d.conv)});
  if(!conv||!conv.backendId)return;
  sbStop(e);state.convSel=conv.id;conv.unread[state.role]=0;render();
  sb.from("messages").update({is_read:true}).eq("conversation_id",conv.backendId)
   .neq("sender_id",sbUser.id).eq("is_read",false)
   .then(function(){},function(){});
 }
 else if(d.maintStatus){
  var mp=d.maintStatus.split(":"),mm=state.maint.find(function(x){return idEq(x.id,mp[0])});
  if(!mm||!mm.backendId)return;
  sbStop(e);
  var mst=mp[1]==="In Progress"?"in_progress":mp[1].toLowerCase();
  sb.from("maintenance_requests").update({status:mst}).eq("id",mm.backendId).select("id")
   .then(function(res){checkRows(res,"Maintenance request not found — please refresh.");
   sbNotify(mm.studentId,"Maintenance",mm.issue+" is now "+mp[1]+".");
   return sbFetchMaintenance()})
  .then(function(){toast("Maintenance updated: "+mp[1]+".")})
  .catch(function(err){sbError(err,"Could not update maintenance.")});
 }
 else if(d.reportResolve||d.reportDismiss){
  var rp=state.reports.find(function(x){return idEq(x.id,(d.reportResolve||d.reportDismiss))});
  if(!rp||!rp.backendId)return;
  sbStop(e);
  var rst=d.reportResolve?"resolved":"dismissed";
  sb.from("reports").update({status:rst}).eq("id",rp.backendId).select("id")
  .then(done("Report "+rst+".",function(){sbFetchReports()}));
 }
 else if(d.feedbackRemove){
  var fb=state.feedback.find(function(x){return idEq(x.id,d.feedbackRemove)});
  if(!fb||!fb.backendId)return;
  sbStop(e);
  sb.from("feedback").delete().eq("id",fb.backendId).select("id")
  .then(done("Feedback removed.",function(){sbFetchFeedback()}));
 }
 else if(d.ratingRemove){
  var rt=state.ratings.find(function(x){return idEq(x.id,d.ratingRemove)});
  if(!rt||!rt.backendId)return;
  sbStop(e);
  sb.from("ratings").delete().eq("id",rt.backendId).select("id")
  .then(done("Rating removed.",function(){sbFetchRatings()}));
 }
 else if(d.approveLandlord||d.rejectLandlord||d.approveTenant||d.rejectTenant){
  if(state.role!=="admin"){sbStop(e);toast("Only the site owner can approve user accounts.");return}
  var list=(d.approveLandlord||d.rejectLandlord)?state.pendingLandlords:state.pendingTenants;
  var px=list.find(function(x){return idEq(x.id,(d.approveLandlord||d.rejectLandlord||d.approveTenant||d.rejectTenant))});
  if(!px||!px.backendId)return;
  sbStop(e);
  var vst=(d.approveLandlord||d.approveTenant)?"verified":"rejected";
  sb.from("profiles").update({verification_status:vst}).eq("id",px.backendId).eq("verification_status","pending").select("id")
   .then(function(res){checkRows(res,"This account was already decided.");
   sbNotify(px.backendId,"Verification",vst==="verified"?"Your account is now verified.":"Your verification was not approved. Please contact the UIU Rent team.");
   return sbFetchProfiles()})
  .then(function(){render();toast(px.name+" "+(vst==="verified"?"approved":"rejected")+".")})
  .catch(function(err){sbError(err,"Could not update verification.")});
 }
 else if(d.listingStatus){
  var parts=d.listingStatus.split(":"),ll=listing(parts[0]);
  if(!ll||!ll.backendId)return;
  sbStop(e);
  if(parts[1]==="Rejected"&&state.role!=="admin"){toast("Only the site owner can reject listings.");return}
  if(state.role!=="admin"&&ll.ownerId!==sbUser.id){toast("You can only manage your own listings.");return}
  var lst=parts[1]==="Published"?(state.role==="admin"?"published":"pending")
   :parts[1]==="Paused"?"paused":parts[1]==="Rejected"?"rejected":"pending";
  sb.from("properties").update({status:lst}).eq("id",ll.backendId).select("id,owner_id")
   .then(function(res){checkRows(res,"Listing not found — please refresh.");
    if(state.role==="admin"&&ll.ownerId&&ll.ownerId!==sbUser.id)sbNotify(ll.ownerId,"Listing "+lst,"Your listing \u201c"+ll.name+"\u201d is now "+lst+".");
    return Promise.all([sbFetchProperties(),sbFetchOwnProperties()])})
  .then(function(){render();toast(ll.name+" is now "+(lst==="pending"?"pending approval":lst)+".")})
  .catch(function(err){sbError(err,"Could not update listing status.")});
 }
 else if(d.confirmDelete){
  var dl=listing(d.confirmDelete);
  if(!dl||!dl.backendId)return;
  sbStop(e);
  sb.from("properties").delete().eq("id",dl.backendId).select("id")
   .then(function(res){checkRows(res,"Listing already deleted.");closeModal();
   LISTINGS=LISTINGS.filter(function(x){return !idEq(x.id,dl.id)});render();
   toast("Property deleted successfully: "+dl.name+".")})
  .catch(function(err){sbError(err,"Could not delete property.")});
 }
 else if(d.action==="message-owner"||d.action==="book-viewing"){
  if(!requireRoles(["student"],d.action==="book-viewing"?"book a viewing":"message the landlord","a Student")){sbStop(e);return}
  var ml=listing(state.detailId);
  if(!ml||!ml.backendId)return;
  if(d.action==="book-viewing"&&!state.slot){sbStop(e);toast("Pick a viewing slot first.");return}
  if(!ml.ownerId){sbStop(e);toast("This listing has no owner account yet, so chat is not available.");return}
  if(ml.ownerId===sbUser.id){sbStop(e);toast("This is your own listing.");return}
  sbStop(e);
  var firstText=d.action==="book-viewing"
   ?"Hi "+ml.landlord+", could I view “"+ml.name+"” on "+state.slot+"?"
   :"Hi "+ml.landlord+", I saw your listing “"+ml.name+"” on UIU Rent. Is it still available?";
  if(t.disabled)return;t.disabled=true;setTimeout(function(){t.disabled=false},3000);
  sbGetOrCreateConv(sbUser.id,ml.ownerId,ml.backendId,ml.name+" · Landlord: "+ml.landlord)
  .then(function(conv){
   state.convSel=conv.id;
   if(d.action!=="book-viewing"){state.chatDraft=firstText;return conv}
   return sb.from("messages").insert({conversation_id:conv.id,sender_id:sbUser.id,body:firstText})
    .then(function(res){if(res.error)throw res.error;return conv});
  }).then(function(){
   if(d.action==="book-viewing")sbNotify(ml.ownerId,"Viewing",
    me().name+" requested a viewing of "+ml.name+" ("+state.slot+").");
   return sbFetchConversations();
  }).then(function(){
   if(d.action==="book-viewing")toast("Viewing requested for "+state.slot+" — see your private inbox.");
   else go("messages");
  }).catch(function(err){sbError(err,"Could not open chat with the owner.")});
 }
 else if(d.action==="read-all"){
  sbStop(e);
  sb.from("notifications").update({is_read:true}).eq("user_id",sbUser.id).eq("is_read",false)
  .then(function(){state.notifs.forEach(function(n){n.read=true});render();toast("All notifications marked read.")},
        function(err){sbError(err,"Could not mark notifications read.")});
 }
},true);

/* ================= Phase 3: real-or-honest backend actions ================= */
function sbFetchCategories(){
 var forUser=sbUser?sbUser.id:"";
 if(!sb)return Promise.resolve();
 return sb.from("categories").select("*").order("sort").then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data||!res.data.length)return;
  state.categories=res.data.map(function(c){return{id:c.id,backendId:c.id,name:c.name,desc:c.description||"",active:c.active!==false}});
  state.categoriesLoaded=true;render();
 }).catch(function(){});
}
function sbFetchAlerts(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("price_alerts").select("listing_id,target_rent").eq("user_id",sbUser.id).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.alerts=res.data.map(function(r){return r.listing_id});
  state.alertPrices={};res.data.forEach(function(r){state.alertPrices[r.listing_id]=Number(r.target_rent)||0});
  checkPriceAlerts();render();}).catch(function(){});
}
function sbFetchBlocks(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser)return Promise.resolve();
 return sb.from("user_blocks").select("*").eq("blocker_id",sbUser.id).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.blocks=res.data.map(function(b){return{id:b.id,blockedId:b.blocked_id,
   name:sbProfileOf(b.blocked_id).name}});
  var blocked={};state.blocks.forEach(function(b){blocked[b.blockedId]=true});
  state.convs=state.convs.filter(function(c){return !blocked[c.studentId]&&!blocked[c.landlordId]});
  if(state.view==="messages")render();
 }).catch(function(){});
}
function sbFetchContactMessages(){
 var forUser=sbUser?sbUser.id:"";
 if(!sbUser||state.role!=="admin")return Promise.resolve();
 return sb.from("contact_messages").select("*").order("created_at",{ascending:false}).limit(100).then(function(res){if(forUser&&!sbSameUser(forUser))return;
  if(res.error||!res.data)return;
  state.contactMessages=res.data;if(state.view==="admin")render();}).catch(function(){});
}
document.addEventListener("submit",function(e){
 if(!sbReady())return;
 var f=e.target.closest&&e.target.closest("[data-form]");if(!f)return;
 var kind=f.dataset.form;
 if(kind==="reset-password"){
  sbStop(e);
  var np=document.getElementById("npass").value,np2=document.getElementById("npass2").value;
  if(np.length<8||!/[A-Za-z]/.test(np)||!/\d/.test(np))return fieldError("npass","Use 8+ characters with a letter and a number.");
  if(np!==np2)return fieldError("npass2","Passwords do not match.");
  sb.auth.updateUser({password:np}).then(function(res){
   if(res.error)throw res.error;
   return sb.auth.signOut();
  }).then(function(){sbUser=null;sbProfile=null;sbRecoveryPending=false;state.role="guest";state.currentEmail="";clearUserState();
   state.authMsg="Password updated. Please log in with your new password.";state.authMsgKind="success";
   state.view="login";render();window.scrollTo(0,0);
  }).catch(function(err){fieldError("npass",(err&&err.message)||"Could not update password. The reset link may have expired — request a new one.")});
 }
 else if(kind==="category"&&sbUser&&state.role==="admin"){
  sbStop(e);
  var catOrig=sbVal("cat-orig"),catName=sbVal("cat-name"),catDesc=sbVal("cat-desc");
  if(!catName){fieldError("cat-name","Enter a category name.");return}
  if(state.categories.some(function(c){return c.name.toLowerCase()===catName.toLowerCase()&&c.name!==catOrig})){
   fieldError("cat-name","A category with this name already exists.");return}
  var catExisting=state.categories.find(function(c){return c.name===catOrig});
  var catQ=catExisting&&catExisting.backendId
   ?sb.from("categories").update({name:catName,description:catDesc}).eq("id",catExisting.backendId)
   :sb.from("categories").insert({name:catName,description:catDesc,sort:state.categories.length+1,active:true});
  catQ.then(function(res){if(res.error)throw res.error;closeModal();return sbFetchCategories()})
  .then(function(){toast("Category saved.")})
  .catch(function(err){sbError(err,"Could not save category.")});
 }
 else if(kind==="contact"){
  sbStop(e);
  var cname=sbVal("cname"),cemail=sbVal("cemail"),csubject=sbVal("csubject"),cmsg=sbVal("cmsg");
  var bcerrs=[];
  if(cname.length<2)bcerrs.push(["cname","Enter your name."]);
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cemail))bcerrs.push(["cemail","Enter a valid email address."]);
  if(!csubject)bcerrs.push(["csubject","Enter a subject."]);
  if(cmsg.length<5)bcerrs.push(["cmsg","Write your message."]);
  if(!showFieldErrors(bcerrs))return;
  clearSnap(["cname","cemail","csubject","cmsg"]);
  sb.from("contact_messages").insert({sender_id:sbUser?sbUser.id:null,name:cname,email:cemail,subject:csubject,message:cmsg,status:"open"})
  .then(function(res){if(res.error)throw res.error;
   state.contactMsg="Thank you, "+cname+". Your message was saved — the UIU Rent team will reply by email.";
   render();window.scrollTo(0,0);
  }).catch(function(err){sbError(err,"Could not send your message. Please try again.")});
 }
},true);
document.addEventListener("click",function(e){
 var t=e.target.closest&&e.target.closest("[data-action='sb-retry'],[data-action='reveal-contact'],[data-toggle-category],[data-contact-resolve],[data-contact-delete],[data-unblock],[data-cancel-app],[data-action='confirm-rental'],[data-action='block'],[data-privacy],[data-alert],[data-pay-confirm],[data-pay-reject],[data-notif],[data-action='detail-map'],[data-rental-verify-photo],[data-send-offer],[data-action='remove-avatar']");
 if(!t)return;
 var d=t.dataset;
 if(d.action==="sb-retry"){sbStop(e);state.sbError="";state.sbLoading=true;render();
  if(sb)sbFetchProperties().then(function(){sbFetchPublic();sbFetchCategories()});
  else sbInit();
  return}
 if(d.action==="detail-map"){sbStop(e);state.mapSel=state.detailId;state.mapFromDetail=true;state.mapCenter=null;go("map");return}
 if(d.action==="reveal-contact"){sbStop(e);
  if(!sbReady()){toast("Backend unavailable — please retry.");return}
  if(!sbUser){gate("see the landlord contact","a Student");return}
  var rl2=listing(d.id);if(!rl2||!rl2.backendId)return;
  sb.rpc("get_property_contact",{p_property_id:rl2.backendId}).then(function(res){
   if(res.error)throw res.error;
   if(res.data){rl2.contact=res.data;render();toast("Contact shown.")}
   else toast("Contact is hidden. It shows to verified students if the landlord allows it, or after your application is approved.");
  }).catch(function(err){sbError(err,"Could not load contact.")});
  return}
 if(d.toggleCategory&&sbReady()&&sbUser&&state.role==="admin"){
  var tc2=state.categories.find(function(x){return x.name===d.toggleCategory});
  if(!tc2||!tc2.backendId)return;
  sbStop(e);
  sb.from("categories").update({active:tc2.active===false}).eq("id",tc2.backendId)
  .then(function(res){if(res.error)throw res.error;return sbFetchCategories()})
  .then(function(){toast("Category updated.")})
  .catch(function(err){sbError(err,"Could not update category.")});
  return}
 if(d.contactResolve||d.contactDelete){
  if(!sbReady()||!sbUser||state.role!=="admin")return;
  sbStop(e);
  var cq=d.contactDelete?sb.from("contact_messages").delete().eq("id",d.contactDelete)
   :sb.from("contact_messages").update({status:"resolved"}).eq("id",d.contactResolve);
  cq.then(function(res){if(res.error)throw res.error;toast(d.contactDelete?"Message deleted.":"Message resolved.");sbFetchContactMessages()})
   .catch(function(err){sbError(err,"Could not update contact message.")});
  return}
 if(d.unblock){
  if(!sbReady()||!sbUser)return;
  sbStop(e);
  sb.from("user_blocks").delete().eq("blocker_id",sbUser.id).eq("blocked_id",d.unblock)
  .then(function(res){if(res.error)throw res.error;
   state.blocks=(state.blocks||[]).filter(function(b){return !idEq(b.blockedId,d.unblock)});
   render();toast("User unblocked.");sbFetchConversations()})
  .catch(function(err){sbError(err,"Could not unblock user.")});
  return}
 if(d.action==="remove-avatar"){sbStop(e);var prevAvatar=state.profile.avatar||"";state.profile.avatar="";render();
  if(sbReady()&&sbUser)sb.from("profiles").update({avatar_url:null}).eq("id",sbUser.id)
   .then(function(res){
    if(res.error){state.profile.avatar=prevAvatar;render();sbError(res.error,"Could not remove profile picture.")}
    else{if(sbProfile)sbProfile.avatar_url=null;
     if(sbProfiles[sbUser.id])sbProfiles[sbUser.id].avatar="";
     syncSession();toast("Profile picture removed.")}});
  else{syncSession();toast("Profile picture removed.")}return}
 if(!sbReady()||!sbUser)return;
 if(d.cancelApp){
  var app=state.applications.find(function(a){return idEq(a.id,d.cancelApp)});
  if(!app||!app.backendId)return;
  sbStop(e);
  if(!d.confirmed){openModal(modalHead("Cancel this application?","Your application for "+esc(listingTitle(app))+" will be cancelled. You can apply again later.")+
   '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:18px"><button class="btn btn-danger" data-cancel-app="'+app.id+'" data-confirmed="1">Yes, cancel application</button><button class="btn btn-outline" data-action="close-modal">Keep application</button></div>');return}
  closeModal();
  sb.from("applications").update({status:"cancelled"}).eq("id",app.backendId)
   .in("status",["pending","under_review","approved"]).select("id")
  .then(function(res){if(res.error)throw res.error;
   if(!res.data||!res.data.length){toast("This application can no longer be cancelled.");sbFetchApplications();return}
   var wasConfirmed=app.confirmed;app.status="Cancelled";app.confirmed=false;if(wasConfirmed){var _fl=listing(app.listingId);if(_fl&&_fl.status==="Rented")_fl.status="Published";if(app.ownerId)sbNotify(app.ownerId,"Rental cancelled","The student cancelled the confirmed rental for "+listingTitle(app)+". The listing is available again.");sbFetchProperties()}render();toast("Application cancelled.");sbFetchApplications();
  }).catch(function(err){sbError(err,"Could not cancel application.")});
 }
 else if(d.action==="confirm-rental"){
  var ca=state.applications.find(function(x){return idEq(x.id,d.id)});
  if(!ca||!ca.backendId)return;
  sbStop(e);
  sb.from("applications").update({confirmed:true}).eq("id",ca.backendId).eq("status","approved").select("id")
   .then(function(res){checkRows(res,"This application is no longer approved.");
    ca.confirmed=true;var _cl=listing(ca.listingId);if(_cl)_cl.status="Rented";render();toast("Rental confirmed — listing marked rented, agreement active.");sbFetchProperties();
   if(ca.ownerEmail)sbNotify(ca.ownerEmail,"Agreement","The student confirmed the rental agreement.");
  }).catch(function(err){sbError(err,"Could not confirm rental.")});
 }
 else if(d.action==="block"){
  var conv=state.convs.find(function(c){return idEq(c.id,state.convSel)});
  var otherId=conv?(state.role==="student"?conv.landlordId:conv.studentId):null;
  if(!otherId)return;
  sbStop(e);
  sb.from("user_blocks").insert({blocker_id:sbUser.id,blocked_id:otherId})
  .then(function(res){if(res.error&&String(res.error.message||"").indexOf("duplicate")===-1)throw res.error;
   state.convs=state.convs.filter(function(c){return !idEq(c.id,conv.id)});
   state.convSel=state.convs.length?state.convs[0].id:0;render();
   toast((d.name||"User")+" blocked. Their conversation is hidden.");
  }).catch(function(err){sbError(err,"Could not block user.")});
 }
 else if(d.privacy){
  sbStop(e);
  var key=d.privacy;state.profile[key]=!state.profile[key];render();
  var payload={};payload[key==="showPhone"?"show_phone":"show_email"]=!!state.profile[key];
  sb.from("profiles").update(payload).eq("id",sbUser.id).then(function(res){
   if(res.error){state.profile[key]=!state.profile[key];render();sbError(res.error,"Could not save privacy setting.")}
   else toast("Privacy setting saved.");
  });
 }
 else if(d.alert){
  var al=listing(d.alert);if(!al||!al.backendId)return;
  sbStop(e);
  var wasOn=hasId(state.alerts,al.id);
  var q=wasOn?sb.from("price_alerts").delete().eq("user_id",sbUser.id).eq("listing_id",al.backendId)
   :sb.from("price_alerts").insert({user_id:sbUser.id,listing_id:al.backendId,target_rent:al.price});
  q.then(function(res){if(res.error)throw res.error;
   state.alerts=toggleId(state.alerts,al.id);
   state.alertPrices=state.alertPrices||{};state.alertPrices[al.id]=al.price;render();
   toast(wasOn?"Price alert off.":"Price alert on — we will flag rent drops here.");
  }).catch(function(err){sbError(err,"Could not update price alert.")});
 }
 else if(d.payConfirm||d.payReject){
  var pay=state.payments.find(function(x){return idEq(x.id,d.payConfirm||d.payReject)});
  if(!pay||!pay.backendId||state.role!=="admin")return;
  sbStop(e);
  var pst=d.payConfirm?"paid":"failed";
  sb.from("payments").update({status:pst}).eq("id",pay.backendId).eq("status","pending").select("id")
  .then(function(res){if(res.error)throw res.error;
   if(!res.data||!res.data.length){toast("This payment was already decided.");sbFetchPayments();return}
   pay.status=d.payConfirm?"Paid":"Failed";render();
   toast(d.payConfirm?"Payment confirmed.":"Payment rejected.");sbFetchPayments();
  }).catch(function(err){sbError(err,"Could not update payment.")});
 }
 else if(d.notif){
  var n=state.notifs.find(function(x){return idEq(x.id,d.notif)});
  if(!n||typeof n.id!=="string")return;
  sbStop(e);n.read=true;
  sb.from("notifications").update({is_read:true}).eq("id",n.id).then(function(){},function(){});
  go(n.go||"notifications");
 }
 else if(d.rentalVerifyPhoto){
  var rp=rentalPosts().find(function(r){return idEq(r.id,d.rentalVerifyPhoto)});
  if(!rp||!rp.backendId)return;
  sbStop(e);
  sb.rpc("get_rental_verification_photo",{p_post_id:rp.backendId}).then(function(rr){
   if(rr.error)throw rr.error;
   if(!rr.data)throw new Error("Verification picture is private.");
   return sb.storage.from("verification-docs").createSignedUrl(rr.data,300);
  }).then(function(res){
   if(res.error)throw res.error;
   openModal(modalHead("Verification picture","Private — visible only to the reviewer for a few minutes.")+
    '<img src="'+esc(res.data.signedUrl)+'" alt="Verification picture" style="width:100%;border-radius:14px;margin-top:14px">');
  }).catch(function(err){sbError(err,"Could not open verification picture.")});
 }
 else if(d.sendOffer){
  var w=state.wanted.find(function(x){return idEq(x.id,d.sendOffer)});
  if(!w)return;
  if(w.status!=="Open"){sbStop(e);toast("This wanted post is "+w.status.toLowerCase()+" and cannot receive offers.");return}
  if(state.role==="landlord"&&!myListings().length){sbStop(e);toast("Add a property first, then you can send offers.");return}
  if(state.role==="landlord"&&!myListings().some(function(l){return l.status==="Published"})){sbStop(e);toast("Your listing is pending owner approval — you can send offers after the owner approves it.");return}
 }
},true);
/* double-submit guard */
document.addEventListener("submit",function(e){
 var f=e.target;if(!f||!f.querySelector)return;
 var btn=f.querySelector("button[type='submit']");
 if(btn&&!btn.disabled){btn.disabled=true;setTimeout(function(){btn.disabled=false},2500)}
},true);
/* modal focus trap */
document.addEventListener("keydown",function(e){
 if(e.key==="Escape"){if(state.accountMenuOpen){state.accountMenuOpen=false;render();var mb2=document.querySelector(".acct-menu-btn");if(mb2)mb2.focus();return}closeModal();closeFilterDrawer();return}
 if(e.key!=="Tab")return;
 var modal=document.querySelector("#modal-root .modal");
 if(!modal)return;
 var els=modal.querySelectorAll("button,input,textarea,select,a[href]");
 if(!els.length)return;
 var first=els[0],last=els[els.length-1];
 if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
 else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
});

sbInit();

(function initRoute(){
 var h=String(location.hash||"");
 var isAuthRedirect=/(access_token|refresh_token)=/.test(h)||/[#&?]code=/.test(h)||/type=(recovery|signup|magiclink|invite)/.test(h);
 var isRecovery=/type=recovery/.test(h);
 var authError=/error_description=([^&]+)/.exec(h);
 var _initHash=h.replace(/^#\//,"").split("/")[0];
 var _wsViews=["owner-login","student","student-apps","student-rental","student-saved","student-post","landlord","landlord-props","landlord-add","landlord-requests","landlord-verify","landlord-tenants","landlord-area","admin","admin-verify","admin-moderate","admin-feedback","admin-reports","profile","messages","notifications"];
 if(!isRecovery&&!isAuthRedirect&&backendConfigured()&&_wsViews.indexOf(_initHash)>-1){
  pendingInitialView=_initHash;state.view=_initHash;state.loadingView=_initHash;render();
  setTimeout(function(){if(state.authPending){state.authPending=false;pendingInitialView="";state.loadingView="";state.view="home";try{history.replaceState(null,"","#/home")}catch(err){}render()}},6000);
  return}
 state.view=isRecovery?"reset":"home";state.loadingView="";render();
 if(authError){state.authMsg="That email link has expired or was already used. Please log in or request a new link.";
  state.authMsgKind="error";state.view="login";
  try{history.replaceState(null,"","#/login")}catch(err){}
  render();return}
 if(isRecovery){sbRecoveryPending=true;return} /* leave hash for Supabase to parse */
 if(isAuthRedirect){
  var settle=function(){if(userNavigated)return;
   if(/(access_token|refresh_token)=|type=(signup|magiclink|invite)/.test(String(location.hash||""))){
    try{history.replaceState(null,"","#/home")}catch(err){}}};
  if(typeof sb!=="undefined"&&sb&&sb.auth&&sb.auth.getSession){
   sb.auth.getSession().then(settle,settle);
   setTimeout(settle,3000);
  }else settle();
 }else{
  try{history.replaceState(null,"","#/home")}catch(err){}
 }})();
