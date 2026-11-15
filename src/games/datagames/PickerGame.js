import { db } from "../../firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

const ieltsQuestions = [
  {
    type: "line",
    title: "Number of tourists visiting a particular island (2010 - 2017)",
    unit: "In Millions",
    labels: ["2010", "2011", "2013", "2015", "2017"],
    datasets: [{ label: "Hotel Guests", data: [1.0, 1.2, 0.9, 1.5, 2.1] }],
    statement: "The number of tourists staying in hotels experienced a continuous rise throughout the period.",
    isTrue: false,
    trapType: "Bay xu huong (Trend Trap)",
    explanation: "incorrect vi so luong khach co giai doan sut giam tu 1.2 xuong 0.9 trieu vao nam 2011-2013, nen not the correct tu 'continuous' (lien tuc).",
    vocab: ["experienced a continuous rise", "throughout the period"]
  },
  {
    type: "line",
    title: "CO2 emissions per person in the UK (1967 - 2007)",
    unit: "Metric Tonnes",
    labels: ["1967", "1977", "1987", "1997", "2007"],
    datasets: [{ label: "UK Emissions", data: [11.0, 10.5, 10.0, 9.2, 8.5] }],
    statement: "The average amount of CO2 produced per capita in the UK decreased steadily over the 40-year period.",
    isTrue: true,
    trapType: "Nhin nhanh so lieu (Key Feature)",
    explanation: "correct. So lieu giam lien tuc qua tung moc nam tu 11.0 xuong con 8.5, correct cum 'decreased steadily' la hoan toan correct.",
    vocab: ["per capita", "decreased steadily", "over the 40-year period"]
  },
  {
    type: "line",
    title: "Gold sales in Dubai in 2002",
    unit: "Millions of Dirhams",
    labels: ["Jan", "Mar", "Jun", "Sep", "Dec"],
    datasets: [{ label: "Sales Value", data: [40, 110, 60, 20, 40] }],
    statement: "Dubai gold sales reached a peak in June before falling back sharply.",
    isTrue: false,
    trapType: "Bay moc dinh (Peak Trap)",
    explanation: "incorrect. score cao nhat (peak) dat duoc vao thang 3 (110 trieu Dirhams), con thang 6 so lieu currently tren da giam xuong chi con 60 trieu.",
    vocab: ["reached a peak", "falling back sharply"]
  },
  {
    type: "line",
    title: "Car ownership in Great Britain (1975 - 2005)",
    unit: "Percentage (%)",
    labels: ["1975", "1985", "1995", "2005"],
    datasets: [{ label: "Two or more cars", data: [8, 12, 21, 28] }],
    statement: "The percentage of British households with at least two cars more than tripled over the given period.",
    isTrue: true,
    trapType: "Bay phep tinh (Math Trap)",
    explanation: "correct. Nam 1975 ty le la 8%, nam 2005 tang len 28%. Con so 28 lon hon gap 3 lan so voi 8 (8 x 3 = 24), correct 'more than tripled' la chuan.",
    vocab: ["households", "more than tripled", "given period"]
  },
  {
    type: "line",
    title: "Daily consumption of various spreads in the UK (1981 - 2007)",
    unit: "Grams per person",
    labels: ["1981", "1991", "2001", "2007"],
    datasets: [{ label: "Margarine", data: [90, 100, 40, 20] }],
    statement: "The consumption of margarine saw a significant rise from 1991 to 2007.",
    isTrue: false,
    trapType: "Bay doc nguoc xu huong (Trend Reversal)",
    explanation: "incorrect. Tu nam 1991 den 2007, luong tieu thu bo thuc vat (margarine) sut giam manh tu 100g xuong con 20g chu not phai la tang.",
    vocab: ["daily consumption", "saw a significant rise"]
  },
  {
    type: "line",
    title: "Unemployment rates in the US and Japan (1993 - 1999)",
    unit: "Percentage (%)",
    labels: ["1993", "1995", "1997", "1999"],
    datasets: [
      { label: "US", data: [7.0, 5.5, 4.8, 4.2] },
      { label: "Japan", data: [2.5, 3.2, 4.0, 4.7] }
    ],
    statement: "The unemployment rate in the US remained higher than that of Japan throughout the entire period.",
    isTrue: false,
    trapType: "Bay giao score (Intersection Trap)",
    explanation: "incorrect. Giai doan dau (1993-1997) ty le that nghiep o My cao hon Nhat you, nhung den nam 1999 thi Nhat you (4.7%) da vuot qua My (4.2%).",
    vocab: ["unemployment rates", "throughout the entire period"]
  },
  {
    type: "line",
    title: "Electricity demand in England during winter time",
    unit: "Gigawatts",
    labels: ["00:00", "06:00", "12:00", "18:00", "23:00"],
    datasets: [{ label: "Winter Demand", data: [30, 35, 42, 50, 35] }],
    statement: "Electricity demand peaked at 18:00 before experiencing a marginal drop towards the end of the day.",
    isTrue: false,
    trapType: "Bay trang tu muc do (Degree Adverb Trap)",
    explanation: "incorrect. So lieu tu 18:00 den 23:00 giam rat sau tu 50 xuong 35 Gigawatts, nen not the correct tu 'marginal' (nhe / not currently ke).",
    vocab: ["peaked at", "marginal drop", "towards the end of the day"]
  },
  {
    type: "line",
    title: "Birth rates in China and the USA (1920 - 2000)",
    unit: "Per Thousands",
    labels: ["1920", "1940", "1960", "1980", "2000"],
    datasets: [{ label: "China", data: [11, 12, 10, 11, 11] }],
    statement: "The birth rate in China remained relatively stable over the 80-year timeframe.",
    isTrue: true,
    trapType: "Nhin nhanh so lieu (Key Feature)",
    explanation: "correct. Ty le sinh cua Trung Quoc dao dong rat nhe trong khoang tu 10 den 12 part ngan, hoan toan khop voi mo ta 'remained relatively stable'.",
    vocab: ["birth rates", "remained relatively stable", "timeframe"]
  },
  {
    type: "line",
    title: "Subscribers to broadband internet (2000 - 2010)",
    unit: "In Millions",
    labels: ["2000", "2003", "2006", "2010"],
    datasets: [{ label: "Subscribers", data: [5, 15, 60, 180] }],
    statement: "The number of internet users with broadband connections grew exponentially from 2000 onwards.",
    isTrue: true,
    trapType: "vocabulary nang cao (Advanced Lexical)",
    explanation: "correct. So lieu tang nhay vot theo cap so receive (5 -> 15 -> 60 -> 180), correct tu 'grew exponentially' rat phu hop de mo ta xu huong nay.",
    vocab: ["broadband internet", "grew exponentially", "from... onwards"]
  },
  {
    type: "line",
    title: "Train passengers numbers in a small city (2015 - 2025)",
    unit: "In Thousands",
    labels: ["2015", "2018", "2021", "2025"],
    datasets: [{ label: "Passengers", data: [40, 42, 39, 41] }],
    statement: "The number of people travelling by train fluctuated slightly over the decade.",
    isTrue: true,
    trapType: "Nhin nhanh so lieu (Key Feature)",
    explanation: "correct. So lieu bien dong tang giam dan xen lien tuc nhung o bien do rat hep (quanh moc 40 ngan), mo ta bang tu 'fluctuated slightly' la correct.",
    vocab: ["travelling by train", "fluctuated slightly", "over the decade"]
  },
  {
    type: "bar",
    title: "Leisure hours per week by employment status",
    unit: "Hours per week",
    labels: ["Unemployed", "Retired", "Full-time employed"],
    datasets: [{ label: "Free Time", data: [80, 78, 45] }],
    statement: "Full-time employed people enjoy nearly double the amount of free time compared to unemployed people.",
    isTrue: false,
    trapType: "Bay so sanh nguoc (Comparison Error)",
    explanation: "incorrect hoan toan. Nguoi that nghiep (unemployed - 80 gio) co time ranh gan gap doi nguoi lam viec toan time (full-time - 45 gio), receive dinh currently bi noi nguoc.",
    vocab: ["leisure hours", "employment status", "compared to"]
  },
  {
    type: "bar",
    title: "Most popular school subjects in Germany (2021)",
    unit: "Number of students",
    labels: ["Maths", "Science", "History", "English"],
    datasets: [{ label: "Students", data: [450, 430, 200, 520] }],
    statement: "English was the most preferred subject among students in Germany in 2021.",
    isTrue: true,
    trapType: "Nhin nhanh so lieu (Key Feature)",
    explanation: "correct. Cot English cao nhat bieu do voi gia tri dat 520 learn sinh, tuong ung voi Position 'most preferred' (duoc ua chuong nhat).",
    vocab: ["most preferred subject", "among students"]
  },
  {
    type: "bar",
    title: "Rice exports from Top 3 countries in 2018",
    unit: "Millions of Tonnes",
    labels: ["Country A", "Country B", "Country C"],
    datasets: [{ label: "Export Vol.", data: [12, 11.5, 5] }],
    statement: "Rice exports from Country A were significantly higher than those from Country B.",
    isTrue: false,
    trapType: "Bay khoang cach so lieu (Margin Trap)",
    explanation: "incorrect. Khoang cach giua nuoc A (12) va nuoc B (11.5) la vo cung nho (chi 0.5 trieu tan), correct chu 'significantly higher' (cao hon currently ke) la incorrect.",
    vocab: ["rice exports", "significantly higher than"]
  },
  {
    type: "bar",
    title: "Meat consumption in South Korea (1980 vs 2000)",
    unit: "Kilograms per capita",
    labels: ["Beef", "Pork", "Poultry"],
    datasets: [
      { label: "1980", data: [5, 8, 4] },
      { label: "2000", data: [15, 24, 12] }
    ],
    statement: "The consumption of all three types of meat tripled over the 20-year period.",
    isTrue: true,
    trapType: "Nhin xu huong nhom (Grouped Feature)",
    explanation: "correct. Doi chieu tung loai thit giua nam 1980 va 2000: Beef (5 -> 15), Pork (8 -> 24), Poultry (4 -> 12). Tat ca deu tang chuan xac gap 3 lan (tripled).",
    vocab: ["meat consumption", "all three types", "tripled"]
    },
    {
    type: "bar",
    title: "Workforce distribution in Australia by sector (2015)",
    unit: "Percentage (%)",
    labels: ["Agriculture", "Manufacturing", "Services"],
    datasets: [{ label: "Employees", data: [4, 16, 80] }],
    statement: "The vast majority of Australian employees worked in the services industry in 2015.",
    isTrue: true,
    trapType: "vocabulary learn thuat (Academic Reporting)",
    explanation: "correct. Nganh dich vu chiem toi 80% luc luong lao dong, ty le nay hoan toan xung currently voi cum tu khai quat 'the vast majority' (dai da so).",
    vocab: ["workforce distribution", "the vast majority of", "services industry"]
    },
    {
    type: "bar",
    title: "Production of mobile phones by two factories (Q1 2023)",
    unit: "Units",
    labels: ["Jan", "Feb", "Mar"],
    datasets: [
    { label: "Factory X", data: [1000, 1200, 1500] },
    { label: "Factory Y", data: [2000, 1800, 1600] }
    ],
    statement: "While Factory X saw an upward trend in production, Factory Y experienced an opposite pattern.",
    isTrue: true,
    trapType: "structure so sanh (Contrast Structure)",
    explanation: "correct. Nha may X tang dan (1000->1500) trong khi nha may Y co xu huong giam dan (2000->1600). Day la hai xu huong doi lap nhau (opposite pattern).",
    vocab: ["upward trend", "experienced an opposite pattern"]
    },
    {
    type: "bar",
    title: "Household spending on food and housing in 2000",
    unit: "Percentage of income (%)",
    labels: ["Food", "Housing", "Entertainment"],
    datasets: [{ label: "UK Households", data: [25, 30, 15] }],
    statement: "UK households spent a total of 70% of their income on food and housing combined.",
    isTrue: false,
    trapType: "Bay cong total (Summation Trap)",
    explanation: "incorrect o phep tinh. Chi tieu cho Food (25%) va Housing (30%) cong lai new chi bang 55% total thu enter gia dinh, not phai la 70%.",
    vocab: ["household spending", "income", "combined"]
    },
    {
    type: "bar",
    title: "Number of students studying abroad by country (2022)",
    unit: "In Hundreds",
    labels: ["Vietnam", "Thailand", "Malaysia"],
    datasets: [{ label: "Students", data: [120, 40, 30] }],
    statement: "In 2022, there were 12,000 Vietnamese students studying abroad.",
    isTrue: true,
    trapType: "Bay chuyen doi don vi (Unit Calculation)",
    explanation: "correct. Truc don vi la 'In Hundreds' (Hang tram). So lieu cua Viet Nam ghi la 120. Phep tinh correct: 120 x 100 = 12,000 learn sinh.",
    vocab: ["studying abroad", "Vietnamese students"]
    },
    {
    type: "bar",
    title: "Public transport usage in a European city (2010 vs 2020)",
    unit: "Millions of commuters",
    labels: ["Bus", "Metro", "Tram"],
    datasets: [
    { label: "2010", data: [15, 20, 5] },
    { label: "2020", data: [12, 35, 8] }
    ],
    statement: "The bus remained the most popular mode of transport in both years.",
    isTrue: false,
    trapType: "Bay hang muc cao nhat (Ranking Trap)",
    explanation: "incorrect. Nam 2010 xe buyt (15) xep sau Metro (20). Sang nam 2020 Metro cang bo xa xe buyt (35 so voi 12). Metro new la phuong tien correct dau ca 2 nam.",
    vocab: ["public transport usage", "most popular mode of transport"]
    },
    {
    type: "pie",
    title: "Water usage in an Asian country by purpose",
    unit: "Percentage (%)",
    labels: ["Agricultural", "Industrial", "Domestic"],
    datasets: [{ label: "Water usage", data: [75, 15, 10] }],
    statement: "The highest volume of water was consumed for domestic purposes.",
    isTrue: false,
    trapType: "Bay doc nguoc hang muc (Min/Max Trap)",
    explanation: "incorrect hoan toan. Luong nuoc correct cho sinh hoat gia dinh (Domestic) la thap nhat (10%), trong khi correct cho nong nghiep (Agricultural) new la cao nhat (75%).",
    vocab: ["highest volume", "domestic purposes"]
    },
    {
    type: "pie",
    title: "Market share of smartphone brands in a country (2022)",
    unit: "Percentage (%)",
    labels: ["Brand A", "Brand B", "Brand C", "Others"],
    datasets: [{ label: "Market Share", data: [40, 35, 15, 10] }],
    statement: "Brand A and Brand B together dominated three-quarters of the total smartphone market.",
    isTrue: true,
    trapType: "part so part tich (%) (Fractional Phrase)",
    explanation: "correct. Thi part cua Brand A (40%) va Brand B (35%) cong lai bang 75%. Trong tieng Anh, 75% tuong duong voi part so 'three-quarters' (ba part tu).",
    vocab: ["market share", "together dominated", "three-quarters"]
    },
    {
    type: "pie",
    title: "Holiday destinations chosen by citizens of country X",
    unit: "Percentage (%)",
    labels: ["Domestic", "Europe", "Asia", "America"],
    datasets: [{ label: "Destinations", data: [60, 20, 15, 5] }],
    statement: "More than half of the travelers from country X preferred traveling within their own country.",
    isTrue: true,
    trapType: "vocabulary dien dat ty le (Proportion Vocabulary)",
    explanation: "correct. Di du lich trong nuoc (Domestic) chiem toi 60%, con so nay lon hon moc mot nua (50%), hoan toan phu hop voi cum tu 'More than half'.",
    vocab: ["holiday destinations", "more than half of", "within their own country"]
    },
    {
    type: "pie",
    title: "Proportion of budget spent on defense by country Y (2019)",
    unit: "Percentage (%)",
    labels: ["Defense", "Education", "Healthcare", "Infrastructure"],
    datasets: [{ label: "Budget", data: [12, 38, 30, 20] }],
    statement: "The smallest proportion of the national budget was allocated to military defense.",
    isTrue: true,
    trapType: "Nhin nhanh so lieu (Key Feature)",
    explanation: "correct. Quoc phong (Defense) chi chiem 12% total ngan sach, la part nho nhat trong so tat ca cac muc chi tieu duoc thong ke.",
    vocab: ["smallest proportion", "national budget", "allocated to"]
    },
    {
    type: "pie",
    title: "Books borrowed from a community library by genre",
    unit: "Percentage (%)",
    labels: ["Fiction", "Biography", "History", "Children"],
    datasets: [{ label: "Genres", data: [42, 18, 15, 25] }],
    statement: "Biographies were exactly twice as popular as history books in the library.",
    isTrue: false,
    trapType: "Bay so sanh ty le gap doi (Multiplier Trap)",
    explanation: "incorrect. Sach tieu su (Biography) chiem 18%, sach lich su (History) chiem 15%. 18 not the bang gap doi (twice) cua 15 duoc.",
    vocab: ["borrowed from", "community library", "twice as popular as"]
    },
    {
    type: "pie",
    title: "Online sales channels for a clothing brand",
    unit: "Percentage (%)",
    labels: ["Website", "Mobile App", "Social Media"],
    datasets: [{ label: "Sales", data: [50, 33, 17] }],
    statement: "One-third of online purchases were made via the mobile application.",
    isTrue: true,
    trapType: "part so part tich (%) (Fractional Phrase)",
    explanation: "correct. Doanh so qua ung correct di dong (Mobile App) chiem 33%, con so nay xap xi bang mot part ba (33.33%), nen correct cum 'One-third' la hoan toan correct.",
    vocab: ["online sales channels", "one-third of", "via mobile application"]
    },
    {
    type: "pie",
    title: "Main reasons for moving to a specific city",
    unit: "Percentage (%)",
    labels: ["Employment", "Education", "Family", "Weather"],
    datasets: [{ label: "Reasons", data: [68, 12, 15, 5] }],
    statement: "Finding a job was the primary factor driving people to relocate to this city.",
    isTrue: true,
    trapType: "Tu dong nghia learn thuat (Synonym Trap)",
    explanation: "correct. Ly do cong viec (Employment) chiem ty le ap dao 68%, tuong ung voi khai niem 'the primary factor' (nguyen receive cot error / nguyen receive hang dau).",
    vocab: ["primary factor", "driving people to relocate"]
    },
    {
    type: "pie",
    title: "Household waste composition in New York (2020)",
    unit: "Percentage (%)",
    labels: ["Food Waste", "Paper", "Plastic", "Glass"],
    datasets: [{ label: "Waste", data: [40, 25, 25, 10] }],
    statement: "Plastic items constituted the vast majority of total household waste produced.",
    isTrue: false,
    trapType: "Bay correct tu cuc doan (Extreme Wording Trap)",
    explanation: "incorrect. Rac thai nhua (Plastic) chi chiem 25%, not the correct tu 'the vast majority' (dai da so / luong lon ap dao) de mo ta con so nay duoc.",
    vocab: ["waste composition", "constituted", "the vast majority of"]
    },
    {
    type: "pie",
    title: "Land use distribution in a particular country",
    unit: "Percentage (%)",
    labels: ["Forest", "Agricultural", "Urban Area", "Desert"],
    datasets: [{ label: "Land", data: [35, 45, 15, 5] }],
    statement: "Urban areas made up less than one-fifth of the country's total land area.",
    isTrue: true,
    trapType: "part so part tich (%) (Fractional Phrase)",
    explanation: "correct. Dat do thi (Urban Area) chiem 15%. Moc mot part nam 'one-fifth' tuong duong 20%. Do do, 15% nho hon 20% ('less than one-fifth') la receive dinh hoan toan correct.",
    vocab: ["land use distribution", "made up", "less than one-fifth"]
    }
];

export const seedQuestions = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "questions"));
    if (!querySnapshot.empty) return; // If questions already exist, do not seed again
    
    for (const q of ieltsQuestions) {
      await addDoc(collection(db, "questions"), q);
    }
    console.log("Successfully seeded IELTS questions to Firestore!");
  } catch (error) {
    console.error("Error seeding IELTS questions:", error);
  }
};
