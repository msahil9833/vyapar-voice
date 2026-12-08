/* VyaparVoice — demo data and UI text (prototype only) */
window.VV = window.VV || {};

VV.T = {
  en: {home:"Home",stock:"Stock",alerts:"Alerts",report:"Report",bill:"Bill",tap:"Tap the mic and speak",listen:"Listening…",retry:"Didn't catch that. Tap and try again",orType:"or type a command",go:"Go",sales:"Today's sales",wsales:"Week's sales",items:"Items sold",entries:"Voice entries",finishing:"items finishing soon",tapsee:"Tap to see the reorder list",recent:"Recent entries",search:"Search items",all:"All",low:"Low",out:"Out",dead:"Dead stock",left:"left",daysLeft:"days left",noSale:"no sale for",days:"days",reorder:"Reorder list",suggest:"Order",share:"Send list on WhatsApp",blocked:"Money blocked in dead stock",deadTip:"Sell with a discount or return to the supplier",week:"This week",profit:"Est. profit",value:"Stock value",top:"Best sellers this week",daily:"Daily sales (₹)",newBill:"New bill",total:"Total",saveBill:"Save bill",cart:"Tap items to add them to the bill",heard:"You said",received:"Received",sold:"Sold",confirm:"Confirm",cancel:"Cancel",now:"Stock",which:"Which item did you mean?",notGot:"Sorry, I could not find that item. Try “5 Parle-G received”.",saved:"Saved",copy:"Copy message",close:"Close",copied:"Copied",reset:"Reset demo data",ask:"In stock",perDay:"sold per day",undo:"Undo",allGood:"All items have enough stock"},
  hi: {home:"होम",stock:"स्टॉक",alerts:"अलर्ट",report:"रिपोर्ट",bill:"बिल",tap:"माइक दबाइए और बोलिए",listen:"सुन रहे हैं…",retry:"आवाज़ नहीं आई, फिर से बोलिए",orType:"या कमांड लिखिए",go:"चलो",sales:"आज की बिक्री",wsales:"हफ़्ते की बिक्री",items:"बिके सामान",entries:"आवाज़ एंट्री",finishing:"सामान ख़त्म होने वाले",tapsee:"ऑर्डर लिस्ट देखने के लिए दबाइए",recent:"हाल की एंट्री",search:"सामान खोजें",all:"सभी",low:"कम",out:"ख़त्म",dead:"डेड स्टॉक",left:"बचे",daysLeft:"दिन बचे",noSale:"बिक्री नहीं",days:"दिन",reorder:"ऑर्डर लिस्ट",suggest:"मंगाएँ",share:"WhatsApp पर लिस्ट भेजें",blocked:"डेड स्टॉक में फँसा पैसा",deadTip:"छूट पर बेचें या सप्लायर को लौटाएँ",week:"इस हफ़्ते",profit:"अनुमानित मुनाफ़ा",value:"स्टॉक की कीमत",top:"इस हफ़्ते सबसे ज़्यादा बिके",daily:"रोज़ की बिक्री (₹)",newBill:"नया बिल",total:"कुल",saveBill:"बिल सेव करें",cart:"बिल में जोड़ने के लिए सामान दबाइए",heard:"आपने कहा",received:"आया",sold:"बिका",confirm:"पक्का करें",cancel:"रद्द",now:"स्टॉक",which:"कौन सा सामान?",notGot:"माफ़ कीजिए, सामान नहीं मिला। ऐसे बोलिए: “5 Parle-G आए”",saved:"सेव हो गया",copy:"मैसेज कॉपी करें",close:"बंद करें",copied:"कॉपी हो गया",reset:"डेमो डेटा रीसेट",ask:"स्टॉक में",perDay:"रोज़ बिक्री",undo:"वापस",allGood:"सभी सामान का स्टॉक ठीक है"}
};

/* id, name, aliases, unit, buy price, sell price, stock, avg daily sales, days since last sale, colour */
VV.BASE = [
  ["p1","Parle-G Biscuit","parle,parle g,parleg,parle-g,पारले","pack",9,10,18,12,0,"#e0a100"],
  ["p2","Maggi Noodles","maggi,maggie,मैगी","pack",12,14,40,9,0,"#d6261c"],
  ["p3","Tata Salt 1kg","salt,tata salt,namak,नमक","pack",24,28,6,3,0,"#1f5fae"],
  ["p4","Aashirvaad Atta 5kg","atta,aata,aashirvaad,ashirwad,आटा","bag",230,255,9,1.5,0,"#b5651d"],
  ["p5","Amul Butter 100g","butter,amul,makhan,मक्खन","pack",52,58,12,2,0,"#2f7dd1"],
  ["p6","Fortune Oil 1L","oil,tel,fortune,तेल","bottle",140,155,4,2,0,"#d9a400"],
  ["p7","Sugar 1kg","sugar,cheeni,chini,shakkar,चीनी","pack",42,46,25,5,0,"#6f7f90"],
  ["p8","Surf Excel 500g","surf,surf excel,sarf","pack",62,70,14,1.2,0,"#3c3c9e"],
  ["p9","Colgate 100g","colgate,toothpaste,manjan","tube",48,55,10,1,0,"#c8102e"],
  ["p10","Dettol Soap","dettol,soap,sabun,डेटॉल,साबुन","piece",38,45,0,1.5,0,"#00843d"],
  ["p11","Red Label Tea 250g","tea,chai,patti,red label,चाय","pack",120,135,8,1,0,"#a4161a"],
  ["p12","Good Day Biscuit","good day,goodday,gud day","pack",18,20,30,4,0,"#e8890c"],
  ["p13","Lays Chips","lays,lay's,chips,lace","pack",9,10,35,6,0,"#e6b400"],
  ["p14","Horlicks 500g","horlicks,horlix","jar",230,255,6,0,41,"#0067a5"],
  ["p15","Kissan Jam","jam,kissan,kisan","jar",140,160,5,0,36,"#c1272d"],
  ["p16","Parachute Oil","parachute,hair oil,nariyal tel","bottle",85,96,9,0.6,0,"#1e7c3a"]
];

VV.SAMPLES = ["5 Parle-G aaye","do Maggi bike","Sold 3 Tata Salt","20 Lays received","दो डेटॉल आए","teen cheeni biki","Fortune oil 6 mile","How much atta left?"];
