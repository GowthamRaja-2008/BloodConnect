/* Sample data + constants. Edit freely. */
const CITIES = ["Coimbatore","Chennai","Madurai","Tiruchirappalli","Salem","Erode","Tiruppur","Bengaluru"];
const CITY_ALIAS = {trichy:"Tiruchirappalli",tiruchi:"Tiruchirappalli",tirupur:"Tiruppur",bangalore:"Bengaluru",kovai:"Coimbatore",madras:"Chennai"};
const BLOOD_GROUPS = ["O+","O-","A+","A-","B+","B-","AB+","AB-"];

/* donor group -> groups it can give red cells to (hospital always confirms) */
const COMPAT = {
  "O-":["O-","O+","A-","A+","B-","B+","AB-","AB+"],
  "O+":["O+","A+","B+","AB+"],
  "A-":["A-","A+","AB-","AB+"],
  "A+":["A+","AB+"],
  "B-":["B-","B+","AB-","AB+"],
  "B+":["B+","AB+"],
  "AB-":["AB-","AB+"],
  "AB+":["AB+"]
};

/* km = approximate distance from the city centre (simulated) */
const SEED_DONORS = [
  {id:"s1", name:"Arjun Kumar",      group:"O+", city:"Coimbatore", area:"RS Puram",        km:1.2, phone:"9000010001", available:true,  lastDonation:null},
  {id:"s2", name:"Priya Dharshini",  group:"O+", city:"Coimbatore", area:"Gandhipuram",     km:2.8, phone:"9000010002", available:true,  lastDonation:"2026-05-02"},
  {id:"s3", name:"Karthik Raja",     group:"O+", city:"Coimbatore", area:"Peelamedu",       km:4.5, phone:"9000010003", available:true,  lastDonation:"2026-07-20"},
  {id:"s4", name:"Meena Lakshmi",    group:"A+", city:"Coimbatore", area:"Saibaba Colony",  km:3.1, phone:"9000010004", available:true,  lastDonation:null},
  {id:"s5", name:"Vignesh S",        group:"B+", city:"Coimbatore", area:"Singanallur",     km:6.4, phone:"9000010005", available:true,  lastDonation:"2026-04-11"},
  {id:"s6", name:"Divya Bharathi",   group:"O-", city:"Coimbatore", area:"Ukkadam",         km:2.2, phone:"9000010006", available:true,  lastDonation:"2026-03-14"},
  {id:"s7", name:"Sanjay Prakash",   group:"AB+",city:"Coimbatore", area:"Race Course",     km:1.8, phone:"9000010007", available:false, lastDonation:null},
  {id:"s8", name:"Harini K",         group:"A-", city:"Coimbatore", area:"Vadavalli",       km:7.9, phone:"9000010008", available:true,  lastDonation:null},
  {id:"s9", name:"Naveen Kumar",     group:"O+", city:"Coimbatore", area:"Saravanampatti",  km:9.2, phone:"9000010009", available:false, lastDonation:null},
  {id:"s10",name:"Aishwarya R",      group:"B-", city:"Coimbatore", area:"Town Hall",       km:1.0, phone:"9000010010", available:true,  lastDonation:"2026-10-20"},
  {id:"s11",name:"Rahul Menon",      group:"O+", city:"Chennai",    area:"T Nagar",         km:3.4, phone:"9000010011", available:true,  lastDonation:null},
  {id:"s12",name:"Sneha Iyer",       group:"A+", city:"Chennai",    area:"Adyar",           km:5.0, phone:"9000010012", available:true,  lastDonation:"2026-06-01"},
  {id:"s13",name:"Mohammed Faisal",  group:"B+", city:"Chennai",    area:"Anna Nagar",      km:6.1, phone:"9000010013", available:true,  lastDonation:null},
  {id:"s14",name:"Lakshmi Narayanan",group:"O-", city:"Chennai",    area:"Velachery",       km:8.2, phone:"9000010014", available:true,  lastDonation:null},
  {id:"s15",name:"Ganesh Babu",      group:"O+", city:"Madurai",    area:"KK Nagar",        km:2.6, phone:"9000010015", available:true,  lastDonation:null},
  {id:"s16",name:"Revathi M",        group:"AB-",city:"Madurai",    area:"Anna Nagar",      km:3.9, phone:"9000010016", available:true,  lastDonation:"2026-02-10"},
  {id:"s17",name:"Suresh Kannan",    group:"A+", city:"Tiruchirappalli", area:"Srirangam",  km:4.2, phone:"9000010017", available:true,  lastDonation:null},
  {id:"s18",name:"Nithya P",         group:"B+", city:"Tiruchirappalli", area:"Thillai Nagar",km:2.1,phone:"9000010018",available:true, lastDonation:null},
  {id:"s19",name:"Dinesh Kumar",     group:"O+", city:"Salem",      area:"Fairlands",       km:2.9, phone:"9000010019", available:true,  lastDonation:null},
  {id:"s20",name:"Pooja S",          group:"A+", city:"Erode",      area:"Brough Road",     km:1.7, phone:"9000010020", available:true,  lastDonation:null},
  {id:"s21",name:"Ramesh B",         group:"O+", city:"Tiruppur",   area:"Avinashi Road",   km:3.3, phone:"9000010021", available:true,  lastDonation:null},
  {id:"s22",name:"Ananya Rao",       group:"O+", city:"Bengaluru",  area:"Indiranagar",     km:4.8, phone:"9000010022", available:true,  lastDonation:null}
];

/* Demo login (prototype only: passwords are NOT secure in localStorage) */
const DEMO_USER = {id:"u_demo", name:"Demo User", email:"demo@bloodconnect.app", phone:"9000000000", password:"demo123", created:1760000000000};
